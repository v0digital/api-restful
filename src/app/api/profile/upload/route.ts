// src/app/api/profile/upload/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { image } = body;

        if (!image) {
            return NextResponse.json({ error: 'Nenhuma imagem fornecida' }, { status: 400 });
        }

        // Busca o usuário primeiro para garantir o ID para o Log
        const user = await prisma.user.findUnique({
            where: { email: 'admin@admin.com' }
        });

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: { image: image },
            select: { image: true }
        });

        await prisma.auditLog.create({
            data: {
                action: 'UPDATE',
                resource: 'PROFILE_IMAGE',
                details: 'Avatar atualizado via Base64 (LongText)',
                userId: user.id,
                ip: request.headers.get('x-forwarded-for') || '127.0.0.1'
            }
        });

        return NextResponse.json({
            success: true,
            image: updatedUser.image
        });

    } catch (error: any) {
        console.error(' [PROFILE_UPLOAD_ERROR]:', error.message);
        return NextResponse.json({ error: 'Erro ao salvar no banco. Verifique o tamanho do pacote MySQL.' }, { status: 500 });
    }
}