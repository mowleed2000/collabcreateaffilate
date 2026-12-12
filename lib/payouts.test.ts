import { describe, expect, it } from "vitest";
import { decidePayout } from "./payouts";

const base = { affiliateId: "aff_1", payoutAlreadyExists: false, amountPence: 1000 };

describe("payout creation", () => {
  it("creates one pending payout at the amount in effect when onboarding completes", () => {
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED" })).toEqual({ create: true, amountPence: 1000 });
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED", amountPence: 500 })).toEqual({
      create: true,
      amountPence: 500,
    });
  });

  it("does not pay for earlier stages, direct applicants, a second time, or a zero amount", () => {
    expect(decidePayout({ ...base, nextStatus: "APPLIED" }).create).toBe(false);
    expect(decidePayout({ ...base, nextStatus: "CALL_BOOKED" }).create).toBe(false);
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED", affiliateId: null })).toEqual({
      create: false,
      reason: "unattributed",
    });
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED", payoutAlreadyExists: true })).toEqual({
      create: false,
      reason: "already_exists",
    });
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED", amountPence: 0 }).create).toBe(false);
    expect(decidePayout({ ...base, nextStatus: "ONBOARDED", amountPence: 10.5 }).create).toBe(false);
  });
});
