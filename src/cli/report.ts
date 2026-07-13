import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../db/client.js";
import { ensureDatabaseSchema } from "../db/init.js";
import { buildSetupStatus, buildStatusHtml } from "../services/statusReport.js";
import { logger } from "../utils/logger.js";

try {
  await ensureDatabaseSchema();
  const [latestRun, recentRuns, recentPosts] = await Promise.all([
    prisma.automationRun.findFirst({ orderBy: { startedAt: "desc" } }),
    prisma.automationRun.findMany({ orderBy: { startedAt: "desc" }, take: 10 }),
    prisma.facebookPost.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const html = buildStatusHtml({
    generatedAt: new Date(),
    latestRun,
    recentRuns,
    recentPosts,
    setup: buildSetupStatus(process.env),
  });
  const reportsDir = path.join(process.cwd(), "reports");
  await mkdir(reportsDir, { recursive: true });
  const outputPath = path.join(reportsDir, "status.html");
  await writeFile(outputPath, html, "utf8");
  logger.info({ outputPath }, "Status report generated");
} finally {
  await prisma.$disconnect();
}
