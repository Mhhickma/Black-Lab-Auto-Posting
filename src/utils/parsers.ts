export function parseBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  const text = String(value ?? "").trim().toLowerCase();
  if (!text) return undefined;
  if (["true", "yes", "y", "1", "enabled"].includes(text)) return true;
  if (["false", "no", "n", "0", "disabled"].includes(text)) return false;
  return undefined;
}

export function parseNumber(value: unknown): number | undefined {
  const text = String(value ?? "").replace(/[$,%]/g, "").trim();
  if (!text) return undefined;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parsePercent(value: unknown): number | undefined {
  const raw = String(value ?? "").trim();
  const parsed = parseNumber(raw);
  if (parsed === undefined) return undefined;
  return !raw.includes("%") && parsed > 0 && parsed < 1 ? parsed * 100 : parsed;
}

export function normalizeAsin(value: unknown): string | undefined {
  const asin = String(value ?? "").trim().toUpperCase();
  return /^[A-Z0-9]{10}$/.test(asin) ? asin : undefined;
}

export function parseDate(value: unknown): Date | undefined {
  const text = String(value ?? "").trim();
  if (!text) return undefined;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
