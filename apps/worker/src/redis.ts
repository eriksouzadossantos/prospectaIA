import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";

// maxRetriesPerRequest: null é exigido pelo BullMQ para conexões de worker/queue
export const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
});
