// src/services/webhook.service.ts
import { prisma } from '@/lib/prisma';

export class WebhookService {
    /**
     * Dispara um evento para todos os webhooks cadastrados em um workspace
     */
    static async trigger(workspaceId: string, event: string, payload: any) {
        // Busca webhooks ativos que assinaram esse evento específico
        const webhooks = await prisma.webhook.findMany({
            where: {
                workspaceId: workspaceId,
            }
        });

        const activeWebhooks = webhooks.filter((wh: any) => {
            const events = wh.events as string[]; // Cast do campo JSON
            return events.includes(event) || events.includes('*');
        });

        // Envia as requisições de forma assíncrona (não trava o processo principal)
        const deliveries = activeWebhooks.map(async (webhook) => {
            try {
                const response = await fetch(webhook.url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Pinguin-Event': event,
                        'X-Pinguin-Delivery-Id': crypto.randomUUID(),
                    },
                    body: JSON.stringify({
                        event,
                        timestamp: new Date().toISOString(),
                        data: payload
                    }),
                });

                return { url: webhook.url, success: response.ok };
            } catch (error) {
                console.error(`[Webhook Error] Failed to delivery to ${webhook.url}`, error);
                return { url: webhook.url, success: false };
            }
        });

        return Promise.all(deliveries);
    }

    /**
     * Cadastra um novo endpoint de Webhook
     */
    static async register(data: { url: string; events: string[]; workspaceId: string }) {
        return await prisma.webhook.create({
            data: {
                url: data.url,
                events: data.events,
                workspaceId: data.workspaceId,
            }
        });
    }

    /**
     * Remove um webhook
     */
    static async remove(id: string, workspaceId: string) {
        return await prisma.webhook.delete({
            where: { id, workspaceId }
        });
    }
}