# Research notes

Decisions for the Calabrate Financing affiliate programme, with the sources they came from. The public site does not repeat these figures as Calabrate’s own results. Caller pages do not quote earnings. Dashboard numbers in a seeded demo are fictional records, not market statistics.

## Recommendation

**Launch at £10 per person who finishes onboarding.** Keep it as an admin setting. Do not copy a recruitment-agency or employee-referral bonus.

£10 is the top of the range already under consideration (£5 or £10). It is a fixed fee for a completed onboarding, held as pending until a person approves it. It is not a share of broker commission and not a bonus for hiring an employee.

Raise it only after the approval queue shows that referred people are real and that some of them produce funded deals. If the first weeks are mostly flags, drop it to £5 or require an admin to mark onboarding before a payout row is created. Do not jump to the £250–£1,000 figures used when a recruitment business pays for a placed consultant, or the £500 typical UK employee-referral bonus. Those pay for a different event: someone who starts a job and often stays past probation.

### Why £10, not £500

UK job ads that state an employee referral amount cluster around **£500** per employer in TalentUp’s reading of ads from January to September 2026 (about 1,180 UK employers). That bonus is for an employee who refers someone who is **hired**, usually after probation. TalentUp also summarises a field experiment (Friebel, Heinz, Hoffman and Zubanov, *Journal of Political Economy*, 2023) in which **larger referral bonuses increased the number of referrals and reduced their quality**.

A Calabrate affiliate is not an employee, and the paid event is not a hire. It is “this person finished onboarding as a commission-only caller”. That bar is easier to fake than a probation period: a video, a checkbox, a profile, and a call. FirstPromoter’s own fraud notes treat self-referral as a standing problem and say the best control is still a human reviewing who signed up.

Commercial-finance broker income, by contrast, is usually a lender commission on a **funded** facility, often described as about 1–3% (Spark Finance) or 1–5% (Fundably’s published terms). A £50,000 facility at 1% is £500 of broker revenue, and only if it completes. The affiliate bounty is a recruiting cost in front of that, paid whether or not the caller ever funds a deal. £10 is small against one funded case and small enough that a fake onboarding is not a useful fraud. £5 is inside the same range but is weak motivation for someone making a proper post. £10 is the launch figure. It can be edited without a release.

Caller pay is a separate question and is **not** set on this site. UK appointment-setter adverts range from a few pounds per shown meeting to salaried SDR roles. Calabrate’s brief is commission only, paid when a deal is closed and funded. Inventing a percentage or an “average month” would be a false claim. The role page says how the pay works and stops there.

## Sources

Affiliate platforms

- Rewardful cookie window, default 60 days, configurable, with a worked 30-day example: https://help.rewardful.com/en/articles/2155812-how-long-are-referral-cookies-valid
- Rewardful campaign settings: fixed amount or percentage, cookie window, days before a commission is due: https://help.rewardful.com/en/articles/14148863-campaign-settings-overview
- Rewardful commission statuses (pending, due, paid, voided) and a default 30-day pending period: https://help.rewardful.com/en/articles/2044650-what-is-rewardful and https://www.rewardful.com/automated-refund-handling
- FirstPromoter campaign defaults, including 60-day cookie life and an auto-approve toggle: https://help.firstpromoter.com/en/articles/8971305-how-to-set-up-and-configure-a-campaign
- FirstPromoter fraud settings: self-referral by same email or IP, manual approval above an amount, ad-traffic rules: https://help.firstpromoter.com/en/articles/13772161-fraud-protection-settings-in-firstpromoter
- FirstPromoter on last-click versus first-click, and on screening before a commission: https://firstpromoter.com/features/tracking
- FirstPromoter changelog: manual review of new promoters is still the strongest control: https://changelog.firstpromoter.com/new-fraud-protection-features-3Vb0FW
- PartnerStack first-party cookies, 90 days, last click, same browser and device, window restarts on a new click: https://support.partnerstack.com/hc/en-us/articles/360009312753-Cookie-windows-and-attribution-logic
- PartnerStack: commissions stay “pending approval” until the programme reviews them: https://support.partnerstack.com/hc/en-us/articles/360009501113-How-do-I-get-paid and https://support.partnerstack.com/hc/en-us/articles/360009840773-Reviewing-partner-commissions
- Impact action life cycle: pending, then a locking review, then payable. They recommend a review window rather than instant payment: https://help.impact.com/brand/what-would-you-like-to-learn-about/platform-features/actions-and-payouts/understand-the-action-life-cycle-and-finance
- Impact click counting: raw clicks versus unique clicks, IAB 30-minute duplicate window: https://help.impact.com/other/reference-documentation/understanding-clicks
- Impact event risk: flag and review, and only auto-reject the clearest fraud: https://help.impact.com/brand/what-would-you-like-to-learn-about/platform-features/protect-and-monitor-your-performance-program/event-risk/event-risk-explained

