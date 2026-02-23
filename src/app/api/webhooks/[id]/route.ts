// src/app/api/webhooks/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        const deleted = await prisma.webhook.delete({
            where: { id }
        });

        await logAudit({
            action: 'DELETE_WEBHOOK',
            resource: 'INTEGRATIONS',
            userId: 'system',
            payload: { url: deleted.url },
            status: 200
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao remover webhook' }, { status: 500 });
    }
}