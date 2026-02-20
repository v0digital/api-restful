// src/app/api/profile/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Buscando o usuário criado no seed para teste
        const user = await prisma.user.findUnique({
            where: { email: 'admin@admin.com' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
                createdAt: true
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado no banco' }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email } = body;

        // Atualiza baseado no email fixo de admin por enquanto
        const updatedUser = await prisma.user.update({
            where: { email: 'admin@admin.com' },
            data: { name, email }
        });

        // Registro na tabela audit_logs (mapeada no schema)
        await prisma.auditLog.create({
            data: {
                action: 'UPDATE',
                resource: 'PROFILE',
                details: JSON.stringify({ oldEmail: 'admin@admin.com', newEmail: email, name }),
                userId: updatedUser.id
            }
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao atualizar perfil' }, { status: 500 });
    }
}