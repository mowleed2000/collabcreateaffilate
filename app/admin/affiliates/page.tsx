import Link from "next/link";
import { setAffiliateStatus } from "@/lib/actions/admin";
import { AFFILIATE_STATUSES, AFFILIATE_STATUS_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export default async function AffiliatesPage({ searchParams }: { searchParams: Promise<{ status?: string; error?: string }> }) {
  const params = await searchParams;
  const status = AFFILIATE_STATUSES.find((item) => item === params.status);
  const affiliates = await prisma.affiliate.findMany({
    where: status ? { status } : undefined,
    include: {
      user: true,
      _count: { select: { clicks: true, candidates: true, payouts: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Affiliates</h1>
      {params.error ? <p className="banner banner-bad" role="alert">{params.error}</p> : null}
      <div className="filters">
        <Link href="/admin/affiliates" aria-current={!status ? "page" : undefined}>All</Link>
        {AFFILIATE_STATUSES.map((item) => (
          <Link key={item} href={`/admin/affiliates?status=${item}`} aria-current={status === item ? "page" : undefined}>
            {AFFILIATE_STATUS_LABELS[item]}
          </Link>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Affiliate</th>
              <th>Platform</th>
              <th>Status</th>
              <th>Activity</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {affiliates.map((affiliate) => (
              <tr key={affiliate.id}>
                <td>
                  <strong>{affiliate.user.name}</strong>
                  <div>{affiliate.user.email}</div>
                  <div className="hint">/{affiliate.code} · joined {formatWhen(affiliate.createdAt)}</div>
                  <details>
                    <summary>Recruitment note and payout details</summary>
                    <p>{affiliate.recruitmentNote}</p>
                    <p>{affiliate.payoutDetails}</p>
                    <p>{affiliate.socialHandles}</p>
                  </details>
                </td>
                <td>{affiliate.platform}</td>
                <td>{AFFILIATE_STATUS_LABELS[affiliate.status as "PENDING"] ?? affiliate.status}</td>
                <td>{affiliate._count.clicks} clicks · {affiliate._count.candidates} applications · {affiliate._count.payouts} payouts</td>
                <td>
                  {affiliate.status !== "APPROVED" ? (
                    <form action={setAffiliateStatus}>
                      <input type="hidden" name="id" value={affiliate.id} />
                      <input type="hidden" name="status" value="APPROVED" />
                      <button className="button button-small" type="submit">Approve</button>
                    </form>
                  ) : null}
                  {affiliate.status !== "SUSPENDED" ? (
                    <form action={setAffiliateStatus}>
                      <input type="hidden" name="id" value={affiliate.id} />
                      <input type="hidden" name="status" value="SUSPENDED" />
                      <button className="button button-secondary button-small" type="submit">Suspend</button>
                    </form>
                  ) : (
                    <form action={setAffiliateStatus}>
                      <input type="hidden" name="id" value={affiliate.id} />
                      <input type="hidden" name="status" value="APPROVED" />
                      <button className="button button-small" type="submit">Reinstate</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {affiliates.length === 0 ? <p>No affiliates in this view.</p> : null}
    </div>
  );
}
