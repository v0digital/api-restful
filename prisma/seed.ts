// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

function generateApiKey(): string {
  return `sk_live_${randomBytes(24).toString('hex')}`;
}

async function main() {
  console.log('🌱 Iniciando seed do sistema...');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    update: {
      username: 'leonardofirme',
      bio: 'Engenheiro de Software e Arquiteto de Sistemas focado em ecossistemas ERP e plataformas SaaS de alto desempenho.',
      profession: 'Desenvolvedor Full-Stack',
      company: 'v0 Digital',
      location: 'Viamão, RS - Brasil',
      instagram: 'https://instagram.com/leonardofirme',
      github: 'https://github.com/leonardofirme',
      youtube: 'https://youtube.com/@leonardofirme',
      twitch: 'https://twitch.tv/leonardofirme',
    },
    create: {
      name: 'Leonardo Firme',
      email: 'admin@admin.com',
      password: 'admin123', // Em produção, sempre use hash (bcrypt)
      role: Role.ADMIN,
      username: 'leonardofirme',
      bio: 'Engenheiro de Software e Arquiteto de Sistemas focado em ecossistemas ERP e plataformas SaaS de alto desempenho.',
      profession: 'Desenvolvedor Full-Stack',
      company: 'v0 Digital',
      location: 'Viamão, RS - Brasil',
      instagram: 'https://instagram.com/leonardofirme',
      github: 'https://github.com/leonardofirme',
      youtube: 'https://youtube.com/@leonardofirme',
      twitch: 'https://twitch.tv/leonardofirme',
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: 'v0-digital' },
    update: {},
    create: {
      name: 'v0 Digital',
      slug: 'v0-digital',
    },
  });

  await prisma.workspaceMember.upsert({
    where: {
      userId_workspaceId: {
        userId: admin.id,
        workspaceId: workspace.id,
      },
    },
    update: { role: Role.ADMIN },
    create: {
      userId: admin.id,
      workspaceId: workspace.id,
      role: Role.ADMIN,
    },
  });

  await prisma.apiKey.upsert({
    where: { key: 'dev_key_test_123' },
    update: {},
    create: {
      key: generateApiKey(),
      name: 'Chave de Desenvolvimento',
      workspaceId: workspace.id,
    },
  });

  // CORREÇÃO: Adicionado o campo 'slug' obrigatório conforme o schema.prisma
  await prisma.project.create({
    data: {
      name: 'API RESTful Core',
      slug: 'api-restful-core',
      description: 'Desenvolvimento do núcleo da plataforma de gestão.',
      workspaceId: workspace.id,
      status: 'active',
    }
  });

  console.log('✅ Seed finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });