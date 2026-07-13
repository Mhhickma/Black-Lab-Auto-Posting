import { type CreatorCampaign } from "../domain/creatorConnections.js";
import { normalizeAsin, parseDate, parsePercent } from "../utils/parsers.js";
import type { ParsedRows, SheetRow } from "./sheetConfig.js";

export function parseCreatorConnections(rows: SheetRow[], now = new Date()): ParsedRows<CreatorCampaign> {
  const values: CreatorCampaign[] = [];
  const errors: string[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const asin = normalizeAsin(row["ASIN"]);
    const commissionPercent = parsePercent(row["Commission"]);
    const campaignName = String(row["Campaign Name"] ?? "").trim();
    const campaignStart = parseDate(row["Campaign Start"]);
    const campaignEnd = parseDate(row["Campaign End"]);

    if (!asin) errors.push(`Row ${rowNumber}: invalid ASIN`);
    if (!campaignName) errors.push(`Row ${rowNumber}: missing campaign name`);
    if (commissionPercent === undefined) errors.push(`Row ${rowNumber}: invalid commission`);
    if (!asin || !campaignName || commissionPercent === undefined) return;
    if (campaignEnd && campaignEnd < now) return;

    values.push({
      asin,
      campaignName,
      brand: optionalText(row["Brand"]),
      commissionPercent,
      campaignStart,
      campaignEnd,
    });
  });

  return { values, errors };
}

export function selectBestCampaign(campaigns: CreatorCampaign[]): CreatorCampaign | undefined {
  return [...campaigns].sort((a, b) => b.commissionPercent - a.commissionPercent)[0];
}

function optionalText(value: unknown): string | undefined {
  const text = String(value ?? "").trim();
  return text || undefined;
}
