import { describe, expect, it } from "vitest";
import { parseBoolean, parsePercent, normalizeAsin } from "../src/utils/parsers.js";

describe("parsers", () => {
  it("parses booleans safely", () => {
    expect(parseBoolean("TRUE")).toBe(true);
    expect(parseBoolean("no")).toBe(false);
    expect(parseBoolean("maybe")).toBeUndefined();
  });

  it("parses percent formats", () => {
    expect(parsePercent("10%")).toBe(10);
    expect(parsePercent("0.10")).toBe(10);
    expect(parsePercent("10")).toBe(10);
  });

  it("normalizes ASINs", () => {
    expect(normalizeAsin(" b0example1 ")).toBe("B0EXAMPLE1");
    expect(normalizeAsin("bad")).toBeUndefined();
  });
});
