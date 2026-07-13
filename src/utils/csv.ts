import { readFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import type { SheetRow } from "../services/sheetConfig.js";

export async function readCsvRows(path: string): Promise<SheetRow[]> {
  const content = await readFile(path, "utf8");
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as SheetRow[];
}
