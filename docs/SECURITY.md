# Noor security and privacy threat model

**Status:** DRAFT v0.1, December 2026
**Drafted by:** Security Analyst (Noor). Not yet reviewed or approved.
**Scope:** Noor, an Islamic learning app for children aged 3 to 12.

> **Honest note.** When this draft was written, the repository held only a
> `README.md` and a `.gitignore`. There is no app code yet. So this file is
> a plan: it lists what could go wrong and the rules the code must follow.
> Nothing below is claimed as "already built". Each control is marked
> **Planned** until code and tests prove it.

## 1. Who uses Noor

- **Children (3 to 12).** They use the app. They are not asked to give
  personal details.
- **Parents or carers.** They set up and control the app.
- **The maker.** Owns the code and the project accounts.

## 2. What we protect (assets)

| Asset | Why it matters |
|---|---|
| A child's identity, age, face, voice, location | Could put a child at risk. |
| Learning progress | Private. Could be misused to profile a child. |
| Parent contact details (if ever collected) | Privacy. Phishing risk. |
| Source code, accounts, keys and tokens | Stolen keys let others reach data or services. |
| Religious content | Must stay accurate and must not be changed by others. |
| Trust of families | Most important of all. |

## 3. What could go wrong, and how Noor prevents it

Status key: **Planned** = a rule for the code, not built yet.

| # | What could go wrong | How Noor prevents it | Status |
|---|---|---|---|
| T1 | A stranger contacts a child through the app | No chat, no comments, no friend lists, no user names shown to others, no photo or voice sharing | Planned |
| T2 | A child follows a link to an unsafe website | No outside links. Any link sits behind a parent gate. A 3-second hold on a Grown-ups button in a top corner. Then a new question each time: a number from 13 to 49 times a number from 6 to 9, written in words (e.g. 'Type the answer to thirty-eight times seven'), answered on an in-app number pad. After 3 wrong answers there is a 60-second wait that survives a restart, and the wrong count is saved. The gate asks again after leaving the grown-up area or backgrounding the app, and every grown-up screen checks it on open. With a screen reader or switch control on, the button opens the question directly. It is not a lock and not parental consent. It is a blocker to revisit if purchases or other outside links are added. Grown-ups who cannot pass it can delete all data by uninstalling. See PRIVACY-CHECKLIST §3b. | Planned |
| T3 | Child data is collected that we do not need | Collect nothing about a child by default. No name, birth date, photo, voice, location or contacts. Use a nickname or avatar only if truly needed | Planned |
| T4 | Tracking, ads or analytics profile a child | No ads. No third-party trackers or analytics SDKs. No third-party crash-reporting SDKs. If crash data is ever needed, use the app stores' own built-in crash reports (no extra SDK) and review it first | Planned |
| T5 | Data is read on the phone or in transit | Keep data on the device where possible. Use HTTPS only. Use the phone's secure storage for anything sensitive | Planned |
| T6 | Data cannot be removed | One clear "delete all data" button in the parent area. Deleting works offline and on any server copy | Planned |
| T7 | A child changes settings or buys something | Settings, purchases and any account step sit behind the parent gate. No in-app payments aimed at children | Planned |
| T8 | Secrets (keys, tokens, passwords) leak in code or git history | Never commit secrets. Keep them in environment variables or a secrets store. `.env` files are already ignored in `.gitignore`. Run a secret scan before each merge | Partly in place (`.gitignore`) |
| T9 | A vulnerable or abandoned library is used | Keep few dependencies. Pin versions. Run an audit (for example `npm audit`) on every pull request and once a month. Replace abandoned packages | Planned |
| T10 | A malicious change is merged into `main` | Pull requests only. Security review on any change to logins, data, network, sharing, payments or libraries. Turn on branch protection | Planned |
| T11 | The maker's GitHub or other accounts are taken over | Two-step login on all accounts. Strong unique passwords in a password manager | Planned (outside the code) |
| T12 | A backend or API is attacked | Prefer no backend. If one is added: least access, input checks, rate limits, no child data stored, a new review first | Planned |
| T13 | AI features give unsafe or wrong answers to a child | Use only checked content. If AI is ever added: filter output, no child text sent to outside services, no personal data in prompts, a human reviews the content | Planned |
| T14 | Religious content is changed or wrong | Content comes from reviewed sources. Changes go through pull requests and a content check | Planned |
| T15 | Screenshots or demos expose a real child | Use made-up data and no real children in demos, videos or the repo | Planned |
| T16 | An over-the-air (OTA) update changes the app without App Store or Google Play review | Turn off Expo OTA updates (expo-updates) for release builds, or only ship OTA fixes that went through a reviewed PR and that follow store rules. Never change what the app collects or links to by OTA | Planned |

