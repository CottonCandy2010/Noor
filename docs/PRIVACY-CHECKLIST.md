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

**What goes behind the gate.** Settings. Any outside link (including support, the website, social media and "rate this app"). Any purchase or subscription. "Delete all data". Anything for parents only.

**What stays outside the gate.** All learning content. Privacy is high by default, so the child area is safe without the gate.

**How the gate works.**
- A small "Grown-ups" button in a corner of the home screen, away from the main buttons. It is plain, not bright or animated, so children are not tempted to tap it.
- Tapping it opens a short task a young child cannot easily do but an adult can. Recommended: a sum written in words, typed as a number. For example: "Type the answer to forty-two minus seventeen". Make a new random question each time.
- Do not show the answer, read the answer aloud, or give hints. Screen-reader labels should read the question, never the answer.
- After 3 wrong answers, go back to the home screen with a calm message. No timers, no countdowns, no scary wording.
- Ask again every time someone opens the grown-up area, and after the app has been in the background. Do not "remember" the gate for long.
- Optional later: let a parent set a 4-digit PIN once they are past the gate. Store only a hash of it in the phone's secure storage (Keychain on iOS, Keystore on Android). Never send it anywhere.
- The gate works fully offline and sends no data.

**What the child sees.** A friendly line such as "This part is for grown-ups. Ask a grown-up to help." No pressure and no tricks to make them try again.

**Design and test checks.**
- [ ] Every outside link, purchase and setting opens only after the gate.
- [ ] A new question appears each time.
- [ ] The answer is never shown, spoken or hinted.
- [ ] The gate resets after the app goes into the background.
- [ ] The gate collects and sends no data.
- [ ] The "Grown-ups" button is easy for adults to find but not eye-catching for children.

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

**Extra UK law:** the Data (Use and Access) Act 2025 added a rule to UK GDPR Article 25 (in force from 5 February 2026). When designing an online service likely to be accessed by children, we must think about "children's higher protection matters": how best to protect and support children, and that children may be less aware of data risks and have different needs at different ages.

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
| ☐ | **Online notice:** a clear, labelled link to a children's privacy notice on the home screen, and wherever data is collected. | § 312.4(d) |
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
| ☐ | Parent gate tested by a young child (it should stop them) | Section 3 |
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
- Data (Use and Access) Act 2025, section 81: https://www.legislation.gov.uk/ukpga/2025/18/section-81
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
- **DUAA 2025:** I checked section 81 only. Other DUAA changes may affect privacy notices and erasure. Some ICO pages say they are "under review" because of the DUAA.
- **Designed for Families:** the 2022 change was seen in search results only; I did not open the blog post.
