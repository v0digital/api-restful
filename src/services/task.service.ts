// src/services/task.service.ts
import { prisma } from '@/lib/prisma';
import { TaskStatus } from '@prisma/client';

export class TaskService {
    /**
     * Cria uma nova tarefa vinculada a um projeto
     */
    static async createTask(data: {
        title: string;
        description?: string;
        projectId: string;
        createdById: string;
        assignedToId?: string;
        priority?: number;
        dueDate?: Date;
    }) {
        return await prisma.task.create({
            data: {
                title: data.title,
                description: data.description,
                projectId: data.projectId,
                createdById: data.createdById,
                assignedToId: data.assignedToId,
                priority: data.priority ?? 1,
                dueDate: data.dueDate,
                status: TaskStatus.TODO
            },
            include: {
                project: true,
                createdBy: {
                    select: { name: true, email: true }
                }
            }
        });
    }

    /**
     * Atualiza o status de uma tarefa e prepara o terreno para Webhooks
     */
    static async updateStatus(taskId: string, status: TaskStatus) {
        const task = await prisma.task.update({
            where: { id: taskId },
            data: { status },
            include: {
                project: {
                    select: { workspaceId: true }
                }
            }
        });

        // TODO: Aqui dispararemos o WebhookService futuramente
        // console.log(`Evento: task.updated para o workspace ${task.project.workspaceId}`);

        return task;
    }

    /**
     * Lista tarefas filtradas por projeto ou responsável
     */
    static async getTasks(filters: { projectId?: string; assignedToId?: string }) {
        return await prisma.task.findMany({
            where: {
                projectId: filters.projectId,
                assignedToId: filters.assignedToId
            },
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'desc' }
            ],
            include: {
                assignedTo: {
                    select: { name: true, image: true }
                }
            }
        });
    }

    /**
     * Deleta uma tarefa
     */
    static async deleteTask(taskId: string) {
        return await prisma.task.delete({
            where: { id: taskId }
        });
    }
}