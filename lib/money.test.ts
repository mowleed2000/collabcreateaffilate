import { describe, expect, it } from "vitest";
import { conversionRate, formatGbp, formatRate, poundsToPence } from "./money";
import { publicReferralName } from "./format";
import { csvCell } from "./csv";
import { safeNext } from "./redirects";

describe("money", () => {
  it("parses pounds without binary drift and rejects junk", () => {
    expect(poundsToPence("10")).toBe(1000);
    expect(poundsToPence("10.50")).toBe(1050);
    expect(poundsToPence("10.5")).toBe(1050);
    expect(poundsToPence("0")).toBeNull();
    expect(poundsToPence("10.555")).toBeNull();
    expect(poundsToPence("£10")).toBeNull();
  });

  it("formats whole pounds without pence and keeps pence when needed", () => {
    expect(formatGbp(1000)).toBe("£10");
    expect(formatGbp(1050)).toBe("£10.50");
    expect(formatGbp(500)).toBe("£5");
  });

  it("shows a rate only when there is a denominator", () => {
    expect(conversionRate(0, 10)).toBe(0);
    expect(conversionRate(1, 0)).toBeNull();
    expect(formatRate(null)).toBe("—");
    expect(formatRate(0)).toBe("0%");
    expect(formatRate(1 / 3)).toBe("33.3%");
  });
});

describe("referral names", () => {
  it("keeps the first name and a single last initial", () => {
    expect(publicReferralName("Mary Jane", "Watson")).toBe("Mary Jane W.");
    expect(publicReferralName("Alex", "")).toBe("Alex");
    expect(publicReferralName("Tom", "becker")).toBe("Tom B.");
  });
});

describe("csv and redirects", () => {
  it("neutralises formula cells and quotes commas", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell('Ada, "admin"')).toBe('"Ada, ""admin"""');
  });

  it("allows in-app paths and blocks open redirects", () => {
    expect(safeNext("/dashboard")).toBe("/dashboard");
    expect(safeNext("//evil.example")).toBeNull();
    expect(safeNext("https://evil.example")).toBeNull();
    expect(safeNext("/\\evil")).toBeNull();
  });
});
