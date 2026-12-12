export const PLATFORMS = ["TikTok", "Instagram", "YouTube", "LinkedIn", "Other"] as const;

export const AVAILABILITY = ["Weekdays", "Evenings", "Weekends", "Flexible"] as const;

export const HOURS = ["Under 10", "10–20", "20–40", "40 or more"] as const;

export const STARTS = ["Immediately", "Within two weeks", "Within a month", "Just exploring"] as const;

export const AFFILIATE_STATUSES = ["PENDING", "APPROVED", "SUSPENDED"] as const;

export const PAYOUT_STATUSES = ["PENDING", "APPROVED", "REJECTED", "PAID"] as const;

export const CANDIDATE_STATUS_ORDER = [
  "APPLIED",
  "TRAINING_COMPLETE",
  "AGREEMENT_ACCEPTED",
  "PROFILE_COMPLETE",
  "CALL_BOOKED",
  "ONBOARDED",
] as const;

export const CANDIDATE_STATUSES = [...CANDIDATE_STATUS_ORDER, "REJECTED", "WITHDRAWN"] as const;

export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export const CANDIDATE_STATUS_LABELS: Record<CandidateStatus, string> = {
  APPLIED: "Applied",
  TRAINING_COMPLETE: "Induction read",
  AGREEMENT_ACCEPTED: "Agreement accepted",
  PROFILE_COMPLETE: "Profile complete",
  CALL_BOOKED: "Call booked",
  ONBOARDED: "Onboarded",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const AFFILIATE_STATUS_LABELS: Record<(typeof AFFILIATE_STATUSES)[number], string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  SUSPENDED: "Suspended",
};

export const PAYOUT_STATUS_LABELS: Record<(typeof PAYOUT_STATUSES)[number], string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PAID: "Paid",
};

export const DEFAULT_PAYOUT_PENCE = 1000;
export const DEFAULT_WINDOW_DAYS = 30;

export const SETTING_PAYOUT = "payoutAmountPence";
export const SETTING_WINDOW = "attributionWindowDays";
export const SETTING_AUTO = "autoApproveAffiliates";

export const ATTR_COOKIE = "cf_attr";
export const SESSION_COOKIE = "cf_session";
export const SESSION_DAYS = 14;

/** IAB-style unique click window used by Impact. A repeat inside this window is stored but not counted. */
export const UNIQUE_CLICK_WINDOW_MS = 30 * 60 * 1000;

/** Review flag, not an automatic rejection. Shared networks can trip it. */
export const CLICK_SPIKE_THRESHOLD = 25;
export const CLICK_SPIKE_WINDOW_MS = 60 * 60 * 1000;

export const CLOCK_SKEW_MS = 60_000;
