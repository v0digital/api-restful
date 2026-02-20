// src/app/api/auth/api-key/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { randomBytes } from 'crypto';

export async function GET() {
    try {
        const userId = await getSession();

        if (!userId) {
            return NextResponse.json({ error: 'sessão inválida ou expirada' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { apiKey: true }
        });

        return NextResponse.json({ apiKey: user?.apiKey || null });
    } catch (error) {
        console.error('API_KEY_GET_ERROR:', error);
        return NextResponse.json({ error: 'erro interno ao buscar chave' }, { status: 500 });
    }
}

export async function POST() {
    try {
        const userId = await getSession();

        if (!userId) {
            return NextResponse.json({ error: 'não autorizado: sessão não encontrada' }, { status: 401 });
        }

        // Gera uma nova chave sk_live_ (64 chars hex + prefixo)
        const newKey = `sk_live_${randomBytes(32).toString('hex')}`;

        // Update no banco de dados
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { apiKey: newKey },
            select: { apiKey: true }
        });

        return NextResponse.json({
            success: true,
            apiKey: updatedUser.apiKey
        });

    } catch (error) {
        console.error('API_KEY_POST_ERROR:', error);

        // Verifica se o erro é de restrição única (apiKey duplicada, embora raro com 32 bytes)
        return NextResponse.json(
            { error: 'erro ao gerar ou salvar nova chave no banco' },
            { status: 500 }
        );
    }
}