import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().default("file:./dev.db"),
  DRY_RUN: z.coerce.boolean().default(true),
  LOG_LEVEL: z.string().default("info"),
});

export const env = envSchema.parse(process.env);
