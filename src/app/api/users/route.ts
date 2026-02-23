// src/app/api/users/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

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
                username: true,
                role: true,
                image: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(users || []);
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno ao buscar dados' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, username, password, role, executorId } = body;

        const forwardedFor = request.headers.get('x-forwarded-for');
        const ip = forwardedFor ? forwardedFor.split(',')[0] : '127.0.0.1';

        if (!name || !email || !password || !executorId) {
            return NextResponse.json({ error: 'Parâmetros insuficientes' }, { status: 400 });
        }

        const result = await prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    name,
                    email,
                    username,
                    password,
                    role: role as Role,
                },
            });

            await tx.auditLog.create({
                data: {
                    action: 'CREATE',
                    resource: 'USER',
                    ip: ip,
                    status: 201,
                    // Deixamos userId nulo caso o executorId de teste não exista no banco ainda
                    payload: {
                        event: 'USER_PROVISIONING',
                        target: email,
                        name: name,
                        username: username,
                        role: role || 'USER',
                        executedBy: executorId
                    }
                }
            });

            return newUser;
        });

        return NextResponse.json(result, { status: 201 });
    } catch (error: any) {
        // Log para você debugar se necessário
        console.error('ERRO_API_POST_USER:', error);

        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'E-mail já está em uso' }, { status: 409 });
        }

        return NextResponse.json({ error: 'Erro ao processar criação' }, { status: 500 });
    }
}