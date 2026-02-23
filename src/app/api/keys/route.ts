// src/app/api/keys/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Em um ERP SaaS, buscaríamos pelo ID da sessão.
        // Aqui pegamos o primeiro workspace como referência.
        const workspace = await prisma.workspace.findFirst();

        if (!workspace) {
            return NextResponse.json([]);
        }

        const keys = await prisma.apiKey.findMany({
            where: { workspaceId: workspace.id },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                key: true,
                createdAt: true,
                // Nota: o schema atual não possui lastUsed, simulando para o front não quebrar
            }
        });

        // Mapeando para bater com a Interface do seu Frontend
        const formattedKeys = keys.map(k => ({
            ...k,
            lastUsed: null // Implementar lógica de logs futuramente se desejar
        }));

        return NextResponse.json(formattedKeys);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao carregar chaves' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name } = body;

        const workspace = await prisma.workspace.findFirst();

        if (!workspace) {
            return NextResponse.json({ error: 'Workspace não configurado' }, { status: 400 });
        }

        // Geração de chave padrão sk_live_...
        const generatedKey = `sk_live_${randomBytes(24).toString('hex')}`;

        const newKey = await prisma.apiKey.create({
            data: {
                name: name || 'Nova Chave de API',
                key: generatedKey,
                workspaceId: workspace.id
            }
        });

        return NextResponse.json(newKey);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao gerar credencial' }, { status: 500 });
    }
}