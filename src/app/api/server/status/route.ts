// src/app/api/server/status/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import os from 'os';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Cálculo de Latência Real (Database Round-trip)
        const start = performance.now();
        await prisma.$queryRaw`SELECT 1`;
        const end = performance.now();
        const latency = Math.round(end - start);

        // 2. Cálculo de Carga Real de CPU (Média de 1 min / Número de Cores)
        const cpus = os.cpus().length;
        const loadAvg = os.loadavg()[0]; // Média de carga do último minuto
        const cpuUsage = Math.min(100, Math.round((loadAvg / cpus) * 100));

        return NextResponse.json({
            cpuUsage: `${cpuUsage}%`,
            latency: `${latency}ms`,
            uptime: Math.floor(os.uptime()),
            status: 'online'
        });
    } catch (error) {
        return NextResponse.json({
            cpuUsage: '0%',
            latency: '0ms',
            status: 'offline'
        }, { status: 500 });
    }
}