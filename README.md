```markdown
# Pinguin - API RESTful Dashboard Core (v1.1.0)

O **Pinguin Core** é o núcleo operacional de uma plataforma ERP/SaaS de alta performance. Desenvolvido sob a stack **Next.js 16+**, **TypeScript**, **Prisma ORM** e **Tailwindcss v4**, o projeto utiliza uma arquitetura de Gateway Nativo (`proxy.ts`) para controle de segurança de borda e roteamento dinâmico.

---

## 🚀 Tecnologias e Padrões

- **Engine:** Next.js 16+ (Turbopack).
- **Gateway:** Proxy interceptador para HSTS, CSP e roteamento (interno vs. externo).
- **UI/UX:** Tailwindcss v4 (Design minimalista, `dark:` mode embutido, sem uso de colchetes arbitrários `[]`).
- **Persistência:** MySQL + Prisma ORM (com rigorosa integridade referencial).

---

## 📂 Estrutura do Projeto e Explicação Detalhada

Abaixo está o mapeamento exato da arquitetura do projeto e a responsabilidade de cada diretório e arquivo na aplicação:

```text
├── package.json                                  # Manifesto do projeto: lista de dependências e scripts (ex: dev, build).
├── package-lock.json                             # Trava de versão das dependências para garantir builds idênticos em qualquer máquina.
├── postcss.config.mjs                            # Configuração do processador CSS, requisito obrigatório para o Tailwindcss v4.
├── prisma/                                       # Camada de Banco de Dados e ORM.
│   ├── migrations/                               # Histórico imutável de alterações do banco de dados (DDL).
│   │   ├── 20260219124630_init/                  # Migração base estrutural.
│   │   ├── 20260219125818_add_password_field/    # Inserção de autenticação.
│   │   ├── 20260219133442_add_role_to_users/     # Inserção de níveis de acesso (RBAC).
│   │   ├── 20260220110120_add_project_management_structure/ # Criação do módulo de Workspaces e Tasks.
│   │   └── migration_lock.toml                   # Trava de integridade das migrações do Prisma.
│   ├── schema.prisma                             # Fonte da verdade do banco: define models (User, Task, Project) e suas relações (Foreign Keys).
│   └── seed.ts                                   # Script para popular o banco de dados inicial (ex: criação do usuário Admin padrão).
├── public/                                       # Assets estáticos acessíveis publicamente pelo navegador.
│   ├── file.svg, globe.svg, next.svg, vercel.svg, window.svg # Ícones e logotipos do sistema base.
├── README.md                                     # Documentação central do projeto (este arquivo).
├── src/                                          # Código-fonte principal da aplicação.
│   ├── app/                                      # Coração do Next.js (App Router): contém rotas de API e interfaces Visuais.
│   │   ├── api/                                  # Endpoints RESTful processados no servidor (Backend Local).
│   │   │   ├── apps/route.ts                     # Integrações com aplicativos de terceiros.
│   │   │   ├── audit/route.tsx                   # Endpoint para gravação e leitura de logs de auditoria.
│   │   │   ├── auth/                             # Endpoints de Autenticação.
│   │   │   │   ├── api-key/route.ts              # Emissão e validação de chaves de API.
│   │   │   │   ├── login/route.ts                # Processamento de credenciais e geração de sessão/JWT.
│   │   │   │   ├── logout/route.ts               # Destruição segura de sessão.
│   │   │   │   └── me/route.ts                   # Retorna os dados do usuário atualmente logado.
│   │   │   ├── billing/route.ts                  # Gestão de pagamentos e assinaturas do SaaS.
│   │   │   ├── dashboard/                        # Endpoints de leitura de métricas para os gráficos.
│   │   │   │   ├── heatmap/route.ts              # Dados de atividade por frequência.
│   │   │   │   └── stats/route.ts                # Estatísticas gerais do ERP.
│   │   │   ├── keys/route.ts, [id]/route.ts      # CRUD de credenciais de acesso seguro.
│   │   │   ├── logs/route.ts                     # Leitura de logs técnicos de erro.
│   │   │   ├── members/route.ts                  # Gestão de membros dentro de um Workspace.
│   │   │   ├── profile/route.ts, upload/route.ts # Atualização de dados pessoais e upload de avatar.
│   │   │   ├── projects/route.ts, [id]/..., new/ # CRUD do módulo de Projetos estratégicos.
│   │   │   ├── search/route.ts                   # Endpoint de busca global unificada.
│   │   │   ├── security/sessions/route.ts, [id]/ # Listagem e revogação de dispositivos logados.
│   │   │   ├── server/logs, purge, status        # Endpoints de manutenção de infraestrutura e saúde da máquina.
│   │   │   ├── settings/route.ts, api-key/       # Configurações globais do ambiente do usuário.
│   │   │   ├── tasks/route.ts                    # Persistência e gestão do Workflow (Módulo de Tarefas).
│   │   │   ├── users/route.ts, [id]/route.ts     # CRUD de contas de usuários (Acesso Administrativo).
│   │   │   ├── v1/projects, tasks                # Rotas versionadas para consumo de sistemas externos (Integração).
│   │   │   └── webhooks/route.ts, [id]/          # Disparo e configuração de eventos automatizados (Webhooks).
│   │   ├── (auth)/                               # Interfaces visuais isoladas do Dashboard.
│   │   │   └── login/page.tsx                    # Tela de autenticação de usuários.
│   │   ├── favicon.ico                           # Ícone da aba do navegador.
│   │   ├── globals.css                           # CSS global que inicializa o Tailwindcss v4.
│   │   ├── layout.tsx                            # Root Layout HTML: engloba todas as páginas do sistema.
│   │   ├── (pages)/                              # Interfaces visuais do ERP (Dashboard logado).
│   │   │   └── dashboard/
│   │   │       ├── api/page.tsx                  # Interface de documentação e chaves de API.
│   │   │       ├── apps/page.tsx                 # Loja/Marketplace de integrações.
│   │   │       ├── audit/page.tsx                # Tela visual de trilha de auditoria.
│   │   │       ├── billing/page.tsx              # Tela de faturas e planos.
│   │   │       ├── docs/page.tsx                 # Documentação interna para a equipe.
│   │   │       ├── layout.tsx                    # Layout do Dashboard (injeta Header e Sidebar em todas as telas filhas).
│   │   │       ├── logs/page.tsx                 # Interface de leitura de logs do servidor.
│   │   │       ├── members/page.tsx              # Tela de gestão de equipe e permissões de acesso.
│   │   │       ├── page.tsx                      # Tela principal (Home) do Dashboard.
│   │   │       ├── profile/page.tsx              # Edição de perfil do usuário.
│   │   │       ├── projects/                     # Interface do Módulo de Projetos e Workflow.
│   │   │       │   ├── [id]/page.tsx             # Visão detalhada de um projeto ativo (Onde as Tasks são gerenciadas).
│   │   │       │   ├── new/page.tsx              # Formulário de criação de projeto.
│   │   │       │   └── page.tsx                  # Lista com todos os projetos.
│   │   │       ├── security/sessions/page.tsx    # Tela de controle de sessões ativas (logout remoto).
│   │   │       ├── settings/                     # Configurações avançadas do Workspace.
│   │   │       │   ├── keys/page.tsx, components/create-key-modal.tsx # Gestão visual e criação de API Keys.
│   │   │       │   └── page.tsx                  # Visão geral de configurações.
│   │   │       ├── users/                        # Painel de gestão administrativa de contas.
│   │   │       │   ├── [id]/page.tsx             # Edição de um usuário específico.
│   │   │       │   ├── new/page.tsx              # Cadastro de novo usuário.
│   │   │       │   └── page.tsx                  # Listagem de usuários do sistema.
│   │   │       └── webhooks/                     # Interface de configuração de automações.
│   │   │           ├── analytics/page.tsx        # Métricas de webhooks disparados.
│   │   │           ├── components/create-webhook-modal.tsx, test-modal.tsx # Modais operacionais.
│   │   │           └── page.tsx                  # Listagem de webhooks configurados.
│   │   └── page.tsx                              # Página raiz (Landing page ou redirecionamento para o login).
│   ├── components/                               # Elementos visuais reutilizáveis em toda a aplicação.
│   │   ├── dashboard/                            # Componentes exclusivos da tela principal.
│   │   │   ├── ContributionGraph.tsx             # Gráfico de commits/atividades.
│   │   │   ├── InfraStatus.tsx                   # Card de status do servidor.
│   │   │   ├── notifications-popover.tsx         # Menu suspenso de alertas em tempo real.
│   │   │   └── RecentActivity.tsx                # Lista de últimas ações do usuário.
│   │   ├── DashboardContentWrapper.tsx           # Container base para alinhamento de conteúdo.
│   │   ├── Header.tsx                            # Barra superior de navegação.
│   │   ├── Info.tsx                              # Componente genérico para blocos informativos.
│   │   ├── Sidebar.tsx                           # Menu lateral principal do ERP.
│   │   ├── ThemeProvider.tsx                     # Provedor React Context para o modo Light/Dark.
│   │   ├── Toggle-mode.tsx                       # Botão iterativo para alternar o tema do sistema.
│   │   └── ui/                                   # Componentes de interface base (Design System).
│   │       ├── command-palette.tsx               # Barra de busca rápida global (Cmd+K).
│   │       └── index.tsx                         # Ponto de exportação dos componentes UI.
│   ├── hooks/                                    # Funções React customizadas para lógica de estado.
│   │   └── useAuth.ts                            # Hook que gerencia e valida o estado de autenticação no Frontend.
│   ├── lib/                                      # Conexões instanciadas (Singletons) e utilitários globais.
│   │   ├── audit.ts                              # Core de disparo de logs de auditoria no banco.
│   │   ├── auth.ts                               # Lógica central e helpers de decodificação de autenticação.
│   │   ├── prisma.ts                             # Instância única do PrismaClient para evitar estouro de pool de conexões.
│   │   └── utils.ts                              # Funções auxiliares (ex: fusão de classNames do Tailwind).
│   ├── proxy.ts                                  # O Cérebro do Roteamento: intercepta chamadas, aplica segurança e define rotas locais vs. Laravel.
│   └── services/                                 # Camada de Regras de Negócio: separa a lógica das rotas de API.
│       ├── audit.service.ts
│       ├── auth.service.ts
│       ├── project.service.ts
│       ├── task.service.ts
│       └── webhook.service.ts
└── tsconfig.json                                 # Configurações estritas do compilador TypeScript.

