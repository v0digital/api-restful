// src/app/api/server/logs/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
    // Cabeçalhos específicos para streaming que o proxy.ts reforça
    return new NextResponse(null, {
        status: 200,
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no', // Força Nginx a não fazer buffer
        },
    });
}

export async function POST(request: Request) {
    try {
        const { enabled } = await request.json();

        return NextResponse.json({
            message: enabled ? 'streaming de logs ativado' : 'streaming de logs interrompido',
            status: enabled
        });
    } catch (error) {
        return NextResponse.json({ error: 'erro ao alterar estado dos logs' }, { status: 500 });
    }
}