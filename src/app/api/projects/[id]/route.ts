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

        // Escape para evitar que "new" seja tratado como um ID de banco
        if (id === 'new') {
            return NextResponse.json({ error: 'Método não permitido para este endpoint' }, { status: 405 });
        }

        const project = await prisma.project.findUnique({
            where: { id },
            include: {
                tasks: {
                    orderBy: { createdAt: 'desc' }
                },
                _count: {
                    select: { tasks: true }
                }
            }
        });

        if (!project) {
            return NextResponse.json({ error: 'Projeto não localizado no sistema' }, { status: 404 });
        }

        return NextResponse.json(project);
    } catch (error) {
        console.error("GET_PROJECT_ERROR:", error);
        return NextResponse.json({ error: 'Falha na comunicação com o banco de dados' }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Validação mínima de payload para ERP
        if (!body.name && !body.slug) {
            return NextResponse.json({ error: 'Nenhum dado fornecido para atualização' }, { status: 400 });
        }

        const updatedProject = await prisma.project.update({
            where: { id },
            data: {
                name: body.name,
                slug: body.slug ? body.slug.toLowerCase().trim().replace(/\s+/g, '-') : undefined,
                description: body.description,
                status: body.status
            }
        });

        return NextResponse.json(updatedProject);
    } catch (error) {
        console.error("PATCH_PROJECT_ERROR:", error);
        return NextResponse.json({ error: 'Falha ao atualizar registro' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Em ERP, verificamos dependências antes de deletar ou usamos Cascade
        // O schema atual está configurado para Cascade no Workspace, mas Project -> Task
        // precisa de atenção se não houver onDelete: Cascade no schema.
        await prisma.project.delete({
            where: { id }
        });

        return NextResponse.json({ success: true, message: 'Projeto removido' });
    } catch (error) {
        console.error("DELETE_PROJECT_ERROR:", error);
        return NextResponse.json({ error: 'Erro ao remover projeto ou existem dependências ativas' }, { status: 500 });
    }
}