```

---

## ⚙️ Fluxo de Execução e Instalação

Para que o ERP funcione plenamente, garantindo o processamento do `proxy.ts` e a integridade do `Prisma`, execute os comandos abaixo de forma sequencial.

### 1. Preparação

Instale todas as dependências mapeadas no manifesto `package.json`.

```bash
npm install

```

### 2. Variáveis de Ambiente

O sistema exige a declaração da conexão do banco de dados e do direcionamento do Proxy. Crie um `.env` na raiz:

```env
# Banco de Dados de Persistência (Obrigatório)
DATABASE_URL="mysql://root:senha@localhost:3306/pinguin_db"

# Endereço do Core Service Laravel (Usado pelo proxy.ts para rotas não locais)
NEXT_PUBLIC_BACKEND_URL="http://localhost:8000"

```

### 3. Sincronização de Banco (Obrigatório)

O módulo de `tasks` e `projects` exige integridade de chave estrangeira com `users`. Aplique o schema:

```bash
npx prisma migrate dev
npx prisma generate

```

### 4. Partida no Ambiente

Inicie o servidor localmente sob o motor de alta performance Turbopack.

```bash
npm run dev

```

O sistema estará rodando na porta `3000`. Todo o tráfego da API passará pelo monitoramento do `src/proxy.ts`.

---

*Desenvolvido por [Leonardo Firme](https://github.com/LeonardoFirme).*