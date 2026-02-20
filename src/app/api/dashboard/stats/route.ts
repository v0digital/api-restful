// src/app/api/dashboard/stats/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { startOfYear, endOfYear, format } from 'date-fns';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        const now = new Date();
        const start = startOfYear(now);
        const end = endOfYear(now);

        // Busca registros do ano atual
        const registrations = await prisma.user.findMany({
            where: {
                createdAt: { gte: start, lte: end }
            },
            select: { createdAt: true }
        });

        const heatmapData = registrations.reduce((acc: Record<string, number>, item) => {
            // Usamos format de date-fns para garantir a data local do servidor
            const day = format(item.createdAt, 'yyyy-MM-dd');
            acc[day] = (acc[day] || 0) + 1;
            return acc;
        }, {});

        // Logs Recentes: Importante incluir a relação correta
        const activities = await prisma.auditLog.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: { name: true, email: true }
                }
            }
        });

        return NextResponse.json({
            activities: activities || [],
            heatmap: heatmapData,
            status: { database: 'online', api: 'online' }
        }, {
            headers: { 'Cache-Control': 'no-store' }
        });
    } catch (error) {
        return NextResponse.json({ activities: [], heatmap: {} }, { status: 500 });
    }
}