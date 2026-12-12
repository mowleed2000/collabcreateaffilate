export type PayoutDecision =
  | { create: true; amountPence: number }
  | { create: false; reason: "not_onboarded" | "unattributed" | "already_exists" | "invalid_amount" };

/**
 * A payout is created once, when the candidate is onboarded and was attributed
 * to an approved affiliate. The amount is whatever the caller passes — the
 * setting in effect at that moment — and is not recalculated later.
 */
export function decidePayout(input: {
  nextStatus: string;
  affiliateId: string | null;
  payoutAlreadyExists: boolean;
  amountPence: number;
}): PayoutDecision {
  if (input.nextStatus !== "ONBOARDED") return { create: false, reason: "not_onboarded" };
  if (!input.affiliateId) return { create: false, reason: "unattributed" };
  if (input.payoutAlreadyExists) return { create: false, reason: "already_exists" };
  if (!Number.isInteger(input.amountPence) || input.amountPence <= 0 || input.amountPence > 1_000_000) {
    return { create: false, reason: "invalid_amount" };
  }
  return { create: true, amountPence: input.amountPence };
}
