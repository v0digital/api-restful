// src/app/api/settings/api-key/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { generateApiKey } from '@/lib/utils';

export async function PATCH() {
    try {
        const userId = await getSession();

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });

        // Apenas ADMIN ou MANAGER podem ter chaves
        if (!user || (user.role !== 'MANAGER' && user.role !== 'ADMIN')) {
            return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
        }

        const newKey = generateApiKey();

        await prisma.user.update({
            where: { id: userId },
            data: { apiKey: newKey }
        });

        return NextResponse.json({ apiKey: newKey });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}