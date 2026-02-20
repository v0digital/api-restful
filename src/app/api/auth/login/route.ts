// src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Em produção, utilize bcrypt.compare() para validar o hash da senha
    if (!user || user.password !== password) {
      return NextResponse.json({ error: 'Acesso negado: credenciais incorretas.' }, { status: 401 });
    }

    await createSession(user.id);

    return NextResponse.json({ success: true, id: user.id, name: user.name });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno ao processar autenticação.' }, { status: 500 });
  }
}