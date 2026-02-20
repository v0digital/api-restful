// src/app/api/settings/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/services/audit.service';

export async function GET() {
    try {
        const settings = await prisma.systemSettings.findFirst();

        if (!settings) {
            return NextResponse.json({
                domain: 'v0digital.com.br',
                serverName: 'erp-production',
                logsEnabled: false
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        return NextResponse.json({ error: 'erro ao buscar configurações' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { domain, serverName, logsEnabled } = body;

        // Persistência usando upsert para garantir que o ID fixo exista
        const updatedSettings = await prisma.systemSettings.upsert({
            where: { id: 'global_settings' },
            update: {
                ...(domain && { domain }),
                ...(serverName && { serverName }),
                ...(typeof logsEnabled === 'boolean' && { logsEnabled })
            },
            create: {
                id: 'global_settings',
                domain: domain || 'v0digital.com.br',
                serverName: serverName || 'erp-production',
                logsEnabled: logsEnabled || false
            },
        });

        // Registro de Auditoria
        await createAuditLog({
            action: 'UPDATE',
            resource: 'SYSTEM_SETTINGS',
            details: body
        });

        return NextResponse.json({
            message: 'configurações salvas com sucesso',
            data: updatedSettings
        });
    } catch (error) {
        return NextResponse.json({ error: 'erro ao processar as configurações' }, { status: 500 });
    }
}