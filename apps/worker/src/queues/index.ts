import { Queue } from "bullmq";
import { connection } from "../redis";

// Nomes das filas — usados tanto pelo worker quanto pela API (apps/web)
// ao enfileirar jobs (ex: em app/api/leads/[id]/enrich/route.ts).
export const QUEUE_NAMES = {
  ENRICHMENT: "lead-enrichment",
  AI_ANALYSIS: "ai-analysis",
  MESSAGE_GENERATION: "message-generation",
  WHATSAPP_SEND: "whatsapp-send",
  REPLY_CLASSIFICATION: "reply-classification",
} as const;

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 5000 },
  removeOnComplete: { age: 60 * 60 * 24 }, // 24h
  removeOnFail: { age: 60 * 60 * 24 * 7 }, // 7 dias, para investigação
};

export const enrichmentQueue = new Queue(QUEUE_NAMES.ENRICHMENT, {
  connection,
  defaultJobOptions,
});

export const aiAnalysisQueue = new Queue(QUEUE_NAMES.AI_ANALYSIS, {
  connection,
  defaultJobOptions,
});

export const messageGenerationQueue = new Queue(QUEUE_NAMES.MESSAGE_GENERATION, {
  connection,
  defaultJobOptions,
});

export const whatsappSendQueue = new Queue(QUEUE_NAMES.WHATSAPP_SEND, {
  connection,
  // envio precisa de rate limit para não levar bloqueio do WhatsApp
  defaultJobOptions,
});

export const replyClassificationQueue = new Queue(QUEUE_NAMES.REPLY_CLASSIFICATION, {
  connection,
  defaultJobOptions,
});
