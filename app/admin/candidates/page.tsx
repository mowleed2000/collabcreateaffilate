import Link from "next/link";
import { adminSetStatus } from "@/lib/actions/admin";
import { CANDIDATE_STATUSES, CANDIDATE_STATUS_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { isCandidateStatus, statusLabel } from "@/lib/funnel";
import { loadFraudReport } from "@/lib/reports";

export default async function CandidatesPage({ searchParams }: { searchParams: Promise<{ status?: string; error?: string; updated?: string }> }) {
  const params = await searchParams;
  const status = isCandidateStatus(params.status ?? "") ? params.status : undefined;
  const [candidates, fraud] = await Promise.all([
    prisma.candidate.findMany({
      where: status ? { status } : undefined,
      include: { affiliate: { include: { user: true } }, payout: true },
      orderBy: { createdAt: "desc" },
    }),
    loadFraudReport(),
  ]);

  return (
    <div>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Candidates</h1>
      <p className="lede">Moving someone to Onboarded raises a pending payout if they were attributed and do not already have one. The amount is the setting in effect at that moment. Leaving Onboarded does not delete a payout. Reject the payout itself if it should not be paid.</p>
      {params.error ? <p className="banner banner-bad" role="alert">{params.error}</p> : null}
      {params.updated ? <p className="banner" role="status">Stage updated.</p> : null}
      <div className="filters">
        <Link href="/admin/candidates" aria-current={!status ? "page" : undefined}>All</Link>
        {CANDIDATE_STATUSES.map((item) => (
          <Link key={item} href={`/admin/candidates?status=${item}`} aria-current={status === item ? "page" : undefined}>
            {CANDIDATE_STATUS_LABELS[item]}
          </Link>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Candidate</th><th>Referral</th><th>Stage</th><th>Move</th></tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr key={candidate.id}>
                <td>
                  <strong>{candidate.firstName} {candidate.lastName}</strong>
                  <div>{candidate.email}</div>
                  <div className="hint">{candidate.location} · {candidate.availability} · applied {formatWhen(candidate.createdAt)}</div>
                  {fraud.selfIds.has(candidate.id) ? <span className="flag">Self-referral</span> : null}
                  {fraud.duplicateIds.has(candidate.id) ? <span className="flag">Duplicate</span> : null}
                  {candidate.payout ? <div className="hint">Payout {candidate.payout.status.toLowerCase()} · changing stage does not remove it.</div> : null}
                </td>
                <td>{candidate.affiliate ? candidate.affiliate.user.name : "Direct"}</td>
                <td>{statusLabel(candidate.status)}</td>
                <td>
                  <form action={adminSetStatus}>
                    <input type="hidden" name="id" value={candidate.id} />
                    <label className="sr-only" htmlFor={`stage-${candidate.id}`}>Stage for {candidate.firstName}</label>
                    <select id={`stage-${candidate.id}`} name="status" defaultValue={candidate.status}>
                      {CANDIDATE_STATUSES.map((item) => (
                        <option key={item} value={item}>{CANDIDATE_STATUS_LABELS[item]}</option>
                      ))}
                    </select>
                    <button className="button button-small" type="submit">Update</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {candidates.length === 0 ? <p>No candidates in this view.</p> : null}
    </div>
  );
}
