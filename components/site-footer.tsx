import Link from "next/link";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link href="/" aria-label="Calabrate Financing, home">
              <Wordmark />
            </Link>
            <p style={{ marginTop: 16 }}>
              Affiliate programme for Calabrate Financing. The main site is{" "}
              <a href="https://calabrate.com">calabrate.com</a>.
            </p>
          </div>
          <div>
            <h2>Programme</h2>
            <ul>
              <li><Link href="/signup">Become an affiliate</Link></li>
              <li><Link href="/login">Affiliate log in</Link></li>
              <li><Link href="/affiliate-terms">Affiliate terms</Link></li>
            </ul>
          </div>
          <div>
            <h2>The role</h2>
            <ul>
              <li><Link href="/join">Commission-only caller</Link></li>
              <li><Link href="/apply">Apply</Link></li>
              <li><Link href="/join/induction">Induction</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li><a href="mailto:info@calabrate.com">info@calabrate.com</a></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/terms">Terms of use</Link></li>
            </ul>
          </div>
        </div>
        <p className="footer-note">
          Affiliates are independent of Calabrate Financing. Payouts are subject to the affiliate terms.
          These pages include placeholder legal text for a solicitor to replace before the programme is opened to the public.
        </p>
      </div>
    </footer>
  );
}
