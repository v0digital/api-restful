// src/app/api/security/sessions/[id]/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> } // NEXTJS 16 Exige Promise aqui
) {
    try {
        const { id } = await params;
        const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';

        await prisma.$transaction(async (tx) => {
            const session = await tx.session.delete({
                where: { id }
            });

            // Usando o prisma direto no log para não quebrar a aplicação
            await tx.auditLog.create({
                data: {
                    action: 'REVOKE_SESSION',
                    resource: 'SECURITY',
                    ip: ip,
                    status: 200,
                    userId: session.userId,
                    payload: { sessionId: id, device: session.device }
                }
            });
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("ERRO_REVOKE_SESSION:", error);
        return NextResponse.json({ error: 'Erro interno ao revogar sessão' }, { status: 500 });
    }
}