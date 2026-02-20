// src/app/api/server/purge/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
    try {
        // Simulação de delay de processamento do servidor (Nginx Purge)
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const cookieStore = await cookies();

        // Define o timestamp para o rate limit de 30s no proxy.ts
        cookieStore.set('last_purge_timestamp', Date.now().toString(), {
            httpOnly: true,
            secure: true,
            path: '/',
            maxAge: 60 // Expira em 1 minuto
        });

        return NextResponse.json({
            success: true,
            message: 'cache do servidor purgado com sucesso'
        });
    } catch (error) {
        return NextResponse.json(
            { error: 'falha ao executar purge no nginx' },
            { status: 500 }
        );
    }
}