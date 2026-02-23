// src/app/api/search/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const q = searchParams.get('q');

        if (!q || q.length < 2) {
            return NextResponse.json({ users: [], projects: [], tasks: [] });
        }

        // Execução paralela para performance de ERP
        const [users, projects, tasks] = await Promise.all([
            prisma.user.findMany({
                where: {
                    OR: [
                        { name: { contains: q } },
                        { email: { contains: q } },
                        { username: { contains: q } }
                    ]
                },
                select: { id: true, name: true, email: true, image: true },
                take: 5
            }),
            prisma.project.findMany({
                where: { name: { contains: q } },
                select: { id: true, name: true },
                take: 5
            }),
            prisma.task.findMany({
                where: { title: { contains: q } },
                select: { id: true, title: true, status: true },
                take: 5
            })
        ]);

        return NextResponse.json({
            users: users || [],
            projects: projects || [],
            tasks: tasks || []
        });
    } catch (error) {
        console.error('SEARCH_ERROR:', error);
        return NextResponse.json({ error: 'Erro na busca global' }, { status: 500 });
    }
}