// src/services/audit.service.ts
import { prisma } from '@/lib/prisma';

export async function createAuditLog(data: {
    action: string;
    resource: string;
    details?: any;
    userId?: string;
    ip?: string;
}) {
    try {
        await prisma.auditLog.create({
            data: {
                action: data.action.toUpperCase(),
                resource: data.resource.toUpperCase(),
                details: data.details ? JSON.stringify(data.details) : null,
                userId: data.userId,
                ip: data.ip
            }
        });
    } catch (error) {
        console.error('❌ FALHA AO GERAR LOG DE AUDITORIA:', error);
    }
}