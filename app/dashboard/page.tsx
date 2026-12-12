import { CopyLink } from "@/components/copy-link";
import { SeriesChart } from "@/components/chart";
import { AFFILIATE_STATUS_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { baseUrl } from "@/lib/env";
import { formatWhen } from "@/lib/format";
import { publicReferralName } from "@/lib/format";
import { statusLabel } from "@/lib/funnel";
import { requireAffiliate } from "@/lib/guards";
import { conversionRate, formatGbp, formatRate } from "@/lib/money";
import { buildDailySeries } from "@/lib/series";
import { getSettings } from "@/lib/settings";

export default async function DashboardPage() {
  const { affiliate, session } = await requireAffiliate();
  const settings = await getSettings();
  const payout = formatGbp(settings.payoutAmountPence);
  const link = `${baseUrl()}/r/${affiliate.code}`;
  const since = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);

  const [clicks, applications, onboarded, payouts, recent, clickDates, applicationDates] = await Promise.all([
    prisma.click.count({ where: { affiliateId: affiliate.id, duplicate: false } }),
    prisma.candidate.count({ where: { affiliateId: affiliate.id } }),
    prisma.candidate.count({ where: { affiliateId: affiliate.id, status: "ONBOARDED" } }),
    prisma.payout.groupBy({
      by: ["status"],
      where: { affiliateId: affiliate.id },
      _sum: { amountPence: true },
    }),
    prisma.candidate.findMany({
      where: { affiliateId: affiliate.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { firstName: true, lastName: true, status: true, createdAt: true },
    }),
    prisma.click.findMany({
      where: { affiliateId: affiliate.id, duplicate: false, createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    prisma.candidate.findMany({
      where: { affiliateId: affiliate.id, createdAt: { gte: since } },
      select: { createdAt: true },
    }),
  ]);

  const sum = (status: string) => payouts.find((row) => row.status === status)?._sum.amountPence ?? 0;
  const series = buildDailySeries({
    now: new Date(),
    days: 14,
    clicks: clickDates.map((row) => row.createdAt),
    applications: applicationDates.map((row) => row.createdAt),
  });

  return (
    <div className="wrap" style={{ paddingTop: 36 }}>
      <p className="eyebrow">Your affiliate account</p>
      <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)" }}>{session.name.split(" ")[0]}, you earn {payout} per onboarded referral.</h1>
      <p className="lede">Paid when someone you referred finishes onboarding as a commission-only caller. The amount is the live setting. A payout keeps whatever amount applied on the day they were marked onboarded, then waits for approval.</p>

      {affiliate.status === "PENDING" ? (
        <p className="banner banner-warn" style={{ marginTop: 18 }}>Your account is waiting for approval. The link is visible, but it will not track clicks until Collab Create Financing approves you.</p>
      ) : null}
      {affiliate.status === "SUSPENDED" ? (
        <p className="banner banner-bad" style={{ marginTop: 18 }}>Your account is suspended. The link is switched off. Existing payouts are unchanged and still follow the affiliate terms.</p>
      ) : null}

      <div className="dash-top" style={{ marginTop: 28 }}>
        <aside className="rate-card">
          <p className="eyebrow">Per onboarded referral</p>
          <p className="rate">{payout}</p>
          <p>Status: {AFFILIATE_STATUS_LABELS[affiliate.status as "PENDING" | "APPROVED" | "SUSPENDED"] ?? affiliate.status}. Attribution window: {settings.attributionWindowDays} days, last link clicked, same browser.</p>
        </aside>
        <div className="link-panel">
          <h2>Your link</h2>
          <p>Share this exact address. You can add UTM tags, for example <code>?utm_source=tiktok&utm_medium=social</code>. They are stored and do not change who is credited.</p>
          <CopyLink url={link} />
        </div>
      </div>

      <div className="metrics">
        <div className="metric"><span>Clicks</span><strong>{clicks}</strong></div>
        <div className="metric"><span>Applications</span><strong>{applications}</strong></div>
        <div className="metric"><span>Onboarded</span><strong>{onboarded}</strong></div>
        <div className="metric"><span>Click to onboarded</span><strong>{formatRate(conversionRate(onboarded, clicks))}</strong></div>
      </div>
      <p className="hint">Clicks are unique within 30 minutes for the same browser. Rates show an em dash when there is nothing to divide by. Click to application {formatRate(conversionRate(applications, clicks))}. Application to onboarded {formatRate(conversionRate(onboarded, applications))}.</p>

      <div className="two" style={{ marginTop: 28 }}>
        <div className="panel">
          <h2>Last 14 days</h2>
          <p className="hint">London dates. The totals above are all-time. The chart is only this fortnight.</p>
          <SeriesChart series={series} />
        </div>
        <div className="panel">
          <h2>Earnings</h2>
          <div className="metric"><span>Pending</span><strong>{formatGbp(sum("PENDING"))}</strong></div>
          <div className="metric" style={{ marginTop: 16 }}><span>Approved</span><strong>{formatGbp(sum("APPROVED"))}</strong></div>
          <div className="metric" style={{ marginTop: 16 }}><span>Paid</span><strong>{formatGbp(sum("PAID"))}</strong></div>
          {sum("REJECTED") > 0 ? <p style={{ marginTop: 12 }}>Rejected, and not payable: {formatGbp(sum("REJECTED"))}.</p> : null}
        </div>
      </div>

      <section className="section">
        <h2>Recent referrals</h2>
        <p className="hint">First name and last initial only. You do not see email, phone, or the rest of the surname.</p>
        {recent.length === 0 ? <p>No applications yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Referral</th><th>Stage</th><th>Applied</th></tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={`${row.createdAt.toISOString()}-${row.firstName}`}>
                    <td>{publicReferralName(row.firstName, row.lastName)}</td>
                    <td>{statusLabel(row.status)}</td>
                    <td>{formatWhen(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section">
        <h2>Sharing the link</h2>
        <ol className="prose">
          <li>Use the address above. If you shorten it, check that /r/{affiliate.code} still opens.</li>
          <li>Say the role is commission-only and remote. Do not promise what a caller will earn. This page does not quote caller earnings because none are guaranteed.</li>
          <li>The person must open your link and apply in the same browser within {settings.attributionWindowDays} days. Another device will not carry the credit.</li>
          <li>You are paid after onboarding, and only once Collab Create Financing approves the payout. A click is not a payout.</li>
        </ol>
      </section>
    </div>
  );
}
