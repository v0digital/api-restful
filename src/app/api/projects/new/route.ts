// src/app/api/projects/[id]/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Se o ID for 'new', retornamos uma estrutura vazia amigável
        // ou 204 No Content para não quebrar o roteamento do Next
        if (id === 'new') {
            return NextResponse.json({ isNew: true }, { status: 200 });
        }

        const project = await prisma.project.findUnique({
            where: { id },
            include: {
                tasks: { orderBy: { createdAt: 'desc' } },
                _count: { select: { tasks: true } }
            }
        });

        if (!project) {
            return NextResponse.json({ error: 'Projeto inexistente' }, { status: 404 });
        }

        return NextResponse.json(project);
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
    }
}
// ... manter PATCH e DELETE abaixo