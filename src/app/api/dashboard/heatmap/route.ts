// src/app/api/dashboard/heatmap/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { startOfYear, endOfYear, format } from 'date-fns';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const now = new Date();

        // Contando cadastros reais na tabela de usuários
        const registrations = await prisma.user.findMany({
            where: {
                createdAt: {
                    gte: startOfYear(now),
                    lte: endOfYear(now)
                }
            },
            select: { createdAt: true }
        });

        const chartData = registrations.reduce((acc: Record<string, number>, item) => {
            const day = format(item.createdAt, 'yyyy-MM-dd');
            acc[day] = (acc[day] || 0) + 1;
            return acc;
        }, {});

        return NextResponse.json(chartData);
    } catch (error) {
        return NextResponse.json({}, { status: 500 });
    }
}