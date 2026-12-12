import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatGbp } from "@/lib/money";
import { loadFraudReport } from "@/lib/reports";
import { getSettings } from "@/lib/settings";

export default async function AdminHome() {
  const [affiliates, candidates, payouts, settings, fraud] = await Promise.all([
    prisma.affiliate.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.candidate.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.payout.groupBy({ by: ["status"], _count: { _all: true }, _sum: { amountPence: true } }),
    getSettings(),
    loadFraudReport(),
  ]);
  const count = (rows: { status: string; _count: { _all: number } }[], status: string) =>
    rows.find((row) => row.status === status)?._count._all ?? 0;
  const money = (status: string) => payouts.find((row) => row.status === status)?._sum.amountPence ?? 0;

  return (
    <div>
      <p className="eyebrow">Admin</p>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Programme</h1>
      <p className="lede">Payout in effect now: {formatGbp(settings.payoutAmountPence)}. Attribution window: {settings.attributionWindowDays} days. Auto-approve: {settings.autoApproveAffiliates ? "on" : "off"}.</p>
      <div className="metrics">
        <div className="metric"><span>Affiliates pending</span><strong>{count(affiliates, "PENDING")}</strong></div>
        <div className="metric"><span>Approved</span><strong>{count(affiliates, "APPROVED")}</strong></div>
        <div className="metric"><span>Onboarded candidates</span><strong>{count(candidates, "ONBOARDED")}</strong></div>
        <div className="metric"><span>Payouts pending</span><strong>{formatGbp(money("PENDING"))}</strong></div>
      </div>
      <p>Open fraud flags: {fraud.spikes.length + fraud.self.length + fraud.duplicates.length}. <Link href="/admin/fraud">Review flags</Link></p>
      <p style={{ marginTop: 8 }}><Link href="/admin/payouts">Review payouts</Link> · <Link href="/admin/settings">Change the payout amount</Link></p>
    </div>
  );
}
