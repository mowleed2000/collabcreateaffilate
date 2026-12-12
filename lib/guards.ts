import { redirect } from "next/navigation";
import { prisma } from "./db";
import { getSession } from "./session";

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "ADMIN") redirect("/dashboard");
  return session;
}

export async function requireAffiliate() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  if (session.role !== "AFFILIATE") redirect("/admin");
  const affiliate = await prisma.affiliate.findUnique({
    where: { userId: session.id },
    include: { user: true },
  });
  if (!affiliate) redirect("/login");
  return { session, affiliate };
}
