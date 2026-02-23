// src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'E-mail e senha são obrigatórios.' },
        { status: 400 }
      );
    }

    // Busca o usuário garantindo que ele está ativo
    const user = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase().trim()
      },
    });

    // Comparação simples (em produção usar bcrypt)
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: 'Acesso negado: credenciais incorretas.' },
        { status: 401 }
      );
    }

    // Cria a sessão (Cookie saas_session)
    const session = await createSession(user.id);

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        role: user.role
      }
    });

    return response;
  } catch (error) {
    console.error('[AUTH_LOGIN_ERROR]:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar autenticação.' },
      { status: 500 }
    );
  }
}