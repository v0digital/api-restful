// src/app/api/dashboard/stats/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { startOfYear, endOfYear, format } from 'date-fns';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
    try {
        const now = new Date();
        const start = startOfYear(now);
        const end = endOfYear(now);

        // 1. Heatmap de Produtividade (Baseado em Tarefas Criadas/Concluídas)
        // Se a tabela AuditLog não existir, usamos Task para gerar o gráfico de atividade
        const tasks = await prisma.task.findMany({
            where: {
                createdAt: { gte: start, lte: end }
            },
            select: { createdAt: true }
        });

        const heatmapData = tasks.reduce((acc: Record<string, number>, item) => {
            const day = format(item.createdAt, 'yyyy-MM-dd');
            acc[day] = (acc[day] || 0) + 1;
            return acc;
        }, {});

        // 2. Atividades Recentes
        // Tentativa de buscar AuditLog, com fallback para Tasks caso a tabela falhe
        let activities = [];
        try {
            // @ts-ignore - Ignora erro se o model ainda não estiver gerado no client
            activities = await prisma.auditLog.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: { user: { select: { name: true } } }
            });
        } catch (e) {
            // Fallback: Mostrar tarefas recentes como "atividades"
            const recentTasks = await prisma.task.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: { createdBy: { select: { name: true } } }
            });
            activities = recentTasks.map(t => ({
                id: t.id,
                action: 'CREATE',
                resource: `Tarefa: ${t.title}`,
                createdAt: t.createdAt,
                user: t.createdBy
            }));
        }

        return NextResponse.json({
            activities: activities,
            heatmap: heatmapData,
            status: {
                database: 'online',
                api: 'online',
                version: 'v1.6.0-stable'
            }
        }, {
            headers: {
                'Cache-Control': 'no-store',
                'Content-Type': 'application/json'
            }
        });

    } catch (error) {
        console.error('[DASHBOARD_STATS_ERROR]:', error);
        // Retornamos um objeto vazio estruturado para o frontend não quebrar
        return NextResponse.json({
            activities: [],
            heatmap: {},
            status: { database: 'offline', api: 'online' }
        }, { status: 200 }); // Retornamos 200 com status 'offline' para manter a UI estável
    }
}