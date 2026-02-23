// src/services/project.service.ts
import { prisma } from '@/lib/prisma';

export class ProjectService {
    /**
     * Cria um novo projeto dentro de um Workspace
     */
    static async createProject(data: {
        name: string;
        description?: string;
        workspaceId: string;
    }) {
        return await prisma.project.create({
            data: {
                name: data.name,
                description: data.description,
                workspaceId: data.workspaceId,
                status: 'active'
            }
        });
    }

    /**
     * Lista todos os projetos de um Workspace específico
     */
    static async getProjectsByWorkspace(workspaceId: string) {
        return await prisma.project.findMany({
            where: {
                workspaceId: workspaceId
            },
            include: {
                _count: {
                    select: { tasks: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
    }

    /**
     * Busca um projeto específico garantindo que pertence ao Workspace informado
     */
    static async getProjectById(projectId: string, workspaceId: string) {
        return await prisma.project.findFirst({
            where: {
                id: projectId,
                workspaceId: workspaceId
            },
            include: {
                tasks: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
    }
}