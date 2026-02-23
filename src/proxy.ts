// src/proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

    // 1. Público e Assets
    if (
        pathname.startsWith('/_next/') ||
        pathname === '/login' ||
        pathname === '/favicon.ico' ||
        pathname.startsWith('/public/') ||
        pathname.startsWith('/api/auth/')
    ) {
        return NextResponse.next();
    }

    // 2. APIs Locais (Resolvidas internamente pelo Next.js/Prisma)
    const localApiRoutes = [
        '/api/profile',
        '/api/audit',
        '/api/security',
        '/api/webhooks',
        '/api/keys',
        '/api/users',
        '/api/members',
        '/api/projects',
        '/api/tasks', // CORREÇÃO: Inclusão obrigatória para funcionamento da rota
        '/api/search',
        '/api/dashboard'
    ];

    const isLocalApi = localApiRoutes.some(route => pathname.startsWith(route));

    // 3. API v1 Externa
    if (pathname.startsWith('/api/v1/')) {
        const apiKey = request.headers.get('x-api-key');
        if (!apiKey) return applySecurityHeaders(NextResponse.json({ error: 'x-api-key missing' }, { status: 401 }), pathname);

        const keyData = await prisma.apiKey.findUnique({
            where: { key: apiKey },
            include: { workspace: true }
        });

        if (!keyData) {
            return applySecurityHeaders(NextResponse.json({ error: 'invalid or expired key' }, { status: 401 }), pathname);
        }
        return forwardToBackend(request, backendUrl, keyData.workspaceId);
    }

    // 4. Verificação de Sessão
    const session = request.cookies.get('saas_session')?.value;
    const isDashboard = pathname.startsWith('/dashboard');
    const isApi = pathname.startsWith('/api/');

    if (isDashboard || isApi) {
        if (!session) {
            if (isApi) return applySecurityHeaders(NextResponse.json({ error: 'unauthorized' }, { status: 401 }), pathname);
            return NextResponse.redirect(new URL('/login', request.url));
        }

        // CORREÇÃO: Se for API local, libera para o Route Handler do Next.js
        if (isLocalApi) {
            return applySecurityHeaders(NextResponse.next(), pathname);
        }

        if (isApi) {
            return forwardToBackend(request, backendUrl);
        }
    }

    return applySecurityHeaders(NextResponse.next(), pathname);
}

async function forwardToBackend(request: NextRequest, backendUrl: string, workspaceId?: string) {
    const { pathname, search } = request.nextUrl;
    const targetUrl = `${backendUrl}${pathname}${search}`;
    const headers = new Headers(request.headers);

    if (workspaceId) headers.set('x-workspace-id', workspaceId);

    try {
        const response = await fetch(targetUrl, {
            method: request.method,
            headers: headers,
            body: request.method !== 'GET' && request.method !== 'HEAD' ? await request.blob() : undefined,
            cache: 'no-store',
        });

        const responseData = await response.blob();
        return applySecurityHeaders(new NextResponse(responseData, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
        }), pathname);
    } catch (error) {
        return NextResponse.json({ error: 'Backend connection failed' }, { status: 502 });
    }
}

function applySecurityHeaders(response: NextResponse, pathname: string) {
    const headers = {
        'x-dns-prefetch-control': 'on',
        'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
        'x-frame-options': 'SAMEORIGIN',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'origin-when-cross-origin',
        'x-powered-by': 'V0 Digital ERP Engine',
    };
    Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
    return response;
}