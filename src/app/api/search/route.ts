// src/app/api/search/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const q = searchParams.get('q');

        if (!q || q.length < 2) {
            return NextResponse.json({ users: [], apps: [] });
        }

        // Busca paralela para performance de ERP
        const [users, apps] = await Promise.all([
            prisma.user.findMany({
                where: {
                    OR: [
                        { name: { contains: q } },
                        { email: { contains: q } }
                    ]
                },
                select: { id: true, name: true, email: true, role: true },
                take: 5
            }),
            prisma.app.findMany({
                where: {
                    OR: [
                        { name: { contains: q } },
                        { slug: { contains: q } }
                    ]
                },
                select: { id: true, name: true, slug: true, icon: true },
                take: 5
            })
        ]);

        return NextResponse.json({ users, apps });
    } catch (error) {
        return NextResponse.json({ error: 'Erro na busca global' }, { status: 500 });
    }
}