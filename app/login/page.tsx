import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { safeNext } from "@/lib/redirects";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const params = await searchParams;
  const session = await getSession();
  if (session?.role === "ADMIN") redirect("/admin");
  if (session?.role === "AFFILIATE") redirect("/dashboard");
  const next = safeNext(params.next) ?? undefined;

  return (
    <div className="wrap page-intro">
      <p className="eyebrow">Affiliates and admin</p>
      <h1>Log in</h1>
      <p className="lede">Use the email and password for your affiliate account, or the admin account.</p>
      <LoginForm next={next} reset={params.reset === "1"} />
      <p style={{ marginTop: 16 }}><Link href="/forgot-password">Forgot password</Link></p>
      <p style={{ marginTop: 8 }}>New affiliate? <Link href="/signup">Create an account</Link></p>
      {process.env.NODE_ENV !== "production" ? <p className="hint" style={{ marginTop: 18 }}>Demo logins are listed in the README. They are not shown on this page.</p> : null}
    </div>
  );
}
