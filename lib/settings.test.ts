import { describe, expect, it } from "vitest";
import { DEFAULT_PAYOUT_PENCE, DEFAULT_WINDOW_DAYS } from "./constants";
import { parseSettings } from "./settings";

describe("settings", () => {
  it("uses the researched defaults when nothing is stored", () => {
    expect(parseSettings({})).toEqual({
      payoutAmountPence: DEFAULT_PAYOUT_PENCE,
      attributionWindowDays: DEFAULT_WINDOW_DAYS,
      autoApproveAffiliates: false,
    });
  });

  it("reads stored values and ignores an invalid payout or window", () => {
    expect(
      parseSettings({
        payoutAmountPence: "500",
        attributionWindowDays: "14",
        autoApproveAffiliates: "true",
      }),
    ).toEqual({ payoutAmountPence: 500, attributionWindowDays: 14, autoApproveAffiliates: true });

    expect(parseSettings({ payoutAmountPence: "0", attributionWindowDays: "400" })).toMatchObject({
      payoutAmountPence: DEFAULT_PAYOUT_PENCE,
      attributionWindowDays: DEFAULT_WINDOW_DAYS,
      autoApproveAffiliates: false,
    });
  });
});
