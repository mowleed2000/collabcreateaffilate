"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/affiliates", label: "Affiliates" },
  { href: "/admin/candidates", label: "Candidates" },
  { href: "/admin/payouts", label: "Payouts" },
  { href: "/admin/fraud", label: "Fraud flags" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/messages", label: "Message log" },
];

function current(path: string, href: string) {
  if (href === "/admin") return path === "/admin";
  return path === href || path.startsWith(`${href}/`);
}

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="admin-nav" aria-label="Admin">
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={current(path, link.href) ? "page" : undefined}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
