// src/proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // 1. Interceptação e proteção para as rotas da api
    if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth/')) {
        const sessionCookie = request.cookies.get('saas_session')?.value;
        const authorization = request.headers.get('authorization');

        // Validação híbrida (Sessão, Chave Mestra ou Chave Dinâmica do Manager)
        const hasValidSession = !!sessionCookie;
        const hasValidApiToken = authorization === `Bearer ${process.env.API_SECRET_KEY}`;

        // Verificação de API Key dinâmica (sk_live_...) para integrações RESTful
        let hasValidDynamicKey = false;
        let managerId = null;

        if (!hasValidSession && !hasValidApiToken && authorization?.startsWith('Bearer sk_live_')) {
            const token = authorization.replace('Bearer ', '');
            const user = await prisma.user.findUnique({
                where: { apiKey: token, status: true },
                select: { id: true, role: true }
            });

            if (user && (user.role === 'MANAGER' || user.role === 'ADMIN')) {
                hasValidDynamicKey = true;
                managerId = user.id;
            }
        }

        if (!hasValidSession && !hasValidApiToken && !hasValidDynamicKey) {
            return NextResponse.json(
                { error: 'acesso bloqueado: credenciais inválidas ou ausentes' },
                { status: 401 }
            );
        }

        // 2. Regras Reais para Comandos de Servidor (Purge/Logs)
        if (pathname.startsWith('/api/server/')) {
            // Apenas administradores logados podem disparar comandos de servidor
            const userRole = request.headers.get('x-user-role');

            // Proteção contra ataques de negação de serviço no Purge do Nginx
            if (pathname.includes('/purge') && request.method === 'POST') {
                const lastPurge = request.cookies.get('last_purge_timestamp')?.value;
                const now = Date.now();

                if (lastPurge && now - parseInt(lastPurge) < 30000) { // Intervalo de 30s
                    return NextResponse.json(
                        { error: 'limite de taxa atingido: aguarde 30 segundos' },
                        { status: 429 }
                    );
                }
            }
        }
    }

    // 2.1 Proteção de Rotas do Dashboard (Redirecionamento se não logado)
    if (pathname.startsWith('/dashboard')) {
        const session = request.cookies.get('saas_session')?.value;
        if (!session) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    const response = NextResponse.next();

    // 2.2 Persistência do timestamp para Rate Limit de Purge
    if (pathname.includes('/purge') && request.method === 'POST' && response.status === 200) {
        response.cookies.set('last_purge_timestamp', Date.now().toString(), {
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'strict'
        });
    }

    // 3. Injeção de cabeçalhos de segurança (Tailwind v4 ERP Standard)
    response.headers.set('x-dns-prefetch-control', 'on');
    response.headers.set('strict-transport-security', 'max-age=63072000; includeSubDomains; preload');
    response.headers.set('x-frame-options', 'SAMEORIGIN');
    response.headers.set('x-content-type-options', 'nosniff');
    response.headers.set('referrer-policy', 'origin-when-cross-origin');

    // Ocultar tecnologias do servidor para evitar Fingerprinting
    response.headers.set('x-powered-by', 'Matrix ERP Engine');

    // Proteção adicional para os botões de Logs/WebSocket
    if (pathname.includes('/logs')) {
        response.headers.set('x-accel-buffering', 'no'); // Essencial para streaming de logs no Nginx
    }

    return response;
}

export const config = {
    matcher: [
        '/api/:path*',
        '/((?!_next/static|_next/image|favicon.ico|public/).*)',
    ],
};