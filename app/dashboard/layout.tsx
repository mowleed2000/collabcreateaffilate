import type { Metadata } from "next";
import { requireAffiliate } from "@/lib/guards";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAffiliate();
  return children;
}
