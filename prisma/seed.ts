import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { hash } from "bcryptjs";
import { SETTING_AUTO, SETTING_PAYOUT, SETTING_WINDOW } from "../lib/constants";
import { prisma } from "../lib/db";

if (existsSync(".env")) process.loadEnvFile(".env");

const DEMO_PASSWORD = "Calabrate-Demo-2026";

function daysAgo(days: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function ensureSetting(key: string, value: string) {
  const existing = await prisma.setting.findUnique({ where: { key } });
  if (!existing) await prisma.setting.create({ data: { key, value } });
}

async function main() {
  await ensureSetting(SETTING_PAYOUT, "1000");
  await ensureSetting(SETTING_WINDOW, "30");
  await ensureSetting(SETTING_AUTO, "false");

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  const adminName = process.env.ADMIN_NAME?.trim() || "Collab Create Financing Admin";
  if (!adminEmail || adminPassword.length < 10) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in .env before seeding.");
  }

  const adminHash = await hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, name: adminName, role: "ADMIN" },
    create: { email: adminEmail, passwordHash: adminHash, name: adminName, role: "ADMIN" },
  });

  if (await prisma.affiliate.findUnique({ where: { code: "maya0demo" } })) {
    console.log("Demo affiliates already present. Admin password refreshed from .env. Existing settings were left alone.");
    return;
  }

  const passwordHash = await hash(DEMO_PASSWORD, 10);

  async function makeAffiliate(input: {
    name: string;
    email: string;
    code: string;
    status: string;
    platform: string;
    socialHandles: string;
    recruitmentNote: string;
  }) {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: "AFFILIATE",
        affiliate: {
          create: {
            code: input.code,
            status: input.status,
            platform: input.platform,
            socialHandles: input.socialHandles,
            recruitmentNote: input.recruitmentNote,
            payoutDetails: `Demo only. Not a real account. PayPal: ${input.email}`,
            termsAcceptedAt: daysAgo(21, 9),
          },
        },
      },
      include: { affiliate: true },
    });
    return user.affiliate!.id;
  }

  const maya = await makeAffiliate({
    name: "Maya Okonkwo",
    email: "maya.okonkwo@example.com",
    code: "maya0demo",
    status: "APPROVED",
    platform: "TikTok",
    socialHandles: "@maya.recruits.demo",
    recruitmentNote: "I post short videos about remote sales roles. I would describe this one as commission-only and would not quote earnings.",
  });
  const jonah = await makeAffiliate({
    name: "Jonah Ellison",
    email: "jonah.ellison@example.com",
    code: "jonahdemo",
    status: "APPROVED",
    platform: "LinkedIn",
    socialHandles: "linkedin.com/in/jonah-ellison-demo",
    recruitmentNote: "I write LinkedIn posts for people leaving employed sales jobs. I would send them the role page rather than rewrite the terms.",
  });
  const priya = await makeAffiliate({
    name: "Priya Ramanathan",
    email: "priya.ramanathan@example.com",
    code: "priyademo",
    status: "APPROVED",
    platform: "Instagram",
    socialHandles: "@priya.hires.demo",
    recruitmentNote: "I share recruitment explainers on Instagram and would link the Collab Create Financing role page from the caption.",
  });
  await makeAffiliate({
    name: "Samir Haddad",
    email: "samir.haddad@example.com",
    code: "samirdemo",
    status: "PENDING",
    platform: "YouTube",
    socialHandles: "@samirhaddad-demo",
    recruitmentNote: "I film longer explainers about first sales jobs. Waiting on approval before publishing a link.",
  });
  const elena = await makeAffiliate({
    name: "Elena Voss",
    email: "elena.voss@example.com",
    code: "elenademo",
    status: "SUSPENDED",
    platform: "TikTok",
    socialHandles: "@elena.voss.demo",
    recruitmentNote: "Seed record for a suspended affiliate, so the dashboard and fraud view have something to show.",
  });

  const clickRows: {
    affiliateId: string;
    createdAt: Date;
    ipHash: string;
    uaHash: string;
    duplicate: boolean;
    utmSource?: string;
    utmMedium?: string;
    referrer?: string;
  }[] = [];

  function addSpread(affiliateId: string, counts: number[], prefix: string, source: string) {
    counts.forEach((count, index) => {
      const daysBack = counts.length - 1 - index;
      for (let n = 0; n < count; n += 1) {
        clickRows.push({
          affiliateId,
          createdAt: daysAgo(daysBack, 8 + (n % 10), (n * 13) % 60),
          ipHash: `${prefix}-${daysBack}-${n}`,
          uaHash: "demo-ua",
          duplicate: false,
          utmSource: n % 3 === 0 ? source : undefined,
          utmMedium: n % 3 === 0 ? "social" : undefined,
        });
      }
    });
  }

  addSpread(maya, [2, 4, 3, 8, 5, 4, 6, 3, 9, 7, 4, 5, 6, 8], "maya", "tiktok");
  for (let n = 0; n < 16; n += 1) {
    clickRows.push({
      affiliateId: maya,
      createdAt: daysAgo(15 + n, 14, 10),
      ipHash: `maya-old-${n}`,
      uaHash: "demo-ua",
      duplicate: false,
    });
  }
  addSpread(jonah, [1, 2, 2, 3, 4, 2, 3, 2, 4, 3, 2, 3, 4, 2], "jonah", "linkedin");
  addSpread(priya, [1, 1, 2, 2, 3, 1, 2, 2, 3, 2, 1, 2, 2, 2], "priya", "instagram");

  const burst = Date.now() - 15 * 60 * 1000;
  for (let n = 0; n < 25; n += 1) {
    clickRows.push({
      affiliateId: elena,
      createdAt: new Date(burst + n * 20 * 1000),
      ipHash: "demo-spike-ip",
      uaHash: "demo-spike-ua",
      duplicate: n > 0,
      referrer: "https://example.com/demo-post",
    });
  }
  for (let n = 0; n < 8; n += 1) {
    clickRows.push({
      affiliateId: elena,
      createdAt: daysAgo(4 + n, 16),
      ipHash: `elena-old-${n}`,
      uaHash: "demo-ua",
      duplicate: false,
    });
  }

  await prisma.click.createMany({ data: clickRows });
  const mayaClick = await prisma.click.findFirst({ where: { affiliateId: maya, duplicate: false } });
  const jonahClick = await prisma.click.findFirst({ where: { affiliateId: jonah, duplicate: false } });
  const priyaClick = await prisma.click.findFirst({ where: { affiliateId: priya, duplicate: false } });

  async function addCandidate(input: {
    affiliateId: string;
    clickId: string | null;
    firstName: string;
    lastName: string;
    email: string;
    status: string;
    daysAgo: number;
    location: string;
    phone: string;
  }) {
    const createdAt = daysAgo(input.daysAgo, 11, 20);
    const progressed = ["TRAINING_COMPLETE", "AGREEMENT_ACCEPTED", "PROFILE_COMPLETE", "CALL_BOOKED", "ONBOARDED"].includes(input.status);
    return prisma.candidate.create({
      data: {
        affiliateId: input.affiliateId,
        clickId: input.clickId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        location: input.location,
        experience: "Fictional demo application. No calling experience stated.",
        availability: "Flexible",
        rightToWork: true,
        consentAt: createdAt,
        status: input.status,
        accessTokenHash: randomBytes(32).toString("hex"),
        createdAt,
        trainingAt: progressed ? createdAt : null,
        agreementAt: ["AGREEMENT_ACCEPTED", "PROFILE_COMPLETE", "CALL_BOOKED", "ONBOARDED"].includes(input.status) ? createdAt : null,
        callBookedAt: ["CALL_BOOKED", "ONBOARDED"].includes(input.status) ? createdAt : null,
        onboardedAt: input.status === "ONBOARDED" ? createdAt : null,
        regions: input.status === "PROFILE_COMPLETE" || input.status === "CALL_BOOKED" || input.status === "ONBOARDED" ? "North of England" : null,
        hoursPerWeek: input.status === "PROFILE_COMPLETE" || input.status === "CALL_BOOKED" || input.status === "ONBOARDED" ? "10–20" : null,
        startWhen: input.status === "PROFILE_COMPLETE" || input.status === "CALL_BOOKED" || input.status === "ONBOARDED" ? "Within two weeks" : null,
      },
    });
  }

  const tom = await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Tom", lastName: "Becker", email: "tom.becker@example.com", status: "ONBOARDED", daysAgo: 18, location: "Leeds", phone: "07700 900111" });
  const hannah = await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Hannah", lastName: "Cole", email: "hannah.cole@example.com", status: "ONBOARDED", daysAgo: 8, location: "Bristol", phone: "07700 900112" });
  const lewis = await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Lewis", lastName: "Grant", email: "lewis.grant@example.com", status: "ONBOARDED", daysAgo: 2, location: "Cardiff", phone: "07700 900113" });
  const self = await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Maya", lastName: "Okonkwo", email: "maya.okonkwo@example.com", status: "ONBOARDED", daysAgo: 1, location: "Manchester", phone: "07700 900114" });
  await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Aisha", lastName: "Rahman", email: "aisha.rahman@example.com", status: "CALL_BOOKED", daysAgo: 3, location: "Birmingham", phone: "07700 900115" });
  await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Ben", lastName: "Wallace", email: "ben.wallace@example.com", status: "PROFILE_COMPLETE", daysAgo: 4, location: "Glasgow", phone: "07700 900116" });
  await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Chloe", lastName: "Adams", email: "chloe.adams@example.com", status: "AGREEMENT_ACCEPTED", daysAgo: 5, location: "Norwich", phone: "07700 900117" });
  await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Daniel", lastName: "Okafor", email: "daniel.okafor@example.com", status: "TRAINING_COMPLETE", daysAgo: 6, location: "Liverpool", phone: "07700 900118" });
  await addCandidate({ affiliateId: maya, clickId: mayaClick?.id ?? null, firstName: "Freya", lastName: "Nolan", email: "freya.nolan@example.com", status: "APPLIED", daysAgo: 1, location: "Exeter", phone: "07700 900119" });

  const grace = await addCandidate({ affiliateId: jonah, clickId: jonahClick?.id ?? null, firstName: "Grace", lastName: "Patel", email: "grace.patel@example.com", status: "ONBOARDED", daysAgo: 4, location: "Leicester", phone: "07700 900120" });
  await addCandidate({ affiliateId: jonah, clickId: jonahClick?.id ?? null, firstName: "Alex", lastName: "Morgan", email: "alex.morgan.demo@example.com", status: "APPLIED", daysAgo: 2, location: "Sheffield", phone: "07700 900121" });
  await addCandidate({ affiliateId: jonah, clickId: jonahClick?.id ?? null, firstName: "Owen", lastName: "Hughes", email: "owen.hughes@example.com", status: "APPLIED", daysAgo: 6, location: "Swansea", phone: "07700 900122" });
  const jordan = await addCandidate({ affiliateId: jonah, clickId: jonahClick?.id ?? null, firstName: "Jordan", lastName: "Blake", email: "jordan.blake@example.com", status: "ONBOARDED", daysAgo: 11, location: "York", phone: "07700 900123" });

  const sam = await addCandidate({ affiliateId: priya, clickId: priyaClick?.id ?? null, firstName: "Sam", lastName: "Taylor", email: "sam.taylor@example.com", status: "ONBOARDED", daysAgo: 9, location: "Brighton", phone: "07700 900124" });
  await addCandidate({ affiliateId: priya, clickId: priyaClick?.id ?? null, firstName: "Alex", lastName: "Morgan", email: "alex.morgan.demo@example.com", status: "TRAINING_COMPLETE", daysAgo: 2, location: "Sheffield", phone: "07700 900125" });
  await addCandidate({ affiliateId: priya, clickId: priyaClick?.id ?? null, firstName: "Riley", lastName: "Brooks", email: "riley.brooks@example.com", status: "CALL_BOOKED", daysAgo: 3, location: "Oxford", phone: "07700 900126" });

  await prisma.payout.createMany({
    data: [
      { affiliateId: maya, candidateId: tom.id, amountPence: 500, status: "PAID", notes: "Amount in effect at onboarding was £5. Later changes do not rewrite this row.", createdAt: daysAgo(18, 12), reviewedAt: daysAgo(16, 10), paidAt: daysAgo(12, 10) },
      { affiliateId: maya, candidateId: hannah.id, amountPence: 1000, status: "APPROVED", notes: "", createdAt: daysAgo(8, 12), reviewedAt: daysAgo(6, 10) },
      { affiliateId: maya, candidateId: lewis.id, amountPence: 1000, status: "PENDING", notes: "", createdAt: daysAgo(2, 12) },
      { affiliateId: maya, candidateId: self.id, amountPence: 1000, status: "PENDING", notes: "", createdAt: daysAgo(1, 12) },
      { affiliateId: jonah, candidateId: grace.id, amountPence: 1000, status: "PENDING", notes: "", createdAt: daysAgo(4, 13) },
      { affiliateId: jonah, candidateId: jordan.id, amountPence: 1000, status: "REJECTED", notes: "Could not confirm right to work on the onboarding call.", createdAt: daysAgo(11, 12), reviewedAt: daysAgo(9, 15) },
      { affiliateId: priya, candidateId: sam.id, amountPence: 1000, status: "PAID", notes: "", createdAt: daysAgo(9, 12), reviewedAt: daysAgo(7, 10), paidAt: daysAgo(5, 10) },
    ],
  });

  console.log("Seeded fictional demo affiliates. Maya Okonkwo can log in. Names are not real people.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
