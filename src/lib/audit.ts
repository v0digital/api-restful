// src/lib/audit.ts
import { prisma } from './prisma';

interface AuditData {
    action: string;
    resource: string;
    userId: string;
    payload?: any;
    status?: number;
    ip?: string;
}

export async function logAudit({ action, resource, userId, payload, status = 200, ip }: AuditData) {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                resource,
                userId,
                payload: payload || {},
                status,
                ip: ip || '127.0.0.1'
            }
        });
    } catch (error) {
        console.error(' [AUDIT_LOG_ERROR]:', error);
    }
}