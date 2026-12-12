import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { canCandidateAdvance, isCandidateStatus } from "./funnel";
import { decidePayout } from "./payouts";
import { getSettings } from "./settings";

export class FunnelError extends Error {}

function isUnique(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function setCandidateStatus(candidateId: string, nextStatus: string, actor: "admin" | "candidate") {
  if (!isCandidateStatus(nextStatus)) throw new FunnelError("Unknown stage.");

  return prisma.$transaction(async (tx) => {
    const candidate = await tx.candidate.findUnique({
      where: { id: candidateId },
      include: { payout: true },
    });
    if (!candidate) throw new FunnelError("Application not found.");
    if (actor === "candidate" && !canCandidateAdvance(candidate.status, nextStatus)) {
      throw new FunnelError("That step cannot be completed yet.");
    }

    const settings = await getSettings(tx);
    const decision = decidePayout({
      nextStatus,
      affiliateId: candidate.affiliateId,
      payoutAlreadyExists: Boolean(candidate.payout),
      amountPence: settings.payoutAmountPence,
    });
    const now = new Date();

    await tx.candidate.update({
      where: { id: candidateId },
      data: {
        status: nextStatus,
        trainingAt: nextStatus === "TRAINING_COMPLETE" && !candidate.trainingAt ? now : candidate.trainingAt,
        agreementAt: nextStatus === "AGREEMENT_ACCEPTED" && !candidate.agreementAt ? now : candidate.agreementAt,
        callBookedAt: nextStatus === "CALL_BOOKED" && !candidate.callBookedAt ? now : candidate.callBookedAt,
        onboardedAt: nextStatus === "ONBOARDED" ? (candidate.onboardedAt ?? now) : candidate.onboardedAt,
      },
    });

    if (decision.create && candidate.affiliateId) {
      try {
        await tx.payout.create({
          data: {
            affiliateId: candidate.affiliateId,
            candidateId: candidate.id,
            amountPence: decision.amountPence,
            status: "PENDING",
          },
        });
      } catch (error) {
        if (!isUnique(error)) throw error;
      }
    }

    return decision;
  });
}
