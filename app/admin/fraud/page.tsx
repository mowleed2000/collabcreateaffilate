import Link from "next/link";
import { CLICK_SPIKE_THRESHOLD } from "@/lib/constants";
import { formatWhenTime } from "@/lib/format";
import { loadFraudReport } from "@/lib/reports";

export default async function FraudPage() {
  const fraud = await loadFraudReport();

  return (
    <div>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Fraud flags</h1>
      <p className="lede">
        Flags are for review. They do not block an application or auto-reject a payout. A shared office network can look like a click spike, and a repeated email can be someone applying twice in good faith. Self-referral means the applicant email matches an affiliate account.
      </p>

      <section className="section">
        <h2>Self-referral</h2>
        {fraud.self.length === 0 ? <p>None.</p> : (
          <ul>
            {fraud.self.map((candidate) => (
              <li key={candidate.id}>
                {candidate.firstName} {candidate.lastName} ({candidate.email}) via {candidate.affiliate?.user.name ?? "no affiliate"} · {formatWhenTime(candidate.createdAt)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Duplicate applicants</h2>
        {fraud.duplicates.length === 0 ? <p>None.</p> : (
          <ul>
            {fraud.duplicates.map((candidate) => (
              <li key={candidate.id}>
                {candidate.email} · {candidate.firstName} {candidate.lastName} · {candidate.affiliate?.user.name ?? "direct"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Click spikes</h2>
        <p className="hint">At least {CLICK_SPIKE_THRESHOLD} recorded hits from the same hashed IP within 60 minutes, looking back seven days. Repeats inside the 30-minute unique-click window still count here.</p>
        {fraud.spikes.length === 0 ? <p>None.</p> : (
          <ul>
            {fraud.spikes.map((spike) => (
              <li key={spike.ipHash}>{spike.count} hits · affiliates: {spike.affiliates.join(", ")} · hash {spike.ipHash.slice(0, 12)}…</li>
            ))}
          </ul>
        )}
        <p style={{ marginTop: 12 }}><Link href="/admin/payouts">Review payouts before approving a flagged row</Link></p>
      </section>
    </div>
  );
}
