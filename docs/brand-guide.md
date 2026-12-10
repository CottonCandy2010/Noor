# Noor brand guide

Version 1, 10 December 2026. Status: draft, waiting for Edhita's approval.

Source of truth: this guide (`docs/brand-guide.md`) and [`docs/design-tokens.json`](design-tokens.json). Design notes are kept in the team's private workspace.

For coders: the same values are in [`docs/design-tokens.json`](design-tokens.json), ready to import.

---

## 1. Brand

**Noor** is an Islamic learning app for children aged 3 to 12.

**Logo:** a deep indigo rounded square. Inside it is a gold Arabic letter **ن** (noon) with a glowing cream-gold star above it. This is the bottom-right icon on Edhita's logo sheet. Edhita chose it because the other three ideas (lantern, crescent and star, eight-point star) felt too generic.

The logo image is on the Notion Design System page. It is not in this repo yet (see Open items).

**Main colour rule: blue/indigo and gold. Never green in the UI.** The main competitors are green.

---

## 2. Colours

**Measured from the logo** means sampled from the logo pixels. **Derived** means mixed from a measured colour with white or black.

### Brand palette

| Name | Hex | Source | Use |
| --- | --- | --- | --- |
| Primary Indigo | `#242C79` | Measured (point samples `#242C79` and `#29307B`) | Brand colour, primary buttons, headers, icon tiles |
| Pressed Indigo | `#191F55` | Derived (indigo darkened 30%) | Pressed state of indigo buttons |
| Lighter Indigo Tint | `#E5E6EF` | Derived (indigo 12% + white) | Cards, selected chips, soft panels |
| Mid Indigo Tint | `#D3D5E4` | Derived (indigo 20% + white) | Secondary button fill, dividers |
| Gold | `#FED14B` | Measured (point sample of the ن) | Accent, stars, rewards, highlights on indigo |
| Deep Gold | `#F8B830` | Measured (shaded edge of the ن) | Gold shading, gold borders on light backgrounds |
| Star Glow Cream | `#FEFAC2` | Measured (star glow; also `#FDFACD`) | Glow effects, soft highlights |
| Off-white Background | `#FFFEF0` | Derived (glow cream 25% + white) | App background |
| Dark Text | `#101436` | Derived (indigo darkened 55%) | Body text on light backgrounds |

### Semantic colours (not green)

| Meaning | Background | Text / icon | Why |
| --- | --- | --- | --- |
| Success | `#CFEAF7` (teal-blue, derived) | `#0E4F6E` (deep teal-blue) | Many apps use green for "correct". We use a teal-**blue** so we never look green and stay in the blue family. Always pair it with a tick icon and a sound, never colour alone. |
| Warning / try again | `#FFF1C9` (soft amber, derived) | Indigo `#242C79` | Soft gold-amber stays on brand. Keep wording kind, e.g. "Nearly! Try again." |
| Error | `#FBDCE4` (light rose, derived) | `#8E1E45` (deep rose) | Rose is clearly different from gold and from green. Use it rarely for children. Prefer gentle wording. |
| Danger action | `#8E1E45` (deep rose fill) | White `#FFFFFF` | For a destructive action only, such as delete. White on this fill is 8.67:1 (AAA). Always pair it with words, never colour alone. |
| Disabled | `#C9CAD3` (grey, derived) | Dark Text `#101436` | Neutral, no brand colour, so it looks inactive. |

### Contrast (WCAG)

Checked with code (WCAG contrast formula). AA for normal text is 4.5:1. AAA is 7:1. Large text and UI shapes need 3:1.

