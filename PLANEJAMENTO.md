# ProspectAI — Planejamento Técnico Completo

> Documento de planejamento a ser aprovado antes do início da implementação. Nenhum código será escrito até este plano ser validado por você.

---

## 1. Visão Geral

**ProspectAI** é um SaaS multiusuário que automatiza a etapa de *primeiro contato* na prospecção B2B: importa leads, enriquece dados públicos de cada empresa, calcula um score de oportunidade, gera com IA uma mensagem de abordagem única e consultiva, envia via WhatsApp (Evolution API) e organiza as respostas em um CRM Kanban. Toda a conversa após o primeiro contato é conduzida pelo usuário humano.

Princípios de design do sistema:
- **Human-in-the-loop**: nenhuma mensagem sai sem aprovação (ou aprovação em lote explícita).
- **Enriquecimento antes da automação**: a IA só escreve depois de ter contexto real da empresa.
- **Multiusuário desde o dia 1**: isolamento de dados via Row Level Security (RLS) do Supabase.
- **Custo zero/baixo**: preferência por serviços com free tier (Supabase, Upstash, Vercel).

---

## 2. Arquitetura do Sistema

Arquitetura em camadas (Clean Architecture simplificada para um monólito modular Next.js):

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                   │
│  Pages/App Router → Components → Hooks → Services (API)  │
└───────────────────────────┬───────────────────────────────┘
                             │ HTTPS / Server Actions
┌───────────────────────────▼───────────────────────────────┐
│                  BACKEND (Next.js API / NestJS)            │
│  Controllers/Routes → Services → Repositories → Prisma     │
│  Middlewares: auth, rate-limit, validação (Zod)             │
└───────┬───────────────┬───────────────┬────────────────────┘
        │               │               │
   ┌────▼────┐    ┌─────▼─────┐   ┌─────▼──────┐
   │ Supabase│    │  BullMQ    │   │  OpenAI    │
   │ Postgres│    │  (Upstash  │   │  API       │
   │ + Auth  │    │  Redis)    │   │            │
   └─────────┘    └─────┬──────┘   └────────────┘
                         │
              ┌──────────▼───────────┐
              │  Workers (jobs):      │
              │  - Scraping/Enrich.   │
              │  - IA (análise/msg)   │
              │  - Envio WhatsApp     │
              │  - Classificação resp.│
              └──────────┬────────────┘
                         │
                 ┌───────▼────────┐
                 │ Evolution API   │
                 │ (WhatsApp)      │
                 └─────────────────┘
```

**Por que fila (BullMQ)?** Scraping, chamadas à OpenAI e envio de WhatsApp são operações lentas/sujeitas a limite de taxa. Processá-las de forma síncrona numa rota de API trava a UI e estoura timeout da Vercel. Todo job pesado vira uma *job* na fila, processada por um worker separado (rodando em um serviço always-on, ex. Railway/Fly.io free tier, já que Vercel não suporta workers de longa duração).

---

## 3. Estrutura de Pastas

```
prospectai/
├── apps/
│   ├── web/                      # Next.js (frontend + API routes/server actions)
│   │   ├── app/
│   │   │   ├── (auth)/login, cadastro, recuperar-senha
│   │   │   ├── (dashboard)/dashboard, leads, campanhas, crm, inbox, relatorios, configuracoes, prompts
│   │   │   └── api/               # rotas usadas por webhooks (Evolution API, etc.)
│   │   ├── components/            # UI (shadcn) + componentes de domínio
│   │   ├── hooks/                 # useLeads, useCampaigns, useInbox...
│   │   ├── services/              # clients HTTP para o backend
│   │   ├── validators/            # schemas Zod compartilhados com forms
│   │   └── types/
│   └── worker/                    # processo Node separado, consome filas BullMQ
│       ├── jobs/
│       │   ├── enrichment.job.ts
│       │   ├── ai-analysis.job.ts
│       │   ├── whatsapp-send.job.ts
│       │   └── reply-classification.job.ts
│       └── index.ts
├── packages/
│   ├── database/                  # schema.prisma + client Prisma
│   ├── core/                      # regras de negócio puras (score, parsing, etc.)
│   │   ├── services/
│   │   ├── repositories/
│   │   └── use-cases/
│   ├── integrations/
│   │   ├── openai/
│   │   ├── evolution-api/
│   │   ├── scraping/               # playwright/cheerio scrapers
│   │   └── storage/                # parsing csv/xlsx (papaparse, sheetjs)
│   └── shared/                    # utils, middlewares, tipos comuns
├── docker-compose.yml              # redis local, worker local
└── README.md
```

---

## 4. Fluxograma de Funcionamento

```mermaid
flowchart TD
    A[Importar Leads CSV/Excel] --> B[Mapear colunas]
    B --> C[Salvar leads no banco - status: novo]
    C --> D[Fila: Enriquecimento]
    D --> E[Scraping: Google Maps, Site, Instagram, Facebook, LinkedIn]
    E --> F[IA: gerar resumo da empresa]
    F --> G[Calcular Score 0-100]
    G --> H[Fila: Geração de mensagem IA]
    H --> I[Mensagem gerada - status: aguardando aprovação]
    I --> J{Usuário aprova?}
    J -- Editar/Regenerar --> H
    J -- Aprovar --> K[Fila: Envio WhatsApp]
    K --> L[Evolution API envia mensagem]
    L --> M[Status: enviado/entregue/lido]
    M --> N{Lead responde?}
    N -- Sim --> O[IA classifica a resposta]
    O --> P[Atualiza card no Kanban CRM]
    P --> Q[Aparece na Caixa de Entrada]
    N -- Não --> R[Permanece em 'sem resposta']
