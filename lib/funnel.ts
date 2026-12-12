import { CANDIDATE_STATUS_LABELS, CANDIDATE_STATUS_ORDER, CANDIDATE_STATUSES, type CandidateStatus } from "./constants";

export function isCandidateStatus(value: string): value is CandidateStatus {
  return (CANDIDATE_STATUSES as readonly string[]).includes(value);
}

export function statusLabel(status: string): string {
  if (isCandidateStatus(status)) return CANDIDATE_STATUS_LABELS[status];
  return status;
}

export function statusRank(status: string): number {
  return (CANDIDATE_STATUS_ORDER as readonly string[]).indexOf(status);
}

/** Candidates move one step at a time. Admins are not limited to this. */
export function canCandidateAdvance(from: string, to: string): boolean {
  const current = statusRank(from);
  const next = statusRank(to);
  return current >= 0 && next === current + 1;
}
