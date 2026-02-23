// src/app/api/v1/tasks/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { TaskService } from '@/services/task.service';

/**
 * GET /api/v1/tasks
 * Lista tarefas com filtros opcionais (projectId, assignedToId)
 */
export async function GET(req: NextRequest) {
    try {
        const apiKey = req.headers.get('x-api-key');
        const workspace = await AuthService.validateApiKey(apiKey || '');

        if (!workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const projectId = searchParams.get('projectId') || undefined;

        // Buscamos as tarefas usando o service
        const tasks = await TaskService.getTasks({ projectId });

        return NextResponse.json(tasks);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * POST /api/v1/tasks
 * Cria uma nova tarefa vinculada a um projeto e dispara notificações
 */
export async function POST(req: NextRequest) {
    try {
        const apiKey = req.headers.get('x-api-key');
        const workspace = await AuthService.validateApiKey(apiKey || '');

        if (!workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();

        // Validação básica de campos obrigatórios
        if (!body.title || !body.projectId) {
            return NextResponse.json({ error: 'Title and projectId are required' }, { status: 400 });
        }

        const newTask = await TaskService.createTask({
            title: body.title,
            description: body.description,
            projectId: body.projectId,
            priority: body.priority,
            dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
            createdById: 'api-system', // Identificamos que veio via API
        });

        return NextResponse.json(newTask, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }
}