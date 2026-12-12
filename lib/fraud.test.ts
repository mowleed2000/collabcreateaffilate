import { describe, expect, it } from "vitest";
import { CLICK_SPIKE_THRESHOLD, CLICK_SPIKE_WINDOW_MS, duplicateEmails, findClickSpikes, isSelfReferral } from "./fraud";

describe("self-referral", () => {
  it("matches an affiliate email ignoring case and surrounding space", () => {
    expect(isSelfReferral("  Maya.Okonkwo@Example.com ", ["maya.okonkwo@example.com"])).toBe(true);
    expect(isSelfReferral("someone@example.com", ["maya.okonkwo@example.com"])).toBe(false);
  });
});

describe("duplicate applicants", () => {
  it("returns emails that appear more than once", () => {
    expect(duplicateEmails(["A@example.com", "b@example.com", "a@example.com"])).toEqual(["a@example.com"]);
    expect(duplicateEmails(["only@example.com"])).toEqual([]);
  });
});

describe("click spikes", () => {
  const start = Date.UTC(2026, 5, 15, 10, 0, 0);

  it("flags 25 hits from one IP hash inside an hour", () => {
    const hits = Array.from({ length: CLICK_SPIKE_THRESHOLD }, (_, index) => ({
      ipHash: "ip-a",
      affiliateId: "aff_1",
      createdAt: start + index * 60_000,
    }));
    expect(findClickSpikes(hits)).toEqual([{ ipHash: "ip-a", count: 25, affiliateIds: ["aff_1"] }]);
  });

  it("does not flag 24 hits, or 25 hits spread beyond the hour", () => {
    const under = Array.from({ length: CLICK_SPIKE_THRESHOLD - 1 }, (_, index) => ({
      ipHash: "ip-a",
      affiliateId: "aff_1",
      createdAt: start + index * 60_000,
    }));
    expect(findClickSpikes(under)).toEqual([]);

    const spread = Array.from({ length: CLICK_SPIKE_THRESHOLD }, (_, index) => ({
      ipHash: "ip-a",
      affiliateId: "aff_1",
      createdAt: start + index * (CLICK_SPIKE_WINDOW_MS / 10),
    }));
    expect(findClickSpikes(spread)).toEqual([]);
  });
});
