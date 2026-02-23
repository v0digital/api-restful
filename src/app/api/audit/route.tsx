// src/app/api/audit/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        // Busca os logs ordenados do mais recente para o mais antigo, limitando a 100 para performance
        const logs = await prisma.auditLog.findMany({
            take: 100,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            }
        });

        // Formata os dados para o contrato que o front-end (AuditLogsPage) exige
        const formattedLogs = logs.map(log => ({
            id: log.id,
            action: log.action,
            resource: log.resource,
            user: log.user ? `${log.user.name} (${log.user.email})` : 'Sistema / Usuário não identificado',
            ip: log.ip || '0.0.0.0',
            status: log.status,
            timestamp: log.createdAt.toISOString(),
            payload: log.payload || {}
        }));

        return NextResponse.json(formattedLogs);
    } catch (error) {
        console.error('ERRO_API_AUDIT:', error);
        return NextResponse.json({ error: 'Erro interno ao buscar logs de auditoria' }, { status: 500 });
    }
}