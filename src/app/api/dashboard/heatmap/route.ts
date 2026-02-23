// src/app/api/dashboard/heatmap/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

        const users = await prisma.user.findMany({
            where: { createdAt: { gte: start, lte: end } },
            select: { createdAt: true }
        });

        const chartData = users.reduce((acc: Record<string, number>, user) => {
            const d = user.createdAt;
            // EXATIDÃO: Formatação manual para garantir o match com o frontend
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;

            acc[dateStr] = (acc[dateStr] || 0) + 1;
            return acc;
        }, {});

        return NextResponse.json(chartData);
    } catch (error) {
        return NextResponse.json({}, { status: 500 });
    }
}