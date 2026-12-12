export function ReferralBanner({ state }: { state: "none" | "active" | "inactive" }) {
  if (state === "none") return null;
  if (state === "active") {
    return (
      <p className="banner" role="status">
        Referral recognised. If you apply in this browser, the application is attributed to the affiliate whose link you opened. Their name is not shown here.
      </p>
    );
  }
  return (
    <p className="banner banner-warn" role="status">
      This referral link is no longer active, so an application from this browser will not be credited to an affiliate. You can still apply.
    </p>
  );
}
