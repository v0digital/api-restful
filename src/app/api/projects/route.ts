// src/app/api/projects/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const projects = await prisma.project.findMany({
            orderBy: { updatedAt: 'desc' },
            include: {
                _count: {
                    select: { tasks: true }
                }
            }
        });
        return NextResponse.json(projects);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao listar projetos' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, slug } = body;

        if (!name || !slug) {
            return NextResponse.json({ error: 'Nome e Slug são obrigatórios' }, { status: 400 });
        }

        const workspace = await prisma.workspace.findFirst();

        if (!workspace) {
            return NextResponse.json({ error: 'Nenhum workspace configurado' }, { status: 400 });
        }

        // Correção da estrutura data e remoção de erro de sintaxe
        const project = await prisma.project.create({
            data: {
                name,
                slug: slug.toLowerCase().trim().replace(/\s+/g, '-'),
                status: 'active',
                workspace: {
                    connect: { id: workspace.id }
                }
            }
        });

        return NextResponse.json(project, { status: 201 });
    } catch (error: any) {
        console.error("CREATE_PROJECT_ERROR:", error);

        // Se o erro for de campo inexistente mesmo após o generate,
        // o log abaixo ajudará a identificar
        return NextResponse.json(
            { error: 'Erro de validação no banco de dados. Verifique se o campo slug existe.' },
            { status: 500 }
        );
    }
}