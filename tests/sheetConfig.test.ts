import { describe, expect, it } from "vitest";
import { parseSearchRules, parseSettings } from "../src/services/sheetConfig.js";

describe("sheet config", () => {
  it("ignores disabled rows and reports invalid enabled rows", () => {
    const result = parseSearchRules([
      { Enabled: "FALSE", "Search Term": "" },
      { Enabled: "TRUE", "Search Term": "" },
      { Enabled: "TRUE", "Search Term": "ice maker", "Minimum Discount": "30%" },
    ]);
    expect(result.values).toHaveLength(1);
    expect(result.errors[0]).toContain("Row 3");
  });

  it("parses settings", () => {
    const result = parseSettings([
      { Key: "Automation Enabled", Value: "TRUE" },
      { Key: "Maximum Posts Per Day", Value: "3" },
      { Key: "Dry Run", Value: "TRUE" },
    ]);
    expect(result.value?.automationEnabled).toBe(true);
    expect(result.value?.maximumPostsPerDay).toBe(3);
  });
});
