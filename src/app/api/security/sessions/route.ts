// src/app/api/security/sessions/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        // Em um cenário real de produção, o ID do usuário virá do token da sessão atual.
        const user = await prisma.user.findFirst();

        if (!user) {
            return NextResponse.json([]);
        }

        const sessions = await prisma.session.findMany({
            where: { userId: user.id },
            orderBy: { lastActive: 'desc' }
        });

        const formattedSessions = sessions.map(s => ({
            id: s.id,
            device: s.device,
            browser: s.browser,
            location: s.location,
            ip: s.ip,
            isCurrent: s.isCurrent,
            lastActive: s.lastActive.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
        }));

        return NextResponse.json(formattedSessions);
    } catch (error) {
        console.error('ERRO_API_SESSIONS_GET:', error);
        return NextResponse.json({ error: 'Erro interno ao buscar sessões' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const user = await prisma.user.findFirst();

        if (!user) {
            return NextResponse.json({ error: 'Usuário não localizado' }, { status: 404 });
        }

        const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';

        await prisma.$transaction(async (tx) => {
            await tx.session.deleteMany({
                where: {
                    userId: user.id,
                    isCurrent: false
                }
            });

            await tx.auditLog.create({
                data: {
                    action: 'REVOKE_ALL_SESSIONS',
                    resource: 'SECURITY',
                    ip: ip,
                    status: 200,
                    userId: user.id,
                    payload: { event: 'ALL_OTHER_SESSIONS_REVOKED' }
                }
            });
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('ERRO_API_SESSIONS_DELETE_ALL:', error);
        return NextResponse.json({ error: 'Erro interno ao revogar sessões' }, { status: 500 });
    }
}