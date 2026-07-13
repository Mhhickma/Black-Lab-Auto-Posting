import pino from "pino";
import { env } from "../config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: ["*.token", "*.apiKey", "*.privateKey", "META_PAGE_ACCESS_TOKEN", "KEEPA_API_KEY"],
});
