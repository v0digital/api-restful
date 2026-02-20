// src/app/api/users/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const user = await prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, role: true }
        });

        if (!user) return NextResponse.json({ error: 'Não localizado' }, { status: 404 });
        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { name, email, role, password } = body;

        const updateData: any = { name, email, role };
        if (password && password.trim() !== '') {
            updateData.password = password;
        }

        const result = await prisma.$transaction(async (tx) => {
            const updatedUser = await tx.user.update({
                where: { id },
                data: updateData,
                select: { id: true, name: true, email: true, role: true }
            });

            await tx.auditLog.create({
                data: {
                    action: 'UPDATE',
                    resource: 'USER',
                    details: `Dados do usuário ${email} atualizados via painel.`,
                }
            });

            return updatedUser;
        });

        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.delete({ where: { id } });

            await tx.auditLog.create({
                data: {
                    action: 'DELETE',
                    resource: 'USER',
                    details: `Usuário ${user.email} removido permanentemente.`,
                }
            });
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao remover' }, { status: 500 });
    }
}