Recruitment money and broker fees

- TalentUp, employee referral amounts and the quality warning on large bonuses: https://talentup.io/blog/referral-bonus/
- Spark Finance on UK business-loan broker commission, commonly 1–3% from the lender when a loan completes: https://www.sparkfinance.co.uk/blog/what-fees-do-business-loan-brokers-charge-uk
- Fundably terms, lender commission typically 1–5% of the gross loan: https://www.fundably.com/terms/
- ZeroComm’s summary of published asset-finance commission ranges: https://zerocomm.com/guides/broker-commission-asset-finance

Personal data

- ICO: IP addresses are online identifiers and can be personal data: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/personal-information-what-is-it/what-is-personal-data/what-are-identifiers-and-related-factors

Brand

- https://calabrate.com was fetched while this was built. It is a domain listing, not a live Calabrate Financing site. The visual system follows the brief (ink, one accent, a typographic wordmark, UK English) rather than a page that is not the brand yet.

## Patterns borrowed

| Pattern | Where it came from | What this app does |
| --- | --- | --- |
| Unique link on our own domain | Rewardful, FirstPromoter, PartnerStack | `/r/{code}` on `BASE_URL`. No third-party redirect domain. |
| First-party cookie, not a third-party pixel | PartnerStack, and the death of third-party cookies | `cf_attr` is HTTP-only, `SameSite=Lax`, set on the redirect from our own host. |
| Configurable cookie window | Rewardful and FirstPromoter both expose this per campaign | Admin setting. Default **30 days**, shorter than their 60–90 day SaaS defaults, because this funnel is an application and an onboarding call, not a long software purchase. Rewardful’s own help article uses 30 days as the worked example. |
| Last click wins, and a new click restarts the window | FirstPromoter’s default is last click. PartnerStack restarts the 90 days when the link is used again | The cookie timestamp is refreshed on every accepted hit. |
| Unique clicks inside 30 minutes | Impact, citing the IAB window | A repeat from the same hashed IP and user agent inside 30 minutes is stored for the spike check and is not added to the click total. A hit at exactly 30 minutes counts as new. |
| Pay on the conversion, not the click | Rewardful fixed-amount commissions; Impact actions; the brief | A payout is created only when status becomes Onboarded, and only if the application was attributed. |
| Pending, then a human approves, then it can be paid | Rewardful pending/due/paid/voided; PartnerStack pending approval; Impact’s locking window | Statuses are pending, approved, rejected, paid. Reject needs a note. Mark paid only from approved, so there are two deliberate steps. Bulk approve exists because that is the review action. There is no bulk “mark paid”. |
| Amount fixed at the moment of the conversion | Needed so a settings change is not silent rewriting of history | `amountPence` is copied from the setting inside the same transaction. Old rows, including a seeded £5 payout, stay as they were. |
| Auto-approve is a switch, default off | FirstPromoter’s campaign toggle, and their note that reviewing promoters is the best control | Missing setting means off. A finance brand speaking through other people’s posts should see who is joining before the link works. |
| Self-referral by email | FirstPromoter matches promoter email (and IP) | Applicant email compared with every affiliate account email, case-insensitive. Shown on the candidate and on the payout. Not an automatic rejection. |
| Duplicate lead | Common affiliate-fraud review, same person paid twice | Same normalised email on more than one application. Plus-addressing is not folded, so `a+1@` and `a+2@` are different. That will miss some duplicates. It will also avoid merging people who use plus-addresses on purpose. |
| Click spike as a review flag | Impact scores bursts and tells the brand to look, rather than deleting every spike | 25 or more hits from one IP hash inside 60 minutes, over the last 7 days. A viral post from many addresses does not trip it. A shared office network can. The page says so. |
| Dashboard: clicks, leads, conversions, commission by status | What affiliate home screens actually show | Clicks, applications, onboarded, click→application, application→onboarded, click→onboarded, and pending / approved / paid. No earnings-per-click invented from revenue we do not have. A 14-day chart, with the daily numbers in a table. |
| Anonymised referral list | Data minimisation. Affiliates need progress, not a CRM export | First name and last initial, stage, date. Email and phone stay with the admin. |
| Same browser, stated in the open | PartnerStack documents that a switch of browser or device drops the referral | The role page says this. We do not add device fingerprinting to “fix” it. |

