// src/services/auth.service.ts
import { prisma } from '@/lib/prisma';

export class AuthService {
    /**
     * Valida uma API Key e retorna o Workspace associado
     * Essencial para as rotas /api/v1/*
     */
    static async validateApiKey(key: string) {
        if (!key) return null;

        const apiKeyRecord = await prisma.apiKey.findUnique({
            where: { key },
            include: {
                workspace: {
                    select: {
                        id: true,
                        name: true,
                        slug: true
                    }
                }
            }
        });

        // Verifica se a chave existe e se não está expirada
        if (!apiKeyRecord) return null;

        if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) {
            return null;
        }

        return apiKeyRecord.workspace;
    }

    /**
     * Gera uma nova API Key para um Workspace
     */
    static async generateApiKeyForWorkspace(workspaceId: string, name: string) {
        const { randomBytes } = await import('crypto');
        const key = `sk_live_${randomBytes(24).toString('hex')}`;

        return await prisma.apiKey.create({
            data: {
                key,
                name,
                workspaceId
            }
        });
    }

    /**
     * Revoga (deleta) uma API Key
     */
    static async revokeApiKey(keyId: string, workspaceId: string) {
        return await prisma.apiKey.delete({
            where: {
                id: keyId,
                workspaceId: workspaceId // Segurança extra
            }
        });
    }
}