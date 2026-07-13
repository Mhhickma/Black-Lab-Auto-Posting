import { google } from "googleapis";
import type { SheetRow } from "../services/sheetConfig.js";

export interface SheetProvider {
  readTab(tabName: string): Promise<SheetRow[]>;
}

export class MockSheetProvider implements SheetProvider {
  constructor(private readonly tabs: Record<string, SheetRow[]>) {}

  async readTab(tabName: string): Promise<SheetRow[]> {
    return this.tabs[tabName] ?? [];
  }
}

export class GoogleSheetsProvider implements SheetProvider {
  constructor(
    private readonly sheetId: string,
    private readonly serviceAccountEmail: string,
    private readonly privateKey: string,
  ) {}

  async readTab(tabName: string): Promise<SheetRow[]> {
    const auth = new google.auth.JWT({
      email: this.serviceAccountEmail,
      key: this.privateKey.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: this.sheetId,
      range: tabName,
    });
    const [headers = [], ...dataRows] = response.data.values ?? [];
    return dataRows.map((cells) => Object.fromEntries(headers.map((header, index) => [String(header), cells[index] ?? ""])));
  }
}
