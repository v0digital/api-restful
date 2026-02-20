// src/lib/auth.ts
import { cookies, headers } from 'next/headers';

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const cookieStore = await cookies();

    cookieStore.set('saas_session', userId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: expiresAt,
        sameSite: 'lax',
        path: '/',
    });
}

export async function getSession() {
    const cookieStore = await cookies();
    const session = cookieStore.get('saas_session')?.value;
    if (!session) return null;
    return session;
}

export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete('saas_session');
}

// Nova função para buscar os dados do hardware/dispositivo
export async function getDeviceInfo() {
    const headerList = await headers();
    const userAgent = headerList.get('user-agent') || 'Unknown';

    // Extrai info do SO/Hardware de forma limpa
    const match = userAgent.match(/\(([^)]+)\)/);
    const rawInfo = match ? match[1].split(';')[0].trim() : 'Generic';

    // Retorna no formato leonardo-X99E ou windows-X99E
    return `${rawInfo.split(' ')[0].toLowerCase()}-X99E`;
}