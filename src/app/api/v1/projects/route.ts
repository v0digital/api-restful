// src/app/api/v1/projects/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { ProjectService } from '@/services/project.service';

/**
 * GET /api/v1/projects
 * Lista todos os projetos do Workspace vinculado à API Key
 */
export async function GET(req: NextRequest) {
    try {
        const apiKey = req.headers.get('x-api-key');
        const workspace = await AuthService.validateApiKey(apiKey || '');

        if (!workspace) {
            return NextResponse.json({ error: 'Unauthorized: Invalid API Key' }, { status: 401 });
        }

        const projects = await ProjectService.getProjectsByWorkspace(workspace.id);

        return NextResponse.json({
            workspace: workspace.name,
            total: projects.length,
            projects
        });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * POST /api/v1/projects
 * Cria um novo projeto no Workspace
 */
export async function POST(req: NextRequest) {
    try {
        const apiKey = req.headers.get('x-api-key');
        const workspace = await AuthService.validateApiKey(apiKey || '');

        if (!workspace) {
            return NextResponse.json({ error: 'Unauthorized: Invalid API Key' }, { status: 401 });
        }

        const body = await req.json();

        if (!body.name) {
            return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
        }

        const newProject = await ProjectService.createProject({
            name: body.name,
            description: body.description,
            workspaceId: workspace.id
        });

        return NextResponse.json(newProject, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }
}