| Pair | Ratio | Result |
| --- | --- | --- |
| Dark Text `#101436` on Off-white `#FFFEF0` | 17.60:1 | AAA, body text OK |
| Indigo `#242C79` on Off-white `#FFFEF0` | 12.09:1 | AAA, body text OK |
| Gold `#FED14B` on Indigo `#242C79` | 8.44:1 | AAA |
| Star Glow Cream `#FEFAC2` on Indigo `#242C79` | 11.49:1 | AAA |
| Deep Gold `#F8B830` on Indigo `#242C79` | 6.95:1 | AA |
| White on Indigo `#242C79` | 12.27:1 | AAA |
| Indigo `#242C79` on Gold `#FED14B` (gold button with indigo text) | 8.44:1 | AAA |
| Dark Text `#101436` on Lighter Indigo Tint `#E5E6EF` | 14.38:1 | AAA |
| Indigo `#242C79` on Lighter Indigo Tint `#E5E6EF` | 9.87:1 | AAA |
| White on Pressed Indigo `#191F55` | 15.35:1 | AAA |
| Deep teal `#0E4F6E` on Success `#CFEAF7` | 7.10:1 | AAA |
| Deep rose `#8E1E45` on Error `#FBDCE4` | 6.80:1 | AA |
| White on Deep rose `#8E1E45` (danger button) | 8.67:1 | AAA |
| Indigo `#242C79` on Warning `#FFF1C9` | 10.91:1 | AAA |
| Dark Text `#101436` on Disabled `#C9CAD3` | 10.95:1 | AAA |
| **Fails:** White on Gold `#FED14B` | 1.45:1 | Fail, do not use |
| **Fails:** Gold `#FED14B` on Off-white `#FFFEF0` | 1.43:1 | Fail, never use gold for text on light backgrounds |
| **Fails:** Deep Gold `#F8B830` on Off-white `#FFFEF0` | 1.74:1 | Fail for text |
| **Fails:** White on Disabled `#C9CAD3` | 1.63:1 | Fail |

**Gold rule:** gold is only for text or icons on indigo, or as a fill behind indigo text. Never put gold text on white or cream.

---

## 3. Fonts

All picks are free on Google Fonts under the **SIL Open Font Licence (OFL)**, checked in the Google Fonts GitHub metadata.

| Font | Licence | Scripts (from metadata) | Role |
| --- | --- | --- | --- |
| **Baloo Bhaijaan 2** | OFL | Arabic, Latin, Latin-ext | **Headings, buttons and Arabic text.** Rounded and playful. |
| **Nunito** | OFL | Latin, Latin-ext, Cyrillic, Vietnamese (no Arabic listed) | **Latin body text.** Rounded and child-friendly. |
| **Noto Naskh Arabic** | OFL | Arabic, Latin | Longer Arabic reading text and Qur'an-style text for ages 9-12. |
| Noto Sans Arabic | OFL | Arabic, Latin | Alternative plain Arabic sans. |

**Not verified:** how each font looks side by side, and how well each one shows Arabic vowel marks (harakat). Test this with real words before building.

### Text sizes by age group

| Age | Body | Heading | Button label | Notes |
| --- | --- | --- | --- | --- |
| 3-5 | 24px min (almost no text) | 36px | 28px | Pictures and audio first. Every text has audio. |
| 6-8 | 20px min | 32px | 24px | Short words. |
| 9-12 | 18px min | 28px | 20px | More reading allowed. |

Absolute minimum anywhere: **18px**.

Arabic text should be about 10-20% bigger than Latin text at the same role, because Arabic letters look smaller. (Suggestion, not tested.)

---

## 4. Buttons

| Type | Look | Default | Pressed | Disabled | Loading |
| --- | --- | --- | --- | --- | --- |
| **Primary** | Indigo fill, white or gold label, fully rounded pill shape | Indigo `#242C79` | Pressed Indigo `#191F55`, shrinks slightly | Grey `#C9CAD3` with Dark Text | Spinner or three pulsing gold stars, tap ignored |
| **Secondary** | Mid Indigo Tint fill, indigo outline 2px, indigo label | `#D3D5E4` | Lighter Indigo Tint `#E5E6EF` | Grey fill, grey outline | Small spinner |
| **Reward / gold** | Gold fill `#FED14B`, indigo label | Gold | Deep Gold `#F8B830` | Grey | Spinner |
| **Danger** | Deep rose fill `#8E1E45`, white label, pill shape | Deep rose | Same fill, shrinks slightly | Grey `#C9CAD3` with Dark Text | Spinner, tap ignored |
| **Icon / audio button** | Round indigo circle with gold speaker icon | Indigo | Pressed Indigo, soft gold glow | Grey | Sound waves animate while playing |

### Button sizes (tap targets)

| Age | Minimum tap target | Main button height |
| --- | --- | --- |
| 3-5 | 72px | 88px |
| 6-8 | 56px | 64px |
| 9-12 | 48px | 56px |

- No tap target is ever smaller than **48px**.
- Leave at least 8px gap between buttons.
- Focus state (keyboard / switch access): 3px gold outline with 2px gap.

---

## 5. Icons

