import Link from "next/link";
import { bulkApprove, reviewPayout } from "@/lib/actions/admin";
import { PAYOUT_STATUSES, PAYOUT_STATUS_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { formatGbp } from "@/lib/money";
import { loadFraudReport } from "@/lib/reports";

function PayoutAction({
  id,
  intent,
  label,
  notes,
  noteLabel,
  secondary,
}: {
  id: string;
  intent: string;
  label: string;
  notes: string;
  noteLabel: string;
  secondary?: boolean;
}) {
  return (
    <form action={reviewPayout}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="intent" value={intent} />
      <label className="sr-only" htmlFor={`${intent}-${id}`}>{noteLabel}</label>
      <input id={`${intent}-${id}`} name="notes" type="text" defaultValue={notes} placeholder={intent === "reject" ? "Reason" : "Note"} />
      <button className={`button button-small${secondary ? " button-secondary" : ""}`} type="submit">{label}</button>
    </form>
  );
}

export default async function PayoutsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string; approved?: string }>;
}) {
  const params = await searchParams;
  const status = PAYOUT_STATUSES.find((item) => item === params.status);
  const [payouts, fraud] = await Promise.all([
    prisma.payout.findMany({
      where: status ? { status } : undefined,
      include: { affiliate: { include: { user: true } }, candidate: true },
      orderBy: { createdAt: "desc" },
    }),
    loadFraudReport(),
  ]);
  const pending = payouts.some((payout) => payout.status === "PENDING");

  return (
    <div>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Payouts</h1>
      <p className="lede">
        Approve, reject, or mark paid. Reject needs a note. Paid is only available after approval, so a payout is checked twice. Bulk approve covers the pending rows you tick. Amounts stay as they were when the referral was onboarded.
      </p>
      {params.error ? <p className="banner banner-bad" role="alert">{params.error}</p> : null}
      {params.approved ? <p className="banner" role="status">{params.approved} payout{params.approved === "1" ? "" : "s"} approved.</p> : null}
      <div className="filters">
        <Link href="/admin/payouts" aria-current={!status ? "page" : undefined}>All</Link>
        {PAYOUT_STATUSES.map((item) => (
          <Link key={item} href={`/admin/payouts?status=${item}`} aria-current={status === item ? "page" : undefined}>
            {PAYOUT_STATUS_LABELS[item]}
          </Link>
        ))}
        <Link href={status ? `/admin/payouts/export?status=${status}` : "/admin/payouts/export"}>Export CSV</Link>
      </div>
      <form id="bulk" action={bulkApprove} />
      {pending ? <button className="button" type="submit" form="bulk">Approve selected</button> : null}
      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Select</th>
              <th>Affiliate</th>
              <th>Candidate</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Review</th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((payout) => {
              const self = fraud.selfIds.has(payout.candidateId);
              const duplicate = fraud.duplicateIds.has(payout.candidateId);
              return (
                <tr key={payout.id}>
                  <td>
                    {payout.status === "PENDING" ? (
                      <input type="checkbox" name="ids" value={payout.id} form="bulk" aria-label={`Select payout for ${payout.candidate.firstName} ${payout.candidate.lastName}`} />
                    ) : null}
                  </td>
                  <td>
                    {payout.affiliate.user.name}
                    <div className="hint">{payout.affiliate.user.email}</div>
                  </td>
                  <td>
                    {payout.candidate.firstName} {payout.candidate.lastName}
                    <div className="hint">{payout.candidate.email}</div>
                    {self ? <span className="flag">Self-referral</span> : null}
                    {duplicate ? <span className="flag">Duplicate</span> : null}
                    <div className="hint">Raised {formatWhen(payout.createdAt)}</div>
                  </td>
                  <td>{formatGbp(payout.amountPence)}</td>
                  <td>
                    {PAYOUT_STATUS_LABELS[payout.status as "PENDING"]}
                    {payout.paidAt ? <div className="hint">Paid {formatWhen(payout.paidAt)}</div> : null}
                    {payout.notes ? <div>{payout.notes}</div> : null}
                  </td>
                  <td>
                    {payout.status === "PAID" || payout.status === "REJECTED" ? <span className="hint">Closed</span> : (
                      <div className="row-actions">
                        {payout.status === "PENDING" ? (
                          <PayoutAction id={payout.id} intent="approve" label="Approve" notes={payout.notes} noteLabel={`Note for ${payout.candidate.firstName}`} />
                        ) : null}
                        {payout.status === "APPROVED" ? (
                          <PayoutAction id={payout.id} intent="pay" label="Mark paid" notes={payout.notes} noteLabel={`Note for ${payout.candidate.firstName}`} />
                        ) : null}
                        {payout.status === "PENDING" || payout.status === "APPROVED" ? (
                          <PayoutAction id={payout.id} intent="reject" label="Reject" notes={payout.notes} noteLabel={`Reason for rejecting ${payout.candidate.firstName}`} secondary />
                        ) : null}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {payouts.length === 0 ? <p>No payouts in this view.</p> : null}
    </div>
  );
}
