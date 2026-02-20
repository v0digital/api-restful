// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

// Função auxiliar para gerar a chave sk_live
function generateApiKey(): string {
  return `sk_live_${randomBytes(32).toString('hex')}`;
}

async function main() {
  console.log('🌱 Iniciando seed do sistema...');

  // 1. Inicializa as configurações globais do sistema
  const settings = await prisma.systemSettings.upsert({
    where: { id: 'global_settings' },
    update: {},
    create: {
      id: 'global_settings',
      domain: 'v0digital.com.br',
      serverName: 'erp-production',
      logsEnabled: true,
    },
  });

  // 2. Cria ou atualiza o usuário Administrador com API Key
  const admin = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    update: {
      name: 'Leonardo Firme',
      role: 'ADMIN',
      // Mantemos a chave se já existir, senão geramos uma nova
    },
    create: {
      name: 'Leonardo Firme',
      email: 'admin@admin.com',
      password: 'admin123', // Lembrete: Use hash em produção
      role: 'ADMIN',
      status: true,
      apiKey: generateApiKey(), // Chave para o Admin também poder testar a API externa
    },
  });

  // 3. Popula módulos iniciais para a página /dashboard/apps
  const initialApps = [
    {
      name: 'Gestão de Usuários',
      description: 'Controle total de acessos, permissões e perfis de usuários da API.',
      slug: 'users',
      icon: 'Users',
      status: true,
    },
    {
      name: 'Logs de Auditoria',
      description: 'Rastreabilidade completa de todas as ações executadas no ecossistema.',
      slug: 'logs',
      icon: 'History',
      status: true,
    },
    {
      name: 'Configurações de API',
      description: 'Gerenciamento de endpoints, webhooks e chaves de integração.',
      slug: 'settings',
      icon: 'Settings',
      status: true,
    }
  ];

  console.log('📦 Semeando módulos iniciais...');
  for (const app of initialApps) {
    await prisma.app.upsert({
      where: { slug: app.slug },
      update: {},
      create: app,
    });
  }

  console.log('✅ Ambiente configurado com sucesso:');
  console.table([
    {
      Recurso: 'Configurações',
      Status: 'OK',
      Dominio: settings.domain
    },
    {
      Recurso: 'Usuário Admin',
      Nome: admin.name,
      API_Key: admin.apiKey ? 'Gerada' : 'Pendente'
    }
  ]);
}

main()
  .catch((e) => {
    console.error('❌ Erro crítico ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });