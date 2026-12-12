# Collab Create Financing affiliates

Affiliate programme for [Collab Create Financing](https://collabcreatefinancing.com). Recruiters and people who publish recruitment content get a unique link. Collab Create Financing pays a configured amount, £10 by default, when a referred person finishes onboarding as a commission-only caller. Clicks and unfinished applications do not earn.

The hostname is not hard-coded. Set `BASE_URL`. The intended production origin is `https://affiliates.collabcreatefinancing.com`. A name ending in `.affiliate` is not a real address, so the origin stays in that one setting.

Why the product is shaped this way is written up in [RESEARCH.md](RESEARCH.md), including the payout recommendation.

## What you need

- Node.js 22
- npm

The database is SQLite, in `prisma/dev.db`, so there is nothing else to install for a demo. For a public server, move to Postgres and keep the same models. The schema uses only portable types.

## Setup

```bash
cp .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open http://localhost:3000.

`npm test` runs the attribution, payout, fraud, and settings tests. `npm run lint` runs ESLint.

## Demo logins

These are fictional accounts created by the seed. Change them before a public deploy.

| Who | Email | Password |
| --- | --- | --- |
| Admin | `admin@collabcreatefinancing.local` | `Calabrate-Admin-2026` |
| Affiliate (Maya Okonkwo) | `maya.okonkwo@example.com` | `Calabrate-Demo-2026` |

The other seeded affiliates share Maya’s password: Jonah Ellison, Priya Ramanathan, Samir Haddad (pending), Elena Voss (suspended). Phone numbers use the Ofcom `07700 900xxx` drama range. One historical payout is £5 so you can see that later changes to the setting do not rewrite old rows.

## Try the whole path

1. Sign up as a new affiliate. With the seeded settings, the account waits for approval and the link does not track yet.
2. Log in as admin, open Affiliates, and approve them.
3. Open their `/r/{code}` link. You should land on the role page with “Referral recognised”.
4. Submit the application in the same browser.
5. In Admin → Candidates, set that person to Onboarded.
6. Admin → Payouts shows a pending row for the current payout amount. Approve it. Mark paid only after approval.

A candidate can also walk the steps themselves from the private onboarding link, which is written to the message log.

## Environment

| Variable | Purpose |
| --- | --- |
| `BASE_URL` | Origin used in links, emails, and the affiliate URL. No trailing slash required. |
| `DATABASE_URL` | Prisma SQLite URL, for example `file:./dev.db`. |
| `SESSION_SECRET` | Signs session and attribution cookies, and hashes onboarding and reset tokens. |
| `IP_HASH_SALT` | Separate secret for IP and user-agent hashes. |
| `ADMIN_EMAIL` | Seeded admin login. |
| `ADMIN_NAME` | Name shown for that admin. |
| `ADMIN_PASSWORD` | At least 10 characters. Re-running the seed updates this password from `.env`. |

Re-running the seed does not reset the payout amount, the window, or auto-approve if those rows already exist, and it does not duplicate the demo affiliates.

## How tracking works

- Only an approved affiliate’s `/r/{code}` link sets a cookie.
- The cookie is first-party, HTTP-only, `SameSite=Lax`, and lasts for the attribution window (30 days unless an admin changes it).
- The latest link clicked is the one that is credited. A repeat from the same hashed IP and user agent inside 30 minutes is stored but not counted again. The window still restarts.
- The application is attributed only if that cookie is still valid and the affiliate is still approved. Another browser or device is not attributed. That limit is documented on the role page.
- Reaching Onboarded creates one pending payout, at the amount in effect at that moment, and only if the application was attributed. A second save does not create a second payout.

Password reset and the onboarding link are not emailed through SMTP. They are printed to the server console, appended to `data/mail.log`, and listed in Admin → Message log.

## Deploy

```bash
npm run build
npm start
```

Before a public deploy:

1. Set `BASE_URL` to `https://affiliates.collabcreatefinancing.com` (or whichever hostname you actually control).
2. Generate new values for `SESSION_SECRET`, `IP_HASH_SALT`, and `ADMIN_PASSWORD`. The values in `.env.example` are for local demo only.
3. Put the app behind HTTPS. Cookies are marked Secure only when `BASE_URL` starts with `https://`, so a local `http://localhost` demo still keeps the referral cookie.
4. Make the proxy overwrite `X-Forwarded-For`. The app trusts the first hop when it hashes an IP.
5. Point `DATABASE_URL` at Postgres if more than one process will write, and keep a backup. SQLite is a single file.
6. Replace the placeholder terms, privacy note, and partner agreement. They are labelled as placeholders.
7. Leave auto-approve off until you have reviewed who is signing up. The control is on Admin → Settings.
8. Decide how approved payouts actually get sent. The payout-details field is stored text. Nothing is sent to a bank.
9. Replace the written induction if you want a recording, and send a real Google Meet link. The app does not connect to Calendar.

There is no live preview attached to this repo. Run it locally, or host the Node server yourself.

## Owner checklist

- Confirm the legal entity name, company number, and ICO registration before publishing the privacy note.
- Confirm the caller commission terms. This site deliberately does not quote caller earnings.
- Confirm £10 is still the launch bounty after you have seen the first onboarded referrals. The reasoning is in RESEARCH.md. £5 and £10 are both available as the admin setting.
- Add SMTP when you want reset links and onboarding links to arrive in a real inbox.
