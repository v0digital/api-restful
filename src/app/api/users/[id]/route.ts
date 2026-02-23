// src/app/api/users/[id]/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const user = await prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, username: true, role: true, image: true }
        });

        if (!user) return NextResponse.json({ error: 'Não localizado' }, { status: 404 });
        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Destruturação cuidadosa
        const { name, email, username, role, password, image, executorId } = body;

        // Montagem do objeto de update
        const updateData: any = {
            name,
            email,
            username: username || null, // MySQL Unique permite múltiplos NULL, mas não múltiplas strings vazias
            role: role as Role
        };

        if (password && password.trim() !== '') {
            updateData.password = password;
        }

        if (image !== undefined) {
            updateData.image = image;
        }

        const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';

        const result = await prisma.$transaction(async (tx) => {
            // 1. Verificar se o novo username já existe em outro usuário antes de dar erro de constraint
            if (username) {
                const conflict = await tx.user.findFirst({
                    where: { username, NOT: { id } }
                });
                if (conflict) throw new Error('USERNAME_TAKEN');
            }

            // 2. Update do usuário
            const updatedUser = await tx.user.update({
                where: { id },
                data: updateData,
                select: { id: true, name: true, email: true, username: true, role: true }
            });

            // 3. Log de Auditoria com verificação de Executor
            // Se o executorId for inválido, não passamos para o campo userId para não quebrar a FK
            const validExecutor = executorId ? await tx.user.findUnique({ where: { id: executorId } }) : null;

            await tx.auditLog.create({
                data: {
                    action: 'UPDATE',
                    resource: 'USER',
                    ip: ip,
                    status: 200,
                    userId: validExecutor ? executorId : null, // Evita erro 500 se o ID do executor for inválido
                    payload: {
                        event: 'USER_UPDATED',
                        target: email,
                        updatedFields: Object.keys(updateData).filter(k => k !== 'password'), // Não logar campo de senha
                        executedBy: executorId || 'system'
                    }
                }
            });

            return updatedUser;
        });

        return NextResponse.json(result);
    } catch (error: any) {
        // Log real no console do servidor para você debugar
        console.error('API_UPDATE_ERROR:', error);

        if (error.message === 'USERNAME_TAKEN') {
            return NextResponse.json({ error: 'Este nome de usuário já está em uso' }, { status: 409 });
        }

        if (error.code === 'P2002') {
            const target = error.meta?.target || '';
            if (target.includes('email')) {
                return NextResponse.json({ error: 'Este e-mail já está sendo utilizado' }, { status: 409 });
            }
            if (target.includes('username')) {
                return NextResponse.json({ error: 'Este nome de usuário já está em uso' }, { status: 409 });
            }
        }

        return NextResponse.json({ error: 'Erro ao atualizar: ' + (error.message || 'Erro interno') }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.delete({ where: { id } });

            await tx.auditLog.create({
                data: {
                    action: 'DELETE',
                    resource: 'USER',
                    ip: ip,
                    status: 200,
                    payload: {
                        event: 'USER_DELETED',
                        target: user.email,
                        deletedId: user.id
                    }
                }
            });
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao remover' }, { status: 500 });
    }
}