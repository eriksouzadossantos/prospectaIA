import "dotenv/config";
import { connection } from "./redis";

// Este arquivo registra os Workers do BullMQ que consomem as filas
// definidas em ./queues/index.ts. Os processors (lógica de negócio de
// cada job) serão adicionados incrementalmente:
//   - Fase 3: enrichment.worker.ts   (scraping + score)
//   - Fase 4: ai-analysis.worker.ts + message-generation.worker.ts
//   - Fase 6: whatsapp-send.worker.ts
//   - Fase 7: reply-classification.worker.ts

async function bootstrap() {
  await connection.ping();
  // eslint-disable-next-line no-console
  console.log("[worker] Conectado ao Redis. Aguardando registro dos processors...");
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("[worker] Falha ao iniciar:", err);
  process.exit(1);
});
