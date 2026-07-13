import { describe, expect, it } from "vitest";
import { parseCreatorConnections, selectBestCampaign } from "../src/services/creatorConnections.js";

describe("creator connections", () => {
  it("parses commissions and drops expired campaigns", () => {
    const result = parseCreatorConnections(
      [
        { ASIN: "B0EXAMPLE1", "Campaign Name": "Active", Commission: "10%", "Campaign End": "2026-12-31" },
        { ASIN: "B0EXAMPLE2", "Campaign Name": "Expired", Commission: "12%", "Campaign End": "2025-01-01" },
      ],
      new Date("2026-07-13"),
    );
    expect(result.values).toHaveLength(1);
    expect(result.values[0]?.commissionPercent).toBe(10);
  });

  it("selects the highest commission", () => {
    const best = selectBestCampaign([
      { asin: "B0EXAMPLE1", campaignName: "A", commissionPercent: 8 },
      { asin: "B0EXAMPLE1", campaignName: "B", commissionPercent: 12 },
    ]);
    expect(best?.campaignName).toBe("B");
  });
});
