// src/app/api/tasks/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, projectId, userId } = body;

        // Validação de Integridade de Dados
        if (!title || !projectId || !userId) {
            return NextResponse.json(
                { error: 'Inconsistência de dados: Título, Projeto e Usuário são obrigatórios.' },
                { status: 400 }
            );
        }

        // Persistência Exata seguindo schema.prisma
        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                status: 'TODO',
                project: {
                    connect: { id: String(projectId) }
                },
                createdBy: {
                    connect: { id: String(userId) }
                }
            }
        });

        return NextResponse.json(task, { status: 201 });

    } catch (error: any) {
        console.error("[PRISMA_WRITE_ERROR]:", error.message);

        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Chave única violada.' }, { status: 409 });
        }

        if (error.code === 'P2025' || error.code === 'P2003') {
            return NextResponse.json(
                { error: 'Registro de Usuário ou Projeto não localizado no banco MySQL.' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Falha interna na persistência da tarefa.' },
            { status: 500 }
        );
    }
}