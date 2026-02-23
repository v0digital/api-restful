// src/app/api/webhooks/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Busca os webhooks ordenados por criação
        const webhooks = await prisma.webhook.findMany({
            orderBy: { createdAt: 'desc' }
        });

        // Mapeamento para garantir a integridade da estrutura enviada ao front-end
        const formattedWebhooks = webhooks.map(hook => ({
            id: hook.id,
            url: hook.url,
            events: Array.isArray(hook.events) ? hook.events : [],
            status: 'ACTIVE',
            createdAt: hook.createdAt
        }));

        return NextResponse.json(formattedWebhooks);
    } catch (error) {
        return NextResponse.json(
            { error: 'Falha ao carregar endpoints de integração' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) { // Tipagem correta
    try {
        const body = await request.json();
        const { url, events, workspaceId } = body;

        if (!url || !events) {
            return NextResponse.json(
                { error: 'URL de destino e eventos são obrigatórios' },
                { status: 400 }
            );
        }

        // Criando o registro no banco de dados (MySQL via Prisma)
        const newWebhook = await prisma.webhook.create({
            data: {
                url,
                events, // Prisma aceita Json ou String[] dependendo do seu schema
                workspaceId: workspaceId || (await prisma.workspace.findFirst())?.id || '',
            }
        });

        // Registro de auditoria obrigatório para conformidade em ERPs
        await logAudit({
            action: 'CREATE_WEBHOOK',
            resource: 'INTEGRATIONS',
            userId: 'system', // TODO: Integrar com session via proxy
            payload: { url, events },
            status: 201,
            ip: request.headers.get('x-forwarded-for') || '127.0.0.1'
        });

        return NextResponse.json(newWebhook, { status: 201 });
    } catch (error) {
        console.error('[WEBHOOK_POST_ERROR]:', error);
        return NextResponse.json(
            { error: 'Erro interno ao registrar o webhook' },
            { status: 500 }
        );
    }
}