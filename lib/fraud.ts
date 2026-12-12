import { CLICK_SPIKE_THRESHOLD, CLICK_SPIKE_WINDOW_MS } from "./constants";

export { CLICK_SPIKE_THRESHOLD, CLICK_SPIKE_WINDOW_MS };

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSelfReferral(candidateEmail: string, affiliateEmails: string[]): boolean {
  const candidate = normaliseEmail(candidateEmail);
  if (!candidate) return false;
  return affiliateEmails.some((email) => normaliseEmail(email) === candidate);
}

export function duplicateEmails(emails: string[]): string[] {
  const counts = new Map<string, number>();
  for (const email of emails) {
    const normalised = normaliseEmail(email);
    if (!normalised) continue;
    counts.set(normalised, (counts.get(normalised) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([email]) => email);
}

export type ClickHit = { ipHash: string; createdAt: number; affiliateId: string };

export type ClickSpike = { ipHash: string; count: number; affiliateIds: string[] };

/**
 * Sliding window over hits that share an IP hash. Inclusive threshold.
 * Returns the first window that trips, per hash.
 */
export function findClickSpikes(
  hits: ClickHit[],
  threshold = CLICK_SPIKE_THRESHOLD,
  windowMs = CLICK_SPIKE_WINDOW_MS,
): ClickSpike[] {
  const grouped = new Map<string, ClickHit[]>();
  for (const hit of hits) {
    const list = grouped.get(hit.ipHash) ?? [];
    list.push(hit);
    grouped.set(hit.ipHash, list);
  }

  const spikes: ClickSpike[] = [];
  for (const [ipHash, events] of grouped) {
    events.sort((a, b) => a.createdAt - b.createdAt);
    let start = 0;
    for (let end = 0; end < events.length; end += 1) {
      while (events[end].createdAt - events[start].createdAt > windowMs) start += 1;
      const count = end - start + 1;
      if (count >= threshold) {
        const window = events.slice(start, end + 1);
        spikes.push({
          ipHash,
          count,
          affiliateIds: [...new Set(window.map((event) => event.affiliateId))],
        });
        break;
      }
    }
  }
  return spikes;
}
