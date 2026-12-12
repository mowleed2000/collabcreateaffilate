import { prisma } from "./db";
import { duplicateEmails, findClickSpikes, isSelfReferral, normaliseEmail } from "./fraud";

export async function loadFraudReport() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [clicks, candidates, affiliateUsers, affiliates] = await Promise.all([
    prisma.click.findMany({
      where: { createdAt: { gte: since } },
      select: { ipHash: true, createdAt: true, affiliateId: true },
    }),
    prisma.candidate.findMany({
      include: { affiliate: { include: { user: { select: { name: true, email: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({ where: { role: "AFFILIATE" }, select: { email: true } }),
    prisma.affiliate.findMany({ select: { id: true, user: { select: { name: true } } } }),
  ]);

  const names = new Map(affiliates.map((affiliate) => [affiliate.id, affiliate.user.name]));
  const spikes = findClickSpikes(
    clicks.map((click) => ({
      ipHash: click.ipHash,
      createdAt: click.createdAt.getTime(),
      affiliateId: click.affiliateId,
    })),
  ).map((spike) => ({
    ...spike,
    affiliates: spike.affiliateIds.map((id) => names.get(id) ?? "Unknown affiliate"),
  }));

  const affiliateEmails = affiliateUsers.map((user) => user.email);
  const duplicated = new Set(duplicateEmails(candidates.map((candidate) => candidate.email)));
  const self = candidates.filter((candidate) => isSelfReferral(candidate.email, affiliateEmails));
  const duplicates = candidates.filter((candidate) => duplicated.has(normaliseEmail(candidate.email)));

  return {
    spikes,
    self,
    duplicates,
    selfIds: new Set(self.map((candidate) => candidate.id)),
    duplicateIds: new Set(duplicates.map((candidate) => candidate.id)),
  };
}
