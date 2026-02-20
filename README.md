# Pinguin - API RESTful Dashboard Core

Este é o núcleo (Core) de uma plataforma SaaS de alta performance desenvolvida com **Next.js 16+**, **TypeScript**, **Prisma ORM** e **Tailwindcss v4**. O projeto implementa uma arquitetura robusta de autenticação, controle de acessos e auditoria para sistemas de gestão empresarial (ERP).

## 🚀 Tecnologias Utilizadas

- **Fullstack:** Next.js 16+ (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwindcss v4 (Design Minimalista e Dark Mode nativo)
- **Banco de Dados & ORM:** PostgreSQL + Prisma ORM
- **Segurança:** Autenticação via JWT/Session e validação de API Keys
- **Icons:** Lucide React & React Icons (Ai)

## 📂 Estrutura do Projeto

O projeto segue uma organização modular voltada para escalabilidade:

```text
src/
├── app/
│   ├── api/             # Endpoints RESTful (Auth, Users, Logs, Server Status)
│   ├── (auth)/          # Fluxo de autenticação (Login)
│   └── (pages)/         # Interface do Dashboard e Gestão Administrativa
├── components/          # Componentes UI reutilizáveis com suporte a Dark Mode
├── hooks/               # Hooks customizados para gerenciamento de estado e Auth
├── lib/                 # Configurações de Singletons (Prisma, Auth)
├── services/            # Camada de lógica de negócio e Auditoria
└── proxy.ts             # Interceptador de requisições para segurança e rotas