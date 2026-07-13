import { z } from "zod";
import { searchRuleSchema, settingsSchema, type AutomationSettings, type SearchRule } from "../domain/config.js";
import { parseBoolean, parseNumber, parsePercent } from "../utils/parsers.js";

export interface ParsedRows<T> {
  values: T[];
  errors: string[];
}

export type SheetRow = Record<string, unknown>;

const requiredRuleHeaders = [
  "Enabled",
  "Search Term",
  "Minimum Discount",
  "Maximum Price",
  "Minimum Rating",
  "Minimum Reviews",
  "Creator Connections Required",
  "Minimum Commission",
  "Repost Cooldown Days",
  "Max Posts Per Day",
  "Category Include",
  "Category Exclude",
  "Minimum Sales Rank",
  "Maximum Sales Rank",
  "Maximum Deal Age Hours",
];

export function validateHeaders(headers: string[], required = requiredRuleHeaders): string[] {
  const present = new Set(headers);
  return required.filter((header) => !present.has(header));
}

export function parseSearchRules(rows: SheetRow[]): ParsedRows<SearchRule> {
  const values: SearchRule[] = [];
  const errors: string[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const enabled = parseBoolean(row["Enabled"]);
    if (!enabled) return;

    const candidate = {
      rowNumber,
      enabled,
      searchTerm: String(row["Search Term"] ?? "").trim(),
      minimumDiscount: parsePercent(row["Minimum Discount"]),
      maximumPrice: parseNumber(row["Maximum Price"]),
      minimumRating: parseNumber(row["Minimum Rating"]),
      minimumReviews: parseNumber(row["Minimum Reviews"]),
      creatorConnectionsRequired: parseBoolean(row["Creator Connections Required"]),
      minimumCommission: parsePercent(row["Minimum Commission"]),
      repostCooldownDays: parseNumber(row["Repost Cooldown Days"]),
      maxPostsPerDay: parseNumber(row["Max Posts Per Day"]),
      categoryInclude: optionalText(row["Category Include"]),
      categoryExclude: optionalText(row["Category Exclude"]),
      minimumSalesRank: parseNumber(row["Minimum Sales Rank"]),
      maximumSalesRank: parseNumber(row["Maximum Sales Rank"]),
      maximumDealAgeHours: parseNumber(row["Maximum Deal Age Hours"]),
    };

    const parsed = searchRuleSchema.safeParse(candidate);
    if (parsed.success) values.push(parsed.data);
    else errors.push(formatZodError(rowNumber, parsed.error));
  });

  return { values, errors };
}

export function parseSettings(rows: SheetRow[]): { value?: AutomationSettings; errors: string[] } {
  const map = new Map(rows.map((row) => [String(row["Key"] ?? "").trim(), row["Value"]]));
  const candidate = {
    automationEnabled: parseBoolean(map.get("Automation Enabled")),
    amazonAssociateTag: optionalText(map.get("Amazon Associate Tag")),
    facebookPageId: optionalText(map.get("Facebook Page ID")),
    maximumPostsPerDay: parseNumber(map.get("Maximum Posts Per Day")),
    minimumMinutesBetweenPosts: parseNumber(map.get("Minimum Minutes Between Posts")),
    defaultRepostCooldownDays: parseNumber(map.get("Default Repost Cooldown Days")),
    defaultDealExpirationHours: parseNumber(map.get("Default Deal Expiration Hours")),
    aiProvider: optionalText(map.get("AI Provider")),
    aiModel: optionalText(map.get("AI Model")),
    postTone: optionalText(map.get("Post Tone")),
    creatorConnectionsRequiredByDefault: parseBoolean(map.get("Creator Connections Required By Default")),
    minimumCommissionByDefault: parsePercent(map.get("Minimum Commission By Default")),
    dryRun: parseBoolean(map.get("Dry Run")),
  };

  const parsed = settingsSchema.safeParse(candidate);
  return parsed.success ? { value: parsed.data, errors: [] } : { errors: [parsed.error.message] };
}

function optionalText(value: unknown): string | undefined {
  const text = String(value ?? "").trim();
  return text || undefined;
}

function formatZodError(rowNumber: number, error: z.ZodError): string {
  return `Row ${rowNumber}: ${error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`).join("; ")}`;
}
