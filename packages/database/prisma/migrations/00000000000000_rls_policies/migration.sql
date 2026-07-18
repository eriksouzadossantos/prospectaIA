-- ProspectAI — Políticas de Row Level Security (RLS)
-- Aplicar DEPOIS da migration inicial do Prisma (prisma migrate deploy).
-- Garante que cada usuário autenticado via Supabase Auth (auth.uid())
-- só acesse as próprias linhas.

-- Tabelas com coluna user_id direta
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_self" ON "users"
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

ALTER TABLE "openai_configs" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "openai_configs_owner" ON "openai_configs"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "evolution_api_configs" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "evolution_api_configs_owner" ON "evolution_api_configs"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "campaigns" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "campaigns_owner" ON "campaigns"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "leads" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leads_owner" ON "leads"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "reminders" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reminders_owner" ON "reminders"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "prompt_templates" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prompt_templates_owner" ON "prompt_templates"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_logs_owner" ON "audit_logs"
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Tabelas filhas de Lead: isolamento via subquery na tabela leads
ALTER TABLE "lead_enrichments" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lead_enrichments_owner" ON "lead_enrichments"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

ALTER TABLE "lead_scores" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lead_scores_owner" ON "lead_scores"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

ALTER TABLE "ai_analyses" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_analyses_owner" ON "ai_analyses"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

ALTER TABLE "messages" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_owner" ON "messages"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

ALTER TABLE "conversations" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "conversations_owner" ON "conversations"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

ALTER TABLE "pipeline_cards" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pipeline_cards_owner" ON "pipeline_cards"
  USING (EXISTS (SELECT 1 FROM "leads" l WHERE l.id = lead_id AND l.user_id = auth.uid()));

-- Tabela neta: conversation_messages via conversations -> leads
ALTER TABLE "conversation_messages" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "conversation_messages_owner" ON "conversation_messages"
  USING (
    EXISTS (
      SELECT 1 FROM "conversations" c
      JOIN "leads" l ON l.id = c.lead_id
      WHERE c.id = conversation_id AND l.user_id = auth.uid()
    )
  );
