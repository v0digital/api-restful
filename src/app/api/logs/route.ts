// src/app/api/logs/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q');
        const action = searchParams.get('action');
        const resource = searchParams.get('resource');

        const logs = await prisma.auditLog.findMany({
            where: {
                AND: [
                    query ? {
                        OR: [
                            { action: { contains: query } },
                            { resource: { contains: query } },
                            { details: { contains: query } },
                            { user: { name: { contains: query } } }
                        ]
                    } : {},
                    action ? { action } : {},
                    resource ? { resource } : {},
                ]
            },
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 50 // Limitação de performance para ERP profissional
        });

        return NextResponse.json(logs || [], {
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate',
            },
        });
    } catch (error) {
        return NextResponse.json([], { status: 500 });
    }
}