// src/app/api/profile/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const user = await prisma.user.findFirst({
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                bio: true,
                profession: true,
                company: true,
                location: true,
                instagram: true,
                github: true,
                youtube: true,
                twitch: true,
                role: true,
                image: true,
                createdAt: true,
                workspaces: {
                    select: {
                        workspace: {
                            select: { name: true }
                        }
                    }
                }
            }
        });

        if (!user) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, name, email, username, bio, profession, company, location, instagram, github, youtube, twitch } = body;

        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { name, email, username, bio, profession, company, location, instagram, github, youtube, twitch }
        });

        await prisma.auditLog.create({
            data: {
                action: 'UPDATE_PROFILE',
                resource: 'USERS',
                userId: updatedUser.id,
                ip: request.headers.get('x-forwarded-for') || '127.0.0.1',
                status: 200,
                payload: { name, username }
            }
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}