- Style: rounded shapes, soft edges, like the logo. No sharp corners.
- Colours: gold on indigo, or indigo on light tint. Never green.
- A soft cream-gold glow is allowed for special or reward icons, like the star in the logo.
- Simple and bold so small children can recognise them.
- Sizes: 48px minimum touch area; icon art itself 32-40px (bigger for 3-5).
- For ages 3-5, every icon has an audio label. For 6-8, an audio label is recommended.
- Give every icon a screen-reader label.
- Original art only. No copyrighted characters, logos or clip art.

---

## 6. Age groups

| Age | How they use it | Design |
| --- | --- | --- |
| 3-5 | Pictures and audio, almost no text | Huge buttons (72px+), one task per screen, spoken instructions, big rewards |
| 6-8 | Short words, clear icons, rewards | Medium buttons (56px+), short labels, stars and badges, audio on tap |
| 9-12 | More reading, progress and challenge | Smaller buttons (48px+), progress bars, levels, quizzes, longer text |

---

## 7. Avatars

**Style:** layered paper-doll characters, soft pastel hand-painted.

**Layers:** one base body plus layers for skin tone, hair, headwear, top, bottom and accessories. Each layer has 3-6 options. Art is made in ChatGPT and assembled in Canva.

| Layer | Current assets (from Notion) | Status | Still needed |
| --- | --- | --- | --- |
| Base body | Bald child, white long-sleeve top and leggings | Made (1) | More skin tones so the body comes in 3-6 skin tones |
| Skin tone | Only the base body's skin tone | Gap | 3-6 skin tones |
| Hair | Short side-swept brown; long brown; bob-length brown | Made (3) | Optional: other hair colours, curly style |
| Headwear | Cream kufi with gold eight-point star band; white knitted kufi with blue band; lilac hijab | Made (3) | Optional: more hijab colours (indigo, gold) |
| Top | Light green kurta / shalwar kameez with cream embroidery; light green sheer dupatta | Made | Indigo, gold and other colour variants (recommended) |
| Bottom | Light green shalwar trousers | Made (1) | Indigo, cream or other colour trousers |
| Accessories | None | Gap | 3-6 accessories |

Skin tones, hoodie, accessories and non-green clothing variants are still to be made.

**Flag:** three clothing pieces are light green (dupatta, kurta, shalwar trousers). Avatar clothing can stay varied, because clothes are not the app's look. But the **UI (buttons, backgrounds, icons, progress bars) must never be green**. **Recommendation:** add indigo, gold and other colour variants of these clothes.

---

## 8. Screen spec template

Copy this for every screen. Attach the spec to the GitHub issue before Coder starts. Check finished screens against the spec.

1. **Purpose:** what the screen is for, and which age group.
2. **Layout:** where things sit (top, middle, bottom), portrait or landscape.
3. **Components:** the buttons, cards, icons and other parts of the screen.
4. **Colours:** names and hex from this guide.
5. **Text sizes:** by age group, from the fonts table.
6. **States:**
   - Empty: what shows when there is nothing yet.
   - Loading: spinner or pulsing stars.
   - Error: kind message, deep rose, with a retry button.
   - Success: teal-blue with tick and sound.
7. **Tap actions:** what happens on each tap.
8. **Accessibility:** 48px+ tap targets, contrast checked, audio alternatives, screen-reader labels.

---

## 9. Rules

1. **Blue/indigo and gold. Never green in the UI** (buttons, backgrounds, icons, progress bars). The main competitors are green.
2. **No gold text on light backgrounds.** Gold is only for text or icons on indigo, or a fill behind indigo text.
3. **No copyrighted characters, logos or art.** Original art only.
4. **No dark patterns that push children to keep tapping or buy things.** No fake timers, no pressure to pay, no endless auto-play.
5. **Never use colour alone** for success, warning or error. Add an icon, and a sound where it helps.
6. **Tap targets at least 48px**, bigger for younger children.
7. Simple words, short sentences, British spelling.

---

## 10. Open items

- Edhita to approve this guide.
- Add the logo image to the repo (`docs/assets/logo-noon.png`). This pull request adds text files only.
- Test the Arabic fonts with harakat before building.
- Make skin tones, hoodie, accessories and indigo/gold clothing variants for the avatars.

---

## Note for Expo (proposed stack, not yet approved)

- The sizes above are in px as written on the Notion page. In React Native, style sizes are in density-independent points, so use the same numbers.
- For Expo, the three fonts are on Google Fonts and can be loaded with the matching `@expo-google-fonts/*` packages. Check the package names when the stack is approved.
- Import `docs/design-tokens.json` to use the colours, fonts, text sizes and tap targets in code.
