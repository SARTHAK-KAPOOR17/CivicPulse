import { prisma } from './prisma.js';
import { redis } from './redis.js';
import { connectMongo, mongoose } from './mongo.js';
import { kafka } from './kafka.js';
import { logger } from './logger.js';

const admin = kafka.admin();
const checks = {
  postgres: () => prisma.$queryRaw`SELECT 1`,
  mongo: async () => (await connectMongo()).db.admin().ping(),
  redis: () => redis.ping(),
  kafka: async () => { await admin.connect(); await admin.listTopics(); },
};

let failed = false;
for (const [name, fn] of Object.entries(checks)) {
  try { await fn(); logger.info(`${name} ok`); }
  catch (e) { failed = true; logger.error(`${name} FAILED: ${e.message}`); }
}
await Promise.allSettled([prisma.$disconnect(), redis.quit(), mongoose.disconnect(), admin.disconnect()]);
process.exit(failed ? 1 : 0);
