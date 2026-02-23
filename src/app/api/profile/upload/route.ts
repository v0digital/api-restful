// src/app/api/profile/upload/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const { image, userId } = await request.json();

        if (!image || !userId) {
            return NextResponse.json({ error: 'Incomplete data' }, { status: 400 });
        }

        const updated = await prisma.user.update({
            where: { id: userId },
            data: { image },
            select: { image: true }
        });

        await prisma.auditLog.create({
            data: {
                action: 'UPDATE_AVATAR',
                resource: 'USERS',
                userId: userId,
                ip: request.headers.get('x-forwarded-for') || '127.0.0.1',
                status: 200,
                payload: { event: 'image_upload' }
            }
        });

        return NextResponse.json({ success: true, image: updated.image });
    } catch (error) {
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}