# ProspectAI

Sistema de prospecção automatizada de clientes via WhatsApp com IA. Importa leads, enriquece dados públicos de cada empresa, calcula um score de oportunidade, gera uma primeira mensagem personalizada com IA e organiza as respostas em um CRM Kanban.

> **Status**: Fase 1 concluída (setup do monorepo + autenticação: login, cadastro, recuperação/atualização de senha, e shell do dashboard). Veja o [planejamento completo](./PLANEJAMENTO.md) para as próximas fases.

## Fase 1 — Autenticação

- Telas: `/login`, `/cadastro`, `/recuperar-senha`, `/atualizar-senha`, todas em `app/(auth)/`, com layout split-screen (`app/(auth)/layout.tsx`) e o elemento de assinatura visual "radar de sinal" (`components/auth/signal-radar.tsx`).
- Server Actions de auth em `app/(auth)/actions.ts` (login, cadastro, reset de senha, logout), com validação Zod em `lib/validators/auth.ts`.
- `app/auth/callback/route.ts` troca o código do link de e-mail (confirmação de cadastro ou reset de senha) por uma sessão.
- `middleware.ts` protege as rotas de `/dashboard` e redireciona usuários já logados para longe das telas de auth.
- Shell do dashboard em `app/(dashboard)/layout.tsx`, com sidebar (`components/dashboard/sidebar.tsx`) já mapeando os módulos do sistema e topbar com logout.

No Supabase, confirme em **Authentication → Providers → Email** se a confirmação de e-mail está ativada (recomendado em produção) e ajuste os *Redirect URLs* para incluir `SEU_DOMINIO/auth/callback`.

## Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, React Hook Form, Zod
- **Backend**: Next.js API Routes / Server Actions
- **Banco**: Supabase PostgreSQL + Prisma + RLS
- **Auth**: Supabase Auth
- **IA**: OpenAI API
- **WhatsApp**: Evolution API (self-hosted)
- **Fila**: BullMQ + Redis (Upstash em produção, Redis local em dev)
- **Hospedagem**: Vercel (web) + servidor próprio para Evolution API + worker

## Estrutura do monorepo

```
apps/
  web/        → Next.js (frontend + API)
  worker/     → processo que consome as filas BullMQ
packages/
  database/   → schema Prisma + client
  core/       → regras de negócio puras
  integrations/ → OpenAI, Evolution API, scraping
  shared/     → utils, criptografia, validações comuns
```

## Pré-requisitos

- Node.js ≥ 20
- pnpm ≥ 9 (`corepack enable` já habilita o pnpm)
- Conta no [Supabase](https://supabase.com) (free tier)
- Conta na [OpenAI](https://platform.openai.com) com API key
- Um servidor (VPS) para hospedar a Evolution API + o worker — não roda na Vercel
- Docker + Docker Compose no servidor onde ficarão Evolution API + worker + Redis

## 1. Instalar dependências

```bash
pnpm install
```

## 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Preencha:

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`: em Supabase → Project Settings → API.
- `DATABASE_URL` / `DIRECT_URL`: em Supabase → Project Settings → Database (use a **connection pooling** para `DATABASE_URL` e a **direct connection** para `DIRECT_URL`, necessária para migrations).
- `OPENAI_API_KEY` / `OPENAI_MODEL`: sua chave da OpenAI e o modelo configurado (`gpt-5.6-luna`).
- `EVOLUTION_API_*`: preenchidas depois que a Evolution API estiver no ar (passo 5).
- `ENCRYPTION_SECRET`: gere uma string aleatória forte (ex. `openssl rand -hex 32`) — usada para criptografar as chaves de API salvas por cada usuário.

## 3. Conectar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Copie a URL e as chaves para o `.env` (passo 2).
3. Rode as migrations do Prisma (cria as tabelas):
   ```bash
   pnpm db:migrate
   ```
4. Aplique as políticas de RLS (isolamento multiusuário) executando o SQL em
   `packages/database/prisma/migrations/00000000000000_rls_policies/migration.sql`
   no SQL Editor do Supabase (ou via `pnpm db:migrate:deploy` em produção, que já inclui essa migration).
5. Em Supabase → Authentication → URL Configuration, configure a URL do seu app (local: `http://localhost:3000`).

## 4. Rodar o Redis localmente

```bash
docker compose up redis
```

## 5. Hospedar a Evolution API (servidor próprio)

Como definido no planejamento, a Evolution API e o worker rodam juntos no mesmo servidor (VPS), fora da Vercel.

No servidor:

```bash
git clone <este-repositorio>
cd prospectai
cp .env.example .env   # preencha as mesmas variáveis, incluindo EVOLUTION_API_*
docker compose --profile production up -d
```

Isso sobe: Redis, Evolution API e o worker (BullMQ) no mesmo host. Depois de subir, conecte o WhatsApp escaneando o QR Code exibido na tela de Configurações do ProspectAI (Módulo 9 — implementado na Fase 6).

## 6. Rodar o app web localmente

```bash
pnpm dev:web
```

Acesse `http://localhost:3000`.

## 7. Rodar o worker localmente (opcional, para desenvolvimento das Fases 3+)

```bash
pnpm dev:worker
```

## Scripts úteis

| Comando | Descrição |
|---|---|
| `pnpm dev:web` | Sobe o Next.js em modo dev |
| `pnpm dev:worker` | Sobe o worker em modo dev |
| `pnpm db:generate` | Gera o Prisma Client |
| `pnpm db:migrate` | Cria/atualiza tabelas (dev) |
| `pnpm db:studio` | Abre o Prisma Studio |
| `pnpm build` | Build de todos os pacotes/apps |
| `pnpm lint` / `pnpm typecheck` | Qualidade de código |

## Próximas fases

Ver cronograma completo em [`PLANEJAMENTO.md`](./PLANEJAMENTO.md). Próxima etapa: **Fase 1 — Autenticação** (login, cadastro e recuperação de senha com Supabase Auth) + layout base do dashboard.
