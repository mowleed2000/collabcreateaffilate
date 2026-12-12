import { NextResponse } from "next/server";
import { PAYOUT_STATUSES } from "@/lib/constants";
import { csvRow } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatGbpExact } from "@/lib/money";
import { getSession } from "@/lib/session";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const requested = new URL(request.url).searchParams.get("status");
  const status = PAYOUT_STATUSES.find((item) => item === requested);
  const payouts = await prisma.payout.findMany({
    where: status ? { status } : undefined,
    include: { affiliate: { include: { user: true } }, candidate: true },
    orderBy: { createdAt: "asc" },
  });

  const lines = [
    csvRow(["id", "created", "affiliate", "affiliate email", "candidate", "candidate email", "amount gbp", "status", "notes"]),
    ...payouts.map((payout) =>
      csvRow([
        payout.id,
        payout.createdAt.toISOString(),
        payout.affiliate.user.name,
        payout.affiliate.user.email,
        `${payout.candidate.firstName} ${payout.candidate.lastName}`,
        payout.candidate.email,
        formatGbpExact(payout.amountPence),
        payout.status,
        payout.notes,
      ]),
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=collab-create-financing-payouts.csv",
    },
  });
}
