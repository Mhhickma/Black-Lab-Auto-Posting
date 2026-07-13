import { describe, expect, it } from "vitest";
import { ManualLookupDeeplinkProvider, MockDeeplinkProvider, requireDeeplink } from "../src/providers/deeplinkProvider.js";

describe("deeplink providers", () => {
  it("looks up manual deeplinks", async () => {
    const provider = new ManualLookupDeeplinkProvider([
      { asin: "B0EXAMPLE1", affiliateUrl: "https://www.amazon.com/dp/B0EXAMPLE1", deeplinkUrl: "https://example.com/a" },
    ]);
    await expect(provider.createDeeplink("https://www.amazon.com/dp/B0EXAMPLE1")).resolves.toMatchObject({ url: "https://example.com/a" });
  });

  it("hard stops missing deeplinks", async () => {
    const result = await requireDeeplink(new MockDeeplinkProvider(), "https://www.amazon.com/dp/B0EXAMPLE1");
    expect(result.url).toBeUndefined();
  });
});
