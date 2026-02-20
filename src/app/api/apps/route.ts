// src/app/api/apps/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const apps = await prisma.app.findMany({
            orderBy: { name: 'asc' }
        });

        return NextResponse.json(apps);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao carregar módulos' }, { status: 500 });
    }
}