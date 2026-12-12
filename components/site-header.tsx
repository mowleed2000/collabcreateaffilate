import Link from "next/link";
import { logout } from "@/lib/actions/auth";
import { getSession } from "@/lib/session";
import { Wordmark } from "./wordmark";

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="site-header">
      <div className="brand-rule" />
      <div className="wrap header-inner">
        <Link href="/" aria-label="Collab Create Financing, home">
          <Wordmark />
        </Link>
        <nav className="nav" aria-label="Primary">
          <Link href="/">Programme</Link>
          <Link href="/join">The role</Link>
          {session?.role === "ADMIN" ? <Link href="/admin">Admin</Link> : null}
          {session?.role === "AFFILIATE" ? <Link href="/dashboard">Dashboard</Link> : null}
          {session ? (
            <form action={logout}>
              <button className="linkish" type="submit">
                Log out
              </button>
            </form>
          ) : (
            <Link href="/login">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
