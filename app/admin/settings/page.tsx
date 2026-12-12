import { updateSettings } from "@/lib/actions/admin";
import { formatGbpExact } from "@/lib/money";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const params = await searchParams;
  const settings = await getSettings();

  return (
    <div className="page-intro" style={{ paddingTop: 0 }}>
      <h1>Settings</h1>
      <p className="lede">These three values are the programme. Changing the payout does not rewrite payouts that already exist.</p>
      {params.error ? <p className="banner banner-bad" role="alert">{params.error}</p> : null}
      {params.saved ? <p className="banner" role="status">Settings saved. The public pages use the new amount immediately.</p> : null}
      <form action={updateSettings}>
        <div className="field">
          <label htmlFor="payout">Payout per onboarded referral (£)</label>
          <p className="hint">The researched launch figure is 10. Use 5 if early referrals look poor. Whole pounds or pence, such as 10 or 10.50.</p>
          <input id="payout" name="payout" inputMode="decimal" defaultValue={formatGbpExact(settings.payoutAmountPence)} required />
        </div>
        <div className="field">
          <label htmlFor="windowDays">Attribution window (days)</label>
          <p className="hint">How long after a click an application in the same browser still counts. 30 matches a short recruitment funnel. A longer window does not bring back cookies the browser has already dropped.</p>
          <input id="windowDays" name="windowDays" type="number" min={1} max={365} defaultValue={settings.attributionWindowDays} required />
        </div>
        <div className="check">
          <input id="autoApprove" name="autoApprove" type="checkbox" value="on" defaultChecked={settings.autoApproveAffiliates} />
          <label htmlFor="autoApprove">Approve new affiliates automatically. Leave this off until you trust the people applying. Manual review is the stronger fraud control for a finance brand.</label>
        </div>
        <button className="button" type="submit">Save settings</button>
      </form>
    </div>
  );
}
