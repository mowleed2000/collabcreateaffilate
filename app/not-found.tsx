import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page-intro">
      <p className="eyebrow">404</p>
      <h1>That page is not here.</h1>
      <p className="lede">The link may be mistyped. The programme and the caller role are both on this site.</p>
      <div className="actions">
        <Link className="button" href="/">Affiliate programme</Link>
        <Link className="button button-secondary" href="/join">The role</Link>
      </div>
    </div>
  );
}