## 4. UK Children's Code checklist

The ICO Children's Code has 15 standards. This is the status today.

| # | Standard | Noor rule | Status |
|---|---|---|---|
| 1 | Best interests of the child | Child safety wins over any feature | Planned |
| 2 | Data protection impact assessment | Write a short one before any data is collected | Not started |
| 3 | Age-appropriate application | Design for ages 3 to 12, with a parent area for adults | Planned |
| 4 | Transparency | A short privacy notice for parents and simple words for children | Not started |
| 5 | Detrimental use of data | Never use data in ways that harm a child | Planned |
| 6 | Policies and community standards | Publish the rules Noor follows, and follow them | Not started |
| 7 | Default settings | Highest privacy by default | Planned |
| 8 | Data minimisation | Collect the least possible | Planned |
| 9 | Data sharing | No sharing with anyone | Planned |
| 10 | Geolocation | Off. No location at all | Planned |
| 11 | Parental controls | Parent gate and parent area | Planned |
| 12 | Profiling | Off. No profiling | Planned |
| 13 | Nudge techniques | No streak pressure, no guilt, no tricks to keep a child using the app | Planned |
| 14 | Connected toys and devices | Not used | Not applicable |
| 15 | Online tools | Easy ways for parents to delete data and ask questions | Planned |

## 4b. App store and other children's privacy rules

App store rules and other children's privacy laws also apply.

| Rule | Noor rule | Status |
|---|---|---|
| Apple App Store Kids Category (Guidelines 1.3 and 5.1.4) | Parental gate for links and purchases. No third-party analytics or ads | Planned |
| Apple privacy policy link (Guideline 5.1.1) | Required for every app | Planned |
| Google Play Families policy | Approved ads SDKs only. No device IDs from children | Planned |
| US COPPA (16 CFR Part 312) | Verifiable parental consent before collecting personal information from under-13s | Planned |
| EU GDPR Article 8 (children's consent, sometimes called GDPR-K) | If Noor is offered in the EU and relies on consent, a parent must consent for children under the national age (13 to 16, set by each country) | Planned |

The full checklist is in docs/PRIVACY-CHECKLIST.md (separate pull request).

## 5. Open risks (December 2026)

| Risk | Severity | Next step |
|---|---|---|
| The repo has no `SECURITY.md` or contact for reporting problems | Low | Merge this file and add a security contact |
| Branch protection on `main` was not checked (needs repo settings access). There are no automatic checks in the repo | Medium | Turn on branch protection and add a secret-scan check |
| No dependency manifest yet, so no audit is possible | Info | Run an audit when the first manifest is added |
| No privacy notice or impact assessment | Medium (before launch) | Write both before any child data is collected |
| The repo is public | Info | Fine for code. Never commit real data, keys or images of real children |
| No licence file | Low | Choose a licence |
| `.gitignore` has no entries yet for signing keys and app config (for example `*.p12`, `*.p8`, `*.mobileprovision`, `*.jks`, `*.keystore`, `.expo/`, `google-services.json`, `GoogleService-Info.plist`) | Medium | Add them with the starter app and recheck in its review |
| Private vulnerability reporting and branch protection not confirmed (needs repo admin) | Medium | Repo owner turns on private vulnerability reporting and branch protection in Settings |

## 6. Rules for every pull request

A change needs a security review if it touches logins, accounts, stored data,
network calls, sharing, payments, libraries or settings. The review checks:

1. Who can see or change what. Is a parent gate needed?
2. Is the least possible data collected, stored safely and easy to delete?
3. Are there any secrets in the code or history?
4. Do new libraries have known problems, or look abandoned?
5. Does it keep the child-safety rules in section 3?

Any risk to a child's privacy or safety blocks the merge.

## 7. Reporting a problem

Please tell the maintainer privately through GitHub (Security tab, "Report a
vulnerability") once it is switched on. Please do not post details in a public
issue.

## 8. Review log

| Date | What | Result |
|---|---|---|
| Dec 2026 | Baseline review, first threat model draft | Repo had no app code. Baseline review notes are kept privately by the team. |
