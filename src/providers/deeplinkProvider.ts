import { normalizeAsin } from "../utils/parsers.js";

export interface DeeplinkResult {
  url?: string;
  provider: string;
}

export interface DeeplinkProvider {
  createDeeplink(affiliateUrl: string): Promise<DeeplinkResult>;
  validateDeeplink(url: string): Promise<boolean>;
}

export class MockDeeplinkProvider implements DeeplinkProvider {
  constructor(private readonly url?: string) {}

  async createDeeplink(): Promise<DeeplinkResult> {
    return { url: this.url, provider: "mock" };
  }

  async validateDeeplink(url: string): Promise<boolean> {
    return isValidUrl(url);
  }
}

export class ManualLookupDeeplinkProvider implements DeeplinkProvider {
  constructor(private readonly rows: Array<{ asin: string; affiliateUrl: string; deeplinkUrl: string }>) {}

  async createDeeplink(affiliateUrl: string): Promise<DeeplinkResult> {
    const asin = affiliateUrl.match(/\/dp\/([A-Z0-9]{10})/i)?.[1];
    const normalized = normalizeAsin(asin);
    const row = this.rows.find((item) => item.asin === normalized || item.affiliateUrl === affiliateUrl);
    return { url: row?.deeplinkUrl, provider: "manual" };
  }

  async validateDeeplink(url: string): Promise<boolean> {
    return isValidUrl(url);
  }
}

export class JoyLinkApiProvider implements DeeplinkProvider {
  async createDeeplink(): Promise<DeeplinkResult> {
    throw new Error("JoyLink API provider requires official API documentation before use");
  }

  async validateDeeplink(url: string): Promise<boolean> {
    return isValidUrl(url);
  }
}

export async function requireDeeplink(provider: DeeplinkProvider, affiliateUrl: string): Promise<DeeplinkResult> {
  const result = await provider.createDeeplink(affiliateUrl);
  if (!result.url || !(await provider.validateDeeplink(result.url))) return { provider: result.provider };
  return result;
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}
