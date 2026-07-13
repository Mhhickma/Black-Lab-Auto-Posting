import { env } from "../config/env.js";
import { prisma } from "../db/client.js";
import { runSampleScan } from "../services/scanOrchestrator.js";
import { logger } from "../utils/logger.js";

try {
  const summary = await runSampleScan();
  logger.info({ dryRun: env.DRY_RUN, ...summary }, "Scan completed");
} finally {
  await prisma.$disconnect();
}
