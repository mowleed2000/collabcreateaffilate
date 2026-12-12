import { describe, expect, it } from "vitest";
import { canCandidateAdvance, statusLabel } from "./funnel";

describe("candidate funnel", () => {
  it("allows only the next onboarding step", () => {
    expect(canCandidateAdvance("APPLIED", "TRAINING_COMPLETE")).toBe(true);
    expect(canCandidateAdvance("CALL_BOOKED", "ONBOARDED")).toBe(true);
    expect(canCandidateAdvance("APPLIED", "ONBOARDED")).toBe(false);
    expect(canCandidateAdvance("ONBOARDED", "CALL_BOOKED")).toBe(false);
    expect(canCandidateAdvance("REJECTED", "ONBOARDED")).toBe(false);
  });

  it("uses plain English labels", () => {
    expect(statusLabel("TRAINING_COMPLETE")).toBe("Induction read");
    expect(statusLabel("ONBOARDED")).toBe("Onboarded");
  });
});