```

---

## 5. Modelo de Banco de Dados (Prisma — visão das entidades)

Tabelas principais e relacionamentos (todas com `userId` para isolamento multiusuário via RLS):

- **User** (perfil, empresa, serviços, tom de voz, prompt customizado)
- **OpenAiConfig / EvolutionApiConfig** (chaves e configs por usuário)
- **Campaign** (nome, período, métricas agregadas)
- **Lead** (empresa, nome contato, whatsapp, cidade, estado, site, instagram, google maps url, email, observações, `campaignId`, `status`)
- **LeadEnrichment** (1:1 com Lead — dados coletados: avaliações, fotos, seo, redes sociais, resumo da IA)
- **LeadScore** (1:1 com Lead — score total + breakdown por critério + prioridade)
- **AiAnalysis** (1:1 com Lead — pontos fortes/fracos, oportunidades, argumentos, objeções)
- **Message** (N:1 com Lead — conteúdo, estilo, status: rascunho/aprovada/enviada/entregue/lida/respondida, versão)
- **Conversation** (1:1 com Lead — thread de mensagens trocadas após a 1ª abordagem)
- **ConversationMessage** (N:1 com Conversation — direção in/out, texto, timestamp)
- **PipelineStage** (kanban: Lead, Mensagem enviada, Respondeu, Interessado, Reunião, Cliente)
- **Reminder/Agenda** (N:1 com Lead — data, motivo, origem: detectado por IA ou manual)
- **PromptTemplate** (N:1 com User — nome, conteúdo, tipo: análise/mensagem/classificação)
- **AuditLog** (rastreio de ações sensíveis: importação, envio, alteração de config)

Índices: `Lead.userId`, `Lead.campaignId`, `Lead.status`, `Message.leadId`, `Message.status`. Todas as tabelas de domínio com RLS `user_id = auth.uid()`.

---

## 6. APIs Necessárias

| Endpoint (exemplo) | Função |
|---|---|
| `POST /api/leads/import` | Recebe CSV/Excel, faz parsing e mapeamento de colunas |
| `POST /api/leads/:id/enrich` | Dispara job de enriquecimento |
| `POST /api/leads/:id/generate-message` | Dispara job de geração de mensagem IA |
| `PATCH /api/messages/:id` | Editar/regenerar/aprovar mensagem |
| `POST /api/messages/:id/send` | Envia via Evolution API |
| `POST /api/webhooks/evolution` | Recebe status (entregue/lido) e respostas do WhatsApp |
| `GET /api/dashboard/metrics` | Métricas agregadas |
| `GET /api/reports/*` | Relatórios (taxa resposta, melhor horário, etc.) |
| `POST /api/campaigns` | CRUD de campanhas |
| `PATCH /api/pipeline/:leadId/stage` | Mover card no Kanban |

---

## 7. Integrações

- **Supabase**: Postgres + Auth (login/cadastro/recuperação de senha) + RLS para multiusuário.
- **OpenAI**: modelo mais recente disponível na API no momento da implementação (a ser confirmado — evitar fixar uma versão específica no código, deixar configurável); respostas estruturadas via JSON Schema / `response_format` para garantir consistência (resumo, score, mensagem, classificação).
- **Evolution API**: conexão via QR Code, webhook de status e de mensagens recebidas.
- **Upstash Redis + BullMQ**: fila de jobs (enriquecimento, IA, envio, classificação), com retry/backoff.
- **Scraping**: Playwright para páginas dinâmicas (Google Maps, Instagram público), Cheerio para HTML estático (sites institucionais), sempre respeitando robots.txt e com fallback silencioso quando o dado não existir.

---

## 8. Estratégia de Scraping

- Scraping **best-effort**: se uma fonte falhar ou não existir, o campo fica nulo e o restante do pipeline segue normalmente.
- Fila dedicada com concorrência limitada e delays entre requisições, para evitar bloqueios.
- Cache dos resultados de enriquecimento (Redis) por N dias, evitando raspar a mesma empresa repetidamente.
- Fontes: Google Maps (nome, nota, nº avaliações, fotos, categoria, horário), site institucional (Cheerio: meta tags, presença de HTTPS, links quebrados), Instagram/Facebook (dados públicos básicos: nº posts recentes, se o perfil existe).
- Sem login em nenhuma rede social — apenas dados públicos.

---

## 9. Estratégia de Análise com IA

Pipeline de prompts em duas etapas por lead:

1. **Análise** — entrada: dados enriquecidos + serviço do usuário → saída estruturada (JSON Schema): resumo, pontos fortes, pontos fracos, oportunidades, argumentos de venda, objeções prováveis.
2. **Geração de mensagem** — entrada: resultado da análise + estilo escolhido (formal, consultivo, especialista, amigável, direto, curto, longo) + tom de voz configurado pelo usuário → saída: mensagem única, natural, sem menção a IA, sem repetir estrutura entre leads (uso de temperatura moderada + variação de abertura).

Depois do envio e resposta, uma **terceira chamada de classificação** categoriza a resposta recebida (interessado, não interessado, pediu orçamento, quer reunião, número inválido, responder depois) e dispara criação de lembrete quando aplicável.

Todos os prompts ficam editáveis pelo usuário (Módulo 17), com um prompt padrão versionado como fallback.

---

## 10. Fluxo Completo do Usuário

1. Cadastro/login → configura empresa, serviços, tom de voz, chaves (OpenAI, Evolution API).
2. Cria uma campanha e importa uma planilha de leads.
3. Sistema enriquece e pontua os leads automaticamente (acompanhado por status/progress na UI).
4. Usuário revisa o dashboard e prioriza leads por score.
5. Sistema gera mensagens; usuário revisa na tela de aprovação (editar/regenerar/aprovar).
6. Mensagens aprovadas entram na fila de envio via WhatsApp.
7. Respostas chegam, são classificadas automaticamente e organizadas na Caixa de Entrada e no Kanban.
8. Usuário conduz a conversa manualmente a partir daqui, movendo o card no pipeline.
9. Relatórios e métricas de campanha ficam disponíveis a qualquer momento.

---

## 11. Cronograma de Desenvolvimento (por fases)

| Fase | Escopo | Entregável funcional |
|---|---|---|
| **0** | Setup do monorepo, Supabase, Prisma, CI básico, Docker Compose (Redis local) | Ambiente rodando localmente |
| **1** | Auth (login/cadastro/recuperação) + layout base (dark mode, sidebar, shadcn) | Login funcional, dashboard vazio |
| **2** | Importação de leads (CSV/Excel + mapeamento de colunas) + CRUD de leads | Leads importados e listados |
| **3** | Enriquecimento (scraping) + Score + fila BullMQ + worker | Leads enriquecidos com score visível |
| **4** | Módulo de IA (análise + geração de mensagens, múltiplos estilos) | Mensagens geradas e editáveis |
| **5** | Tela de aprovação em lote | Fluxo de aprovação completo |
| **6** | Integração Evolution API (QR Code, envio, status) | Envio real de WhatsApp funcionando |
| **7** | Caixa de entrada + classificação automática de respostas | Respostas organizadas e classificadas |
| **8** | CRM Kanban (pipeline arrastável) + Agenda/lembretes | Pipeline visual completo |
| **9** | Dashboard de métricas + Relatórios + Campanhas | Métricas e relatórios completos |
| **10** | Configurações, editor de prompts, multiusuário (RLS), segurança/rate limit | Sistema pronto para múltiplos usuários |
| **11** | Polimento de UX (loading, skeletons, toasts, erros), responsividade, documentação/README | Versão pronta para uso |

Cada fase só avança para a próxima após estar funcional de ponta a ponta (mesmo que com UI simples).

---

## Pontos que preciso confirmar com você antes de começar

1. **Modelo OpenAI**: qual exatamente devo usar (nome do modelo)? A API muda com frequência e não quero fixar um modelo desatualizado no código.
2. **Evolution API**: você já tem uma instância própria hospedada, ou preciso incluir a hospedagem dela no plano (ela não roda na Vercel)?
3. **Worker (BullMQ)**: como ele precisa rodar continuamente, onde você quer hospedá-lo (Railway, Fly.io, VPS própria)?
4. Confirma que posso iniciar pela **Fase 0** assim que este plano for aprovado?
