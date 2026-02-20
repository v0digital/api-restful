// src/app/api/users/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q');

        const users = await prisma.user.findMany({
            where: query ? {
                OR: [
                    { name: { contains: query } },
                    { email: { contains: query } },
                ],
            } : {},
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(users || []);
    } catch (error) {
        // Log para debug em desenvolvimento
        console.error('Erro na busca de usuários:', error);
        return NextResponse.json({ error: 'Erro interno ao buscar dados' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, password, role } = body;

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
        }

        const result = await prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    name,
                    email,
                    password, // Lembre-se de usar hash em produção
                    role: role || 'USER',
                },
            });

            await tx.auditLog.create({
                data: {
                    action: 'CREATE',
                    resource: 'USER',
                    details: `Usuário ${email} provisionado no sistema.`,
                }
            });

            return newUser;
        });

        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao processar criação' }, { status: 500 });
    }
}