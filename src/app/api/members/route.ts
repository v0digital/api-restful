// src/app/api/members/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        // Num ERP real, você extrai o WorkspaceID do Token/Sessão.
        // Simulando a obtenção do Workspace principal
        const workspace = await prisma.workspace.findFirst();

        const members = await prisma.workspaceMember.findMany({
            include: {
                user: { select: { id: true, name: true, email: true, image: true } }
            },
            orderBy: { user: { name: 'asc' } }
        });

        const formattedMembers = members.map((m) => ({
            id: m.userId,
            name: m.user.name,
            email: m.user.email,
            role: m.role,
            status: 'ACTIVE',
            avatar: m.user.image,
        }));

        // Fallback: Se não houver membros no workspace (novo ERP), busca usuários globais
        let finalMembers = formattedMembers;
        if (finalMembers.length === 0) {
            const fallbackUsers = await prisma.user.findMany({
                select: { id: true, name: true, email: true, role: true, image: true }
            });
            finalMembers = fallbackUsers.map(u => ({
                id: u.id, name: u.name, email: u.email, role: u.role, status: 'ACTIVE', avatar: u.image,
            }));
        }

        return NextResponse.json({
            members: finalMembers,
            inviteCode: workspace?.inviteCode || null
        });
    } catch (error) {
        return NextResponse.json({ error: 'Erro interno ao buscar dados do workspace' }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { action } = body;

        // Recupera o Workspace principal
        const workspace = await prisma.workspace.findFirst();

        if (!workspace) {
            return NextResponse.json({ error: 'Workspace não localizado no sistema' }, { status: 404 });
        }

        const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';

        if (action === 'GENERATE') {
            // Gera um código único alfanumérico de 8 caracteres
            const newCode = Math.random().toString(36).substring(2, 10).toUpperCase();

            await prisma.$transaction(async (tx) => {
                await tx.workspace.update({
                    where: { id: workspace.id },
                    data: { inviteCode: newCode }
                });

                await tx.auditLog.create({
                    data: {
                        action: 'UPDATE',
                        resource: 'WORKSPACE',
                        ip: ip,
                        status: 200,
                        payload: { event: 'INVITE_LINK_GENERATED', workspaceId: workspace.id }
                    }
                });
            });

            return NextResponse.json({ inviteCode: newCode });
        }

        if (action === 'REVOKE') {
            await prisma.$transaction(async (tx) => {
                await tx.workspace.update({
                    where: { id: workspace.id },
                    data: { inviteCode: null }
                });

                await tx.auditLog.create({
                    data: {
                        action: 'UPDATE',
                        resource: 'WORKSPACE',
                        ip: ip,
                        status: 200,
                        payload: { event: 'INVITE_LINK_REVOKED', workspaceId: workspace.id }
                    }
                });
            });

            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Ação não suportada' }, { status: 400 });
    } catch (error) {
        console.error('ERRO_PATCH_INVITE:', error);
        return NextResponse.json({ error: 'Falha ao processar a atualização do workspace' }, { status: 500 });
    }
}