## Other decisions

**One Next.js app.** The attribution cookie has to be first-party on the hostname that serves both the link and the application form. Splitting the marketing site and the form across two origins would make that cookie a third-party cookie. Server-rendered pages also mean the payout figure on the public pages is the database setting, not a copy baked into the design.

**SQLite for the demo, integer pence for money.** A single file is enough to seed and hand over. Pounds are stored as integer pence so £10.10 cannot become a float. The parser accepts `10` and `10.50` and rejects `£10` and three decimal places. Postgres is the production step, using the same models.

**Passwords hashed with bcrypt.** Reset links are random, stored as an HMAC, single use, one hour. Changing the password bumps a session version so the old cookie no longer matches the user row. The mail transport is console, `data/mail.log`, and Admin → Message log, because there is no mailbox to send from yet.

**Sessions are signed cookies, checked again against the database** on each dashboard and admin render (role and session version). Middleware only checks the signature, expiry, and role so it does not need the database at the edge.

**No testimonials and no programme statistics on the marketing pages.** The £10 figure is the fee, not a projection. Seeded names (Maya Okonkwo and the others) are labelled fictional in this file and in the README. Their dashboard totals are demo activity so the screens are not empty.

**Design.** Deep ink `#141c18`, paper `#f4f1ea`, one accent `#8e3b2f`. Fraunces is set with its soft axis at 0 so the display face is sharper. Public Sans for the interface. The wordmark is SVG text, “Calabrate” and “FINANCING”, not a picture of a logo. Calabrate.com is not a live brand site to copy.

## What we did not copy

- Revenue share or recurring commission. There is no subscription to split. The brief is a fixed fee per onboarded caller.
- Coupon codes, multi-touch attribution, and sub-IDs. One link is enough for the first version. UTM tags are stored so a creator can tell posts apart later.
- Automatic payout via Stripe or PayPal. PartnerStack and Rewardful can pay out because they sit on a billing provider. Calabrate does not have that wired, and paying a finance-recruitment bounty with no review would fight the fraud notes above. The payout-details box is labelled as a placeholder.
- Holding every commission for 30 days before it can even be approved. Rewardful’s pending period matches refund windows on card payments. This payout is not a share of a refundable charge. The human approval is the hold. A time delay can be added later if chargebacks or no-shows become the problem.
- IP address stored in the clear. The ICO treats an IP address as an identifier. We store an HMAC with a separate salt. That is still pseudonymous if the salt leaks, which is why the salt is its own secret and why the fraud view only shows a prefix of the hash.
