# Noor privacy and safety checklist for children's apps

**Status:** DRAFT v0.1, December 2026
**Reviewed by:** Security Analyst (Noor)
**Scope:** Noor, an Islamic learning app for children aged 3 to 12.
**Goes with:** `docs/SECURITY.md` (the threat model, PR #1). Threats are named by their number there (T1 to T15).

> **This is not legal advice.** It is a working checklist for developers. It
> uses official sources, but it does not cover every rule. Before launch, get a
> grown-up or legal adviser to check it.
>
> **Honest note.** Noor's repo has no app code yet. Every box below is unchecked
> until code and tests prove it.

## How to use this checklist

1. **For every feature:** go through sections 1 to 4. Tick each box or write "N/A" and say why.
2. **Before launch:** go through all sections, including the store rules.
3. **Pull request rule:** if a feature adds a risk to a child's privacy or safety, it is a blocker (see `docs/SECURITY.md`, section 6).

**Key ages**

| Rule | A "child" is |
|---|---|
| UK Children's Code and UK GDPR | Under 18 |
| US COPPA | Under 13 |

Noor is for ages 3 to 12, so all of these apply.

**Noor's simple rule:** collect nothing personal about a child, share nothing, show no ads, and put anything for adults behind a parent gate.

---

## 1. Data collection, minimisation and deletion

| ✓ | Check | Source |
|---|---|---|
| ☐ | The feature works without a child's name, birth date, photo, voice, location, contacts or email. | SECURITY.md T3; UK Children's Code standard 8 |
| ☐ | A nickname or avatar is used only if it is truly needed. | SECURITY.md T3 |
| ☐ | We keep a short list of every piece of data the feature stores, and why. | UK GDPR data minimisation; COPPA § 312.10 |
| ☐ | Data stays on the device where possible. Prefer no backend. | SECURITY.md T5, T12 |
| ☐ | Data is sent only over HTTPS, and anything sensitive uses the phone's secure storage. | SECURITY.md T5 |
| ☐ | We set a time limit for keeping each type of data, and delete it after that. No child data is kept forever. | UK GDPR storage limitation; COPPA § 312.10 |
| ☐ | There is one clear "delete all data" button in the parent area. It also deletes any server copy. | SECURITY.md T6; UK Children's Code standard 15 |
| ☐ | Parents can ask to see their child's data and to have it deleted. We answer within one month. | UK GDPR right to erasure; COPPA § 312.6 |
| ☐ | If Noor ever stores a child's religious learning linked to them, we flag it and get advice first, because religious belief is sensitive data under UK GDPR. | UK GDPR special category data (not yet checked in detail) |
| ☐ | No real children appear in screenshots, demos or the repo. | SECURITY.md T15 |

## 2. Contact between users

| ✓ | Check | Source |
|---|---|---|
| ☐ | No chat, comments, friend lists or messages between users. | SECURITY.md T1 |
| ☐ | No user names, photos or voices are shown to other users. | SECURITY.md T1 |
| ☐ | No upload of a child's free-text, photos, drawings or voice that others can see. | SECURITY.md T1; Apple 5.1.4 (lists chat, photos and drawings as personal information) |
| ☐ | If a social feature is ever planned, it needs a new security review first. An adult must act before a child can share personal information. | Google Play Families policy, requirement 7 (Social Apps & Features) |

## 3. Outside links and parent gates

| ✓ | Check | Source |
|---|---|---|
| ☐ | The child area has no links out of the app. | SECURITY.md T2; Apple 1.3 |
| ☐ | Any link, purchase, setting or account step sits behind a parent gate. | SECURITY.md T2, T7; Apple 1.3 |
| ☐ | The parent gate is an adult-level task (for example, a reading question for adults). | SECURITY.md T2; Apple kids page |
| ☐ | No in-app payments aimed at children. Any purchase area is behind the parent gate. | SECURITY.md T7; Apple 1.3 |
| ☐ | We remember that a parent gate is **not** the same as a parent's legal consent to collect data. | Apple 5.1.4 |
| ☐ | No links to websites that break store policies. | Google Play Families policy, common violations |

## 3b. Recommended grown-up gate for Noor

**Why.** Apple's Kids Category rule (App Review Guideline 1.3) says links out of the app, purchases and other distractions must sit behind a parental gate. The Children's Code wants high privacy by default (standard 7), no nudges (standard 13) and age-appropriate parental controls (standard 11). A parental gate is not the same as verifiable parental consent under COPPA. It only stops a child wandering into the grown-up area.

**Why this level.** The gate stops young children reaching grown-up screens by accident or by casual tapping. It is not a lock. A determined older child with a calculator may pass it. That is accepted because the grown-up area holds only settings, outside links and delete, and Noor has no purchases, chat or personal data. A harder question would shut out many adults. Before launch, try it with a small group of adults and, only with their parents' consent, a few 10 to 12-year-olds. Change the numbers if most children pass. This gate is deliberately not adult-level for ages 9 to 12. That is acceptable only while the grown-up area has no purchases and no outside links except Noor's own privacy notice. If in-app purchases, subscriptions or any other outside links are ever added, this becomes a blocker. The gate must then be replaced with a stronger check and reviewed again.

**What goes behind the gate.** Settings. Any outside link (including support, the website, social media and "rate this app"). Any purchase or subscription. "Delete all data". Anything for parents only.

**What stays outside the gate.** All learning content. Privacy is high by default, so the child area is safe without the gate.

**How the gate works.** One design for every age band, and for the home screen.
- Step 1, hold: the child-area "Grown-ups" button must be held for 3 seconds, with a ring that fills while held. When VoiceOver, TalkBack, Switch Control or Voice Control is on, activating the Grown-ups button opens the question straight away, with no hold. The question can be read aloud. Typed digits may be read back by the screen reader. Noor never speaks, shows or hints the answer.
- The Grown-ups button sits in a top corner (top-trailing) for every age band, away from the main buttons. Not bottom centre, where young children tap most.
- Step 2, question: then show a random multiplication, written in words. Use a two-digit number from 13 to 49 times a one-digit number from 6 to 9. For example: "Type the answer to thirty-eight times seven". No addition or subtraction questions. Make a new question each time. Never show, speak or hint the answer. Screen readers read the question only.
- Use an on-screen number pad inside the app, not the phone keyboard. No suggestions or autofill. Never log key presses.
- Wrong answers: after 3 wrong answers, close the gate and wait 60 seconds before it can be tried again. Show a calm line ("Please ask a grown-up to try again in a minute"), with no ticking countdown. Save the wait time on the device so closing and reopening the app does not skip it. The count of wrong answers is saved on the device with the wait. It carries across attempts and app restarts and resets only after a right answer or a finished wait. A wrong answer always brings a new question. If the device clock goes backwards, the wait starts again. Reinstalling skips the wait, but it also deletes all Noor's data, so nothing is gained. This is accepted as Low.
- Session: the gate opens the grown-up area only. Ask again after leaving the grown-up area or when the app goes into the background.
- Every grown-up screen checks the gate itself when it opens, so a deep link (for example `noor://grown-ups`) cannot skip it.
- No PIN in the first version. A 4-digit PIN can be guessed too quickly, so it is left out. If one is ever added, it needs at least 6 digits, a slow salted hash (for example PBKDF2 or Argon2) in secure storage, the same wait after wrong tries, and a new security review.
- The gate works offline and sends no data.
- The first-run age choice sits outside the gate. Changing the age band later is behind the gate.

A parental gate only stops young children wandering in. It is not parental consent, and a determined older child may still get past it.

**What the child sees.** A friendly line such as "This part is for grown-ups. Ask a grown-up to help." No pressure and no tricks to make them try again.

**Gate accessibility.**
- VoiceOver, TalkBack, Switch Control and Voice Control: activating the button opens the question with no hold.
- Number pad: every key has a clear accessibility label ("seven", "delete", "done"), large targets of at least 44 by 44 points, and good contrast. Typed digits may be read back, but the answer is never spoken or hinted.
- Languages: the question and messages are translated with the app's language. Numbers in words follow that language.
- Dyscalculia and other access needs: some grown-ups may not manage mental maths, so they need other routes. Deleting everything by uninstalling Noor (all data is on the device) and a project contact email are listed in the privacy notice and store listing. The gate never blocks a grown-up's right to delete.
- The wrong-answer line and the wait message are announced to screen readers.

**What 'Delete all data' clears.** It clears everything Noor keeps on the device: the age band, avatar choices, stars and progress, settings, downloaded or cached content, and local logs. Then Noor returns to first run. It keeps only the gate's 60-second wait time, so a reset cannot skip the wait. It works offline. It needs a second confirm screen ("This deletes everything on this device. It cannot be undone.") with a clear Cancel. No server copy exists today. If one is ever added, it must be deleted too.

**Delete outside the gate.** Grown-ups who cannot use the gate can delete everything by uninstalling Noor, because all data is kept on the device. The privacy notice and store listing must say this, and give a project contact email for help. It must never be a personal address.

**Design and test checks.**
- [ ] The "Grown-ups" button must be held for 3 seconds. When VoiceOver, TalkBack, Switch Control or Voice Control is on, activating it opens the question straight away, with no hold.
- [ ] With those tools on, the question can be read aloud. Typed digits may be read back. Noor never speaks, shows or hints the answer.
- [ ] Every number-pad key has a clear label ("seven", "delete", "done"), a target of at least 44 by 44 points, and good contrast.
- [ ] The question and messages follow the app's language. Numbers in words follow that language.
- [ ] Screen readers announce the wrong-answer line and the wait message.
- [ ] The Grown-ups button sits in a top corner (top-trailing), away from the main buttons. It is not at the bottom centre.
- [ ] The question uses a two-digit number from 13 to 49 times a one-digit number from 6 to 9. There is no addition or subtraction.
- [ ] A new question appears each time.
- [ ] The answer is never shown, spoken or hinted.
- [ ] The answer is entered on an on-screen number pad inside the app. There are no suggestions, autofill, or logged key presses.
- [ ] After 3 wrong answers, the 60-second wait still applies if the app is closed and opened again.
- [ ] The wrong-answer count is saved with the wait. It carries across attempts and restarts, and resets only after a right answer or a finished wait.
- [ ] A wrong answer always brings a new question.
- [ ] A deep link to each grown-up screen shows the gate.
- [ ] The first-run age choice sits outside the gate. Changing the age band later is behind the gate.
- [ ] Every outside link, purchase and setting opens only after the gate.
- [ ] The gate collects and sends no data.
- [ ] "Delete all data" clears the age band, avatar choices, stars and progress, settings, downloaded or cached content, and local logs, then returns to first run.
- [ ] "Delete all data" keeps the 60-second wait, so a reset cannot skip it.
- [ ] "Delete all data" shows a second confirm screen ("This deletes everything on this device. It cannot be undone.") with a clear Cancel.
- [ ] "Delete all data" works offline. If a server copy is ever added, that copy is deleted too.
- [ ] The privacy notice and store listing say that uninstalling Noor deletes everything, and they give a project contact email that is not a personal address.
- [ ] The gate does not block a grown-up's right to delete.

Sources: Apple App Review Guidelines 1.3 and 5.1.4 (https://developer.apple.com/app-store/review/guidelines/); ICO Children's Code standards 7, 11 and 13 (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/code-standards/).

## 4. Ads, tracking, analytics and third-party SDKs

| ✓ | Check | Source |
|---|---|---|
| ☐ | No ads at all. | SECURITY.md T4 |
| ☐ | No third-party analytics, ad networks or trackers. | SECURITY.md T4; Apple 1.3 and 5.1.4 |
| ☐ | Every SDK in the app is listed, with what data it collects. No SDK is used if its terms say it is not approved for child-directed services. | Google Play Families policy, requirements 4 and 5 |
| ☐ | No SDK sends device IDs (for example, the advertising ID, the iOS advertising identifier (IDFA) or an IP address), location, or anything that could identify a child. | Apple 1.3; Google Play Families policy, requirement 4; COPPA § 312.2 ("personal information" includes persistent identifiers) |
| ☐ | No profiling of children, and no behavioural or interest-based ads. | UK Children's Code standard 12; Google Play Families policy, Ads requirements |
| ☐ | Any crash report holds no personal data and is off unless a parent turns it on. | SECURITY.md T4 |
| ☐ | New libraries are checked for known problems and for being abandoned. | SECURITY.md T9 |

---

## 5. UK Children's Code: the 15 standards

Source: ICO, "Code standards". Noor's own status is in `docs/SECURITY.md`, section 4.

| ✓ | # | Standard | What it means for Noor |
|---|---|---|---|
| ☐ | 1 | Best interests of the child | A child's safety wins over any feature. |
| ☐ | 2 | Data protection impact assessments | Do a DPIA (see section 6). |
| ☐ | 3 | Age-appropriate application | Design for ages 3 to 12. Or, find out age safely; collecting age is itself data, so avoid it if we can. |
| ☐ | 4 | Transparency | Short, clear privacy words for children, plus a notice for parents. |
| ☐ | 5 | Detrimental use of data | Never use data in ways that harm a child. |
| ☐ | 6 | Policies and community standards | Follow what our own privacy notice says. |
| ☐ | 7 | Default settings | Highest privacy by default. |
| ☐ | 8 | Data minimisation | Collect and keep only what is needed. |
| ☐ | 9 | Data sharing | Do not share children's data with anyone. |
| ☐ | 10 | Geolocation | No location at all. |
| ☐ | 11 | Parental controls | If parents can see a child's activity, tell the child in simple words. |
| ☐ | 12 | Profiling | No profiling. |
| ☐ | 13 | Nudge techniques | No tricks to make children give data, lower privacy, or stay longer. |
| ☐ | 14 | Connected toys and devices | Not used in Noor. |
| ☐ | 15 | Online tools | Easy ways to delete data and report concerns. |

**Extra UK law:** the Data (Use and Access) Act 2025 received Royal Assent on 19 June 2025. Section 81 adds a rule to UK GDPR Article 25. It was not in force at Royal Assent. It came into force on 5 February 2026. Source: https://www.legislation.gov.uk/ukpga/2025/18 When designing an online service likely to be accessed by children, we must think about "children's higher protection matters": how best to protect and support children, and that children may be less aware of data risks and have different needs at different ages.

## 6. UK GDPR basics

| ✓ | Check | Source |
|---|---|---|
| ☐ | **Lawful basis:** for any personal data we collect, we write down which lawful basis we use (for example, consent or legitimate interests). | ICO, "How do the lawful bases apply to children's personal information?" |
| ☐ | **Consent from under-13s:** Noor is offered directly to children, so if we rely on consent, under-13s need consent from a person with parental responsibility. We must make reasonable efforts to check this. | Same ICO page (UK GDPR Article 8) |
| ☐ | **DPIA:** we write a data protection impact assessment before launch, and again for big changes. The ICO lists online services offered directly to children as needing one. | ICO Children's Code, standard 2 |
| ☐ | **DPIA content:** it covers the age range, parental controls, nudges, profiling, special category data and security measures, and checks each Children's Code standard. | ICO Children's Code, standard 2 |
| ☐ | **Privacy notice for parents** includes: who we are and how to contact us, what we collect, why, the lawful basis, who we share with, how long we keep it, people's rights, and the right to complain to the ICO. | ICO, "Right to be informed" |
| ☐ | **Contact details in the notice:** use a contact route that does not reveal Edhita's home address or phone number. | House rule |
| ☐ | **Child-friendly wording:** the notice is short, easy to find, and in words a child can understand. We also give small "just in time" explanations when a data use starts. | ICO Children's Code, standard 4 |
| ☐ | **Rights:** children (or their parents) can ask to see, correct or delete data. Requests are answered within one month. | ICO, "Right to erasure" |

## 7. US COPPA (16 CFR Part 312)

COPPA covers children under 13. Noor is for ages 3 to 12, so it applies if Noor is used by children in the US. The 2025 amendments took effect on 23 June 2025, with a compliance date of 22 April 2026 for most provisions. They are in force now.

| ✓ | Check | Source |
|---|---|---|
| ☐ | We know that "personal information" includes a child's photo, video or voice, persistent identifiers (such as IP address or device ID), location, and biometric identifiers. | § 312.2 |
| ☐ | **Verifiable parental consent** is got before collecting, using or sharing any personal information from a child. | § 312.3(b); § 312.5(a) |
| ☐ | If Noor collects no personal information from children, we record that, so we can show why consent is not needed. | § 312.5(a) (our reading) |
| ☐ | **Direct notice to parents:** if we collect personal information, we tell the parent directly what we collect, use and share. | § 312.4(b), (c) |
| ☐ | **Online notice:** the full privacy notice is shown inside the app as a plain text screen, with no outside links. It can be reached from the first-run screen and from About without the gate. The web link to the notice stays behind the gate and on the store listings. Before submission, someone with app store knowledge should confirm this meets Apple 5.1.1(i) and the Kids rule 1.3. If Noor collects no personal information from children, check whether COPPA's notice rules apply at all; the privacy notice is still needed for the stores. | § 312.4(d) |
| ☐ | **Retention:** a written data retention policy, and no keeping child data forever. It is included in the online notice. | § 312.10; § 312.4(d)(2) |
| ☐ | **Parent rights:** a parent can review their child's data and ask for it to be deleted. | § 312.6 |
| ☐ | **No forcing:** we do not make a child give more data than needed to join in an activity. | § 312.3(d) |
| ☐ | **Security:** a written information security program, with risks checked at least once a year. We check service providers before they handle child data. | § 312.8 |

## 8. Apple App Store: Kids Category

| ✓ | Check | Source |
|---|---|---|
| ☐ | No links out of the app, purchases or other distractions for kids, unless in an area behind a parental gate. | Guideline 1.3 |
| ☐ | No personally identifiable information or device information sent to third parties. | Guideline 1.3 |
| ☐ | No third-party analytics or third-party advertising. (Apple allows limited exceptions; Noor will not use them.) | Guidelines 1.3 and 5.1.4(a) |
| ☐ | A privacy policy is included if the app is in the Kids Category or can collect or share personal information from a minor. | Guideline 5.1.4(b) |
| ☐ | We keep following the Kids Category rules in later updates, even if we leave the category. | Guideline 1.3 |
| ☐ | In App Store Connect, we pick an age band: 5 and under, 6 to 8, or 9 to 11. Noor covers all three, so we need to decide. | Apple kids page |
| ☐ | For pre-literate children, we consider a voiceover prompt telling them to ask a parent. | Apple kids page |

## 9. Google Play: Families policy

Note: Google's older "Designed for Families" programme was folded into the Google Play Families policy in November 2022. The current name is "Google Play Families Policies".

| ✓ | Check | Source |
|---|---|---|
| ☐ | We pick the right target age groups in Play Console, before publishing. | Families Policies, Play Console Requirements |
| ☐ | Content that children can see is appropriate for children. | Families policy requirement 1 |
| ☐ | The privacy policy matches what the app really does. | Families Policies, Policy Summary |
| ☐ | We fill in the Data safety section and content rating questionnaire truthfully. | Families policy requirement 3 |
| ☐ | We disclose any personal or sensitive data collected from children, including through SDKs. | Families policy requirement 4 |
| ☐ | We do not send device IDs (such as AAID, IMEI or MAC) from children. | Families policy requirement 4 |
| ☐ | No location permission, and no precise location collected. | Families policy requirement 4 |
| ☐ | No APIs or SDKs whose terms say they are not approved for child-directed services. | Families policy requirement 5 |
| ☐ | No social features. If added, an adult must act first. | Families policy requirement 7 |
| ☐ | **Ads SDKs:** if ads were ever shown to children, only Families Self-Certified Ads SDK versions could be used, and no personalised ads. **Noor has no ads**, so we avoid this. | Families Policies, Ads SDKs |
| ☐ | We follow COPPA, GDPR and other laws, including for SDKs. | Families policy requirement 8 |

---

## 10. Before-launch summary

| ✓ | Must be done before launch | Where |
|---|---|---|
| ☐ | DPIA written | Section 6 |
| ☐ | Privacy notice for parents, plus child-friendly wording | Section 6 |
| ☐ | Retention and deletion rules written down | Sections 1 and 7 |
| ☐ | List of all SDKs and what data they collect | Section 4 |
| ☐ | Parent gate tried with adults and, only with their parents' consent, a few 10 to 12-year-olds. Change the numbers if most children pass. | Section 3b |
| ☐ | Threat model `docs/SECURITY.md` updated | SECURITY.md |

---

## Sources

Opened and checked for this draft:

- ICO, Code standards (the 15 standards): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/code-standards
- ICO, Children's Code standard 2 (DPIAs): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/2-data-protection-impact-assessments/
- ICO, Children's Code standard 4 (Transparency): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/4-transparency/ (seen in search results)
- ICO, Children and the UK GDPR (updated 15 May 2026 for the DUAA): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr
- ICO, How do the lawful bases apply to children's personal information?: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/how-do-the-lawful-bases-apply-to-children-s-personal-information/ (seen in search results)
- ICO, Right to be informed: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/
- ICO, Right to erasure: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/
- ICO, A guide to the data protection principles: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles
- Data (Use and Access) Act 2025 (Royal Assent 19 June 2025; section 81 in force 5 February 2026): https://www.legislation.gov.uk/ukpga/2025/18
- eCFR, 16 CFR 312.2 Definitions: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.2
- eCFR, 16 CFR 312.3: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.3
- eCFR, 16 CFR 312.4 Notice: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.4
- eCFR, 16 CFR 312.5 Parental consent: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.5
- eCFR, 16 CFR 312.6 Right of parent to review: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.6
- eCFR, 16 CFR 312.8 Security: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.8
- eCFR, 16 CFR 312.10 Data retention and deletion: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.10
- Federal Register, 2025 COPPA Rule amendments (dates): https://www.federalregister.gov/documents/full_text/html/2025/04/22/2025-05904.html (seen in search results)
- Apple, App Review Guidelines (last updated 16 October 2026), 1.3 and 5.1.4: https://developer.apple.com/app-store/review/guidelines/
- Apple, Design safe and age-appropriate experiences (parental gates, age bands): https://developer.apple.com/kids/
- Google Play Families Policies: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en
- Google Play Families Self-Certified Ads SDK Policy: https://support.google.com/googleplay/android-developer/answer/12918983?hl=en
- Google Android Developers Blog (Nov 2022, Designed for Families change): https://android-developers.googleblog.com/2022/11/helping-kids-and-families-find-high-quality-apps-for-kids.html (seen in search results only)

## Things still to check

- **Religious data:** whether saving a child's religious learning as a profile counts as "special category data" under UK GDPR. Not checked in detail.
- **DUAA 2025:** section 81's Royal Assent (19 June 2025) and in-force date (5 February 2026) were checked on the Act page. Other DUAA changes may affect privacy notices and erasure. Some ICO pages say they are "under review" because of the DUAA.
- **Designed for Families:** the 2022 change was seen in search results only; I did not open the blog post.
