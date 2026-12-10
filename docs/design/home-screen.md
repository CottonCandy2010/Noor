# Home screen spec (ages 3-12)

- **Issue:** #7 "Home screen design for ages 3-12"
- **Status:** Draft for Edhita's approval. Coder must not start until she approves.
- **Author:** UI/UX Designer, Noor. **Date:** 10 Dec 2026.
- **Brand source:** Notion "Noor Design System" (indigo and gold from the ن logo, never green).
- **Mockups:** `docs/design/mockups/` (see section 14).
- **Grown-up gate source:** `docs/PRIVACY-CHECKLIST.md` section 3b "Recommended grown-up gate for Noor" (PR #16, branch `docs/privacy-checklist`). In this spec it is called **PR #16 §3b**.
- **Stack note:** Expo (React Native, TypeScript) is proposed and not yet approved. This spec works in any stack.

Words marked **[PLACEHOLDER]** are not in the repo, the issues or Notion. They are my best guess. The Project Manager (PM) must confirm them before Coder builds.

---

## 1. Purpose

The home screen is the first screen a child sees after set-up. It does three jobs:

1. Say hello and show the child's own avatar (issue #7 asks for this).
2. Let a child reach the main parts of Noor in one tap, with big buttons.
3. Give a grown-up a safe way to reach settings.

It has no outside links, no ads, no sign-up and no shop (issue #7).

## 2. What the home screen links to

Only one destination is confirmed in the repo and issues.

| Button | Goes to | Status |
|---|---|---|
| Me / My avatar | Paper-doll avatar builder (issue #8) | Confirmed |
| Learn | Lessons | **[PLACEHOLDER]** name and screen. PM to confirm what lessons exist. |
| Play | Games | **[PLACEHOLDER]** PM to confirm if games are in scope. |
| Listen | Audio (for example duas, nasheeds, stories) | **[PLACEHOLDER]** PM to confirm. Check that all audio is original or properly licensed. |
| Grown-ups (padlock) | Grown-up gate (3-second hold, then a worded multiplication, section 9.6), then the Grown-ups area (section 9.7): change age band, sound on/off, **Reset Noor on this device** | Gate is the Security Analyst's final gate (section 9.6). Other contents are **[PLACEHOLDER]**. No outside links allowed. |
| Stars | A star count shown on home (6-8 and 9-12) | **[PLACEHOLDER]** needs a reward system. PM to confirm. |
| Optional challenge (9-12) | A challenge screen | **[PLACEHOLDER]** PM to confirm. |

If PM removes a placeholder, the layout still works. Remove the tile and the grid re-flows (see section 12).

Prayer times, Qibla and Qur'an features are **not** in the repo or issues, so they are not on this screen.

## 3. Big decision: how one home screen serves three age groups

### Option A: one layout that adapts to the age band
One home screen. The same four destinations, in the same places and colours. Size, text, rewards and detail change by age band (3-5, 6-8, 9-12).
- **Pros:** one set of code and tests. Learning to use Noor carries over as a child grows. Brother and sister can share a device. Easy to keep brand-consistent.
- **Cons:** the three bands look quite different, so it needs careful building. The age band must be known.

### Option B: three separate home screens
Three screens, each built from scratch for its age.
- **Pros:** each can be perfect for its age.
- **Cons:** three times the build, test and fix work. Designs drift apart. Hard to keep up with before the App Store launch.

### Option C: one layout plus a "simple / full" switch
One screen with a switch between a simple view and a full view.
- **Pros:** very little build work.
- **Cons:** only two modes for three age groups. A 4-year-old can tap the switch by accident. A switch that a child can flip is a poor control.

### Recommendation: Option A
Option A gives the best result for the least work. Three bands is only a size and detail change, not three apps. It also keeps the home screen the same "place" as children grow.

**How the age band is chosen:** a grown-up picks it once on first run (section 9). We do **not** ask for a birthday or name. The choice is stored on the device only. A grown-up can change it in the Grown-ups area. This keeps to the privacy rules (no data collection).

## 4. Layout (390 x 844 phone; scale up on bigger phones and tablets)

Common to every band:
- Background Off-white `#FFFEF0`, with a soft Star Glow `#FEFAC2` glow at the top left.
- The child's avatar is shown top left, in a round frame with an indigo ring.
- A **Read this screen aloud** button in the header reads the whole screen out loud (section 4A).
- The four destinations are always in the same order: **Avatar, Learn, Play, Listen**.
- The **Grown-ups padlock** is in the **top-trailing corner** for every age band, including 3-5. It is small and plain. It needs a **3-second hold**; a tap does nothing (section 9.6).
- Keep the safe areas (about 47px top and 34px bottom on a modern iPhone).

### 4.1 Ages 3-5: pictures and audio
Goal: no reading needed.
- **Header (y 61-149):** avatar 88px, then "Salaam!" (36px) with the Arabic below it. "Read this screen aloud" button, 56px, then the 48px padlock in the top-trailing corner. The greeting is 32px so it fits beside them.
- **Grid (y 176-696):** 2 x 2 big tiles, each **167 x 252px**, 16px gap, 20px side margin. Each tile has a **112px picture**, a one-word label (28px) and the Arabic word (24px).
- **Tile colours:** a chess-board pattern. Avatar and Listen are gold tiles with an indigo 4px outline. Learn and Play are indigo tiles with gold pictures.
- **Padlock:** in the top-trailing corner (see above). There is nothing at the bottom of the screen.
- **No** star counter, no progress bars, no numbers.
- A **tile audio badge** (speech bubble with a play triangle) in the top-trailing corner of each tile shows "this tile talks". It is not a separate button (section 4A).

### 4.2 Ages 6-8: short words, clear icons, rewards
- **Header (y 61-133):** avatar 72px, "Salaam!" (32px), "What shall we do?" (20px), a 56px "Read this screen aloud" button, then the 48px padlock in the top-trailing corner.
- **Star banner (y 152-240):** indigo card, 350 x 88px, with a gold star and "12 stars" (32px) and "Stars you have earned" (18px). *The number is sample data.*
- **Grid (y 262-638):** 2 x 2 tiles, each **167 x 176px**. A 72px icon, a label (24px) and a short word (20px): "Dress up", "New words", "Fun games", "Hear it" **[PLACEHOLDER words]**.
- **Bottom:** nothing. The old "Hear this page" button is removed, because the header button does the same job.

### 4.3 Ages 9-12: more reading, progress, challenge
- **Header (y 59-119):** avatar 60px, "Salaam!" (28px), "Pick something to explore." (18px), a 48px "Read this screen aloud" button, then the 48px padlock in the top-trailing corner. The subtitle wraps onto two lines so it does not run under the buttons.
- **Progress card (y 136-248):** indigo card with a star count, a progress bar to the next badge, and "12 more for your next badge" **[PLACEHOLDER: badges]**.
- **Four rows (y 264-716):** each 350 x 104px on a tint card. Left: a 64px indigo icon tile. Then a title (22px), a one-line description (18px), a progress bar and "3 of 8" **[PLACEHOLDER numbers]**. A chevron on the right.
- **Optional challenge (y 728-808):** gold card with an indigo outline. It says "Optional" and "No timer". A "Try it" button (48px high) **[PLACEHOLDER]**.

## 4A. Three sound icons (so they cannot be confused)

The old mockups used the **same speaker icon** for different jobs. There are now **three separate icons**, each with its own shape, name and place.

| # | Name | What it does | How it looks | Where it goes | Screen-reader label |
|---|---|---|---|---|---|
| 1 | **Tile audio badge** | Says the name of **one tile** (for example "Learn"). It is a **sign only**, not a separate button. Tapping anywhere on the tile, including the badge, opens the tile and plays its name. | A **speech bubble** with a **play triangle** inside. 48px circle. On a gold tile: indigo circle with a gold bubble. On an indigo tile: cream circle with an indigo bubble. | Top-trailing corner **inside each of the four big tiles**, ages 3-5 only. | Not read on its own. The tile label covers it: "Learn. Button. Plays the word Learn." |
| 2 | **Read this screen aloud** | Reads the **whole home screen** out loud: the greeting, then the four tile names. Tap again to stop. It never loops. | A **page with three lines of text** and **two sound waves** on the right. Round **indigo** button with a gold icon. | Header, just to the **left of the padlock** (to the right in Arabic). All age bands. | "Read this screen aloud. Button." While playing: "Stop reading. Button." |
| 3 | **Sound on/off** | Turns **all app sound** on or off. It is a setting. | A **speaker inside a circle outline**. **On:** two sound waves. **Off:** a cross (X) over the waves. Indigo icon on a light row. The state is also written in words: "Sound: on" / "Sound: off". | Only in the **Grown-ups area** (section 9.7), behind the gate. It is **not** on the home screen. | "Sound. On. Switch." / "Sound. Off. Switch." |

**Rules:**
- The plain speaker-with-waves icon is used **only** inside icon 3. Icons 1 and 2 do not use it.
- Icon 1 is never a separate tap target, so a child cannot tap a small badge by mistake.
- The **Listen tile** has a speaker picture as its **tile picture**. That is the picture for the Listen section, not a sound control. It has no circle and no bubble.
- Icon sizes: tile badge 48px circle; read-aloud button 56px (3-5 and 6-8) and 48px (9-12).
- Removed: the 6-8 bottom "Hear this page" button. It did the same job as icon 2.

**Mockups updated:** `home-3-5.png`, `home-6-8.png`, `home-9-12.png` and `home-states.png` (error, empty and success panels).

## 5. Components

| Component | Used in | Notes |
|---|---|---|
| `BigTile` | all bands | Props: icon, label, Arabic label, colour (`indigo` or `gold`), size (`xl` 3-5, `l` 6-8), `onPress`, `audio`. Pressed: shrinks to 96% and goes Pressed Indigo `#191F55` (gold tiles go Deep Gold `#F8B830`). |
| `AvatarBadge` | all bands | Round, shows the saved paper-doll avatar. If none saved, shows the **default avatar** (section 9). Tap goes to the avatar builder. |
| `ReadAloudButton` | all bands, header | Round indigo, gold "page with sound waves" icon. Reads the whole screen. Section 4A. |
| `TileAudioBadge` | 3-5 tiles | Speech bubble with a play triangle, in the tile corner. A sign only. Section 4A. |
| `SoundToggle` | Grown-ups area | Speaker in a circle outline; waves = on, cross = off, plus the words "Sound: on/off". Section 4A. |
| `StarBanner` | 6-8 | Gold star and count. Count only ever goes up. |
| `ProgressCard` | 9-12 | Star count and a bar. |
| `SectionRow` | 9-12 | Icon tile, title, one-line text, progress bar, chevron. |
| `ChallengeCard` | 9-12 | Optional. Never has a timer. |
| `GrownUpsButton` | all bands, top-trailing corner | Small plain padlock. Needs a 3-second hold. Section 9.6. |
| `GrownUpGate` | after a 3-second hold | Worded multiplication, answer box, in-app number pad, **Check**, **Back**. Section 9.6. |
| `GrownUpsArea` | after the gate | Settings list with **Reset Noor on this device**. Section 9.7. |
| `DangerButton` | reset confirm | Deep rose fill `#8E1E45`, white label, pill shape. Used only for the reset action. |
| `ConfirmDialog` | reset | Heading, what will be cleared, **Cancel** (default focus) and the danger button. |
| `StatusBanner` | states | Rose (error) or teal-blue (success). Always has an icon and words. |
| `AgeBandPicker` | first run | Three big pill buttons. |

## 6. Colours

All from the Noor Design System. **Never green.**

| Use | Hex |
|---|---|
| Primary Indigo (tiles, buttons, headings) | `#242C79` |
| Pressed Indigo | `#191F55` |
| Lighter Indigo Tint (cards) | `#E5E6EF` |
| Mid Indigo Tint (secondary buttons, bar tracks) | `#D3D5E4` |
| Gold (icons on indigo, reward fill) | `#FED14B` |
| Deep Gold (pressed gold) | `#F8B830` |
| Star Glow | `#FEFAC2` |
| Background | `#FFFEF0` |
| Dark text | `#101436` |
| Success / background and text | `#CFEAF7` / `#0E4F6E` (teal-blue) |
| Warning / background and text | `#FFF1C9` / `#242C79` |
| Error / background and text | `#FBDCE4` / `#8E1E45` |
| Disabled | `#C9CAD3` with `#101436` text |

**Rules:**
- Gold is for icons or text **on indigo**, or as a fill behind **indigo** text.
- A gold shape on the cream background has a low edge contrast (about 1.4:1), so every gold tile or card has a **3-4px indigo outline**.
- The placeholder avatar uses soft lilac `#C9B8E8` and `#B9BEE8`. Final avatar art comes from the avatar builder (issue #8).

## 7. Text sizes

Taken from the design system. Arabic is 10-20% bigger than Latin at the same role. Nothing is below 18px.

| Role | 3-5 | 6-8 | 9-12 |
|---|---|---|---|
| Greeting heading (Baloo Bhaijaan 2) | 36px | 32px | 28px |
| Tile / button label (Baloo Bhaijaan 2) | 28px | 24px | 22px (row title) |
| Arabic label (Baloo Bhaijaan 2; Noto Naskh Arabic for long text) | 24px | - | - |
| Body (Nunito) | 24px min | 20px min | 18px min |
| Small help text (Nunito bold) | not used | 18px | 18px |

Font sizes must follow the phone's "larger text" setting, **including above 130%**, up to 200% and more. See section 12A for how the layout reflows. Nothing is cut off.

## 8. Contrast (calculated with code, WCAG)

| Pair | Ratio | Result |
|---|---|---|
| Gold `#FED14B` on Indigo `#242C79` | 8.44:1 | AAA |
| White on Indigo | 12.27:1 | AAA |
| Star Glow `#FEFAC2` on Indigo | 11.49:1 | AAA |
| Gold on Pressed Indigo `#191F55` | 10.55:1 | AAA |
| Indigo on Gold (gold tile) | 8.44:1 | AAA |
| Indigo on Mid Tint `#D3D5E4` (secondary button) | 8.42:1 | AAA |
| Dark text on Lighter Tint `#E5E6EF` (rows) | 14.38:1 | AAA |
| Dark text on Background `#FFFEF0` | 17.60:1 | AAA |
| Indigo on Background (headings) | 12.09:1 | AAA |
| Deep teal `#0E4F6E` on `#CFEAF7` (success) | 7.10:1 | AAA |
| Deep rose `#8E1E45` on `#FBDCE4` (error) | 6.80:1 | AA |
| Indigo outline on Background (shape edge) | 12.09:1 | passes 3:1 for shapes |

**Not allowed:** gold text on cream or white (1.43:1), white on gold (1.45:1).

## 9. States

### 9.1 First run (before the age band is chosen)
- Shows the Noor mark, "Welcome to Noor" and "A grown-up sets this up once. Who is playing?"
- Three pill buttons, 88px high: **Ages 3 to 5**, **Ages 6 to 8**, **Ages 9 to 12**.
- Small text: "We only keep this choice on this device. No birthday needed. You can change it later in Grown-ups."
- No sign-up, no name, no email. Tap a pill: the band is saved on the device and the home screen opens with the **default avatar** and a soft "Salaam!" audio.
- The first-run age choice is **outside the gate** (Security Analyst, final). **Changing the age band later** is done in the Grown-ups area, which is **behind the gate**.
- **Default avatar:** a friendly paper-doll with default layers. The home screen shows a small gold ring on the avatar button until the child opens the builder for the first time (it stops after one visit, no pulsing).

### 9.2 Loading
- Home content is stored on the device, so loading should take under one second.
- Show the layout with soft grey-tint tile shapes (`#E5E6EF`, dashed `#D3D5E4` edge) and **three gold or indigo stars** that gently fade one after the other.
- Do not block taps on the padlock. Do not show a percentage.
- If loading takes more than 5 seconds, change to the error state.

### 9.3 Empty
- No stars yet (new child): the star card says "0 stars" and "Your first star is waiting. Start any lesson." (9-12). In 6-8 it says "0 stars" and "Stars you have earned". In 3-5 there is no star count, so there is no empty state.
- Progress bars are empty with "0 of 6". The avatar row says "Change your look".
- **No** guilt wording, no sad faces, no "you missed".

### 9.4 Error
- Examples: the saved avatar or stars cannot be read, or a sound will not play.
- The home screen **still works**: show the default avatar, keep every tile tappable.
- A rose banner (`#FBDCE4`, text `#8E1E45`, rose 3px outline) says "Oops! Noor lost something." with a **Try again** button (88px high for 3-5, 56px for 6-12) and "You can still play."
- Sound error: the "Read this screen aloud" button shows a small cross and the text "No sound".
- Never show codes or technical words to a child. A grown-up can see more detail in the Grown-ups area **[PLACEHOLDER]**.

### 9.5 Success
- Used when a child earns a star (6-12 only). The star banner glows softly with a Star Glow ring for 2 seconds. A teal-blue banner (`#CFEAF7`, text `#0E4F6E`) says "New star! Well done." with a tick icon and a soft chime.
- It goes away by itself after 4 seconds. A tap also dismisses it. It never blocks a tile.
- Success is never shown by colour alone: always the tick, the words and the chime.
- For 3-5, success is audio only ("Well done!") and a gold sparkle on the avatar.
- Reduce-motion on: no glow animation, just the banner.

### 9.6 Grown-up gate (hold, then a worded multiplication)

**Source:** the Security Analyst's final gate, sent to me on 10 Dec 2026. It is to be written into **PRIVACY-CHECKLIST §3b (PR #16)**. When I read PR #16, its §3b still had the older text (a sum like "forty-two minus seventeen", no hold, go home after 3 wrong answers, optional PIN). So I cite the Security Analyst's final details, not the older text. If the updated §3b differs from what is written here, the updated §3b wins.

**The gate, step by step (same for every age band):**
1. **Hold** the small, plain **Grown-ups** padlock for **3 seconds** while a ring fills around it. **A tap does nothing.**
2. Then show a **random multiplication written in words**: a number from **13 to 49** times a number from **6 to 9**. Example: "Type the answer to thirty-eight times seven". The answer is typed on an **on-screen, in-app number pad**. **A new question each time.**
3. **Noor never** shows, speaks or hints at the answer, and never says a partial answer is "close". The question itself can be read aloud. A screen reader may read each digit as it is typed.
4. After **3 wrong answers**, there is a **60-second wait** with the calm line **"Please ask a grown-up to try again in a minute"**. There is **no ticking countdown**. The wait **survives an app restart**.
5. **Ask again** after leaving the Grown-ups area, and after the app goes to the background.
6. The **same gate** is used for every age band, for **Reset Noor on this device** and for **any outside link**.
7. There is **no PIN in v1**. The button stays small and not eye-catching.
8. The **first-run age choice is outside the gate**. **Changing the age band later** is behind the gate.
9. **Deep links:** every grown-up screen **checks the gate itself when it opens**, so a deep link (for example `noor://grown-ups`) cannot skip it. (PR #16 §3b, commit `182845f`.)

**The Grown-ups button:**
- Position: **top-trailing corner** for every age band, including 3-5. Never bottom centre. In the mockups it is the top-right circle (top-left in Arabic).
- Look: plain round button, Mid Indigo Tint `#D3D5E4` fill, 2px indigo outline, indigo padlock icon. No gold, no glow, no animation when idle.
- Size: **48 x 48px** visible and tappable in every band. This is the 48px minimum. It is deliberately smaller than the child buttons.
- Gap: at least **16px** to the "Read this screen aloud" button next to it, and far from the tiles.

**Hold ring:** a 4px gold ring `#FED14B` drawn around the padlock that fills clockwise over 3 seconds while the finger is down. Gold on the cream background is faint, so the ring sits on a thin indigo track (2px) so the filling can be seen. Reduce motion: the ring still fills, because it shows progress, but nothing else moves.

**Screen reader and switch control (Security Analyst, final):**
When a screen reader or switch control is on, **activating the padlock opens the question straight away**. There is no hold for these users. The earlier idea of activating twice, 2 to 4 seconds apart, is **removed**.

**Answer secrecy (Security Analyst, final):**
- When a screen reader is on, it **may read each digit as it is typed**.
- **Noor itself never speaks, shows or hints at the answer**, and never says whether a partial answer is "close".
- The **question itself can be read aloud**.

**Number pad:**
- **On-screen, in-app number pad** with keys 0-9 and delete. **No system keyboard.** No suggestions, no autofill, no predictive text.
- **Key presses are never logged**, stored or sent.
- Each key is at least **56 x 56px**, with **8px** gaps between keys.

**Question rules (final):**
- First number: **13 to 49**. Second number: **6 to 9**. Joined by "times".
- Written in words, British English: "thirty-eight times seven", not "38 x 7".
- Example: "Type the answer to thirty-eight times seven".
- A new random question every time the question screen opens, and after a wrong answer.
- The earlier rules (plus or minus, 11 to 99) are **removed**.

**Layout of the question screen (390 x 844, same for every age band):**
- Top: **Back** button (48px minimum) at the start side.
- The friendly line, 20px: "This part is for grown-ups."
- The question, 28px, Baloo Bhaijaan 2.
- An answer box, at least 64px high, showing only the digits typed.
- The in-app number pad.
- **Check** button: primary indigo pill, 56px high.
- Background `#FFFEF0`, question indigo `#242C79`, answer box with 2px indigo outline.

**Gate states:**

| State | What is shown | What happens |
|---|---|---|
| **Idle** | Plain padlock in the top-trailing corner. | A tap does nothing. No sound, no message. With a screen reader or switch control on, activating the padlock opens the question straight away. |
| **Hold in progress** | The gold ring fills around the padlock over 3 seconds. | If the finger stays down for 3 seconds, the question screen opens with a new question. |
| **Hold released early** | The ring empties at once. The padlock looks idle again. | Nothing opens. No message. The next hold starts from empty. |
| **Question** | Friendly line, new worded question, empty answer box, in-app number pad, **Check**, **Back**. | Screen-reader focus goes to the question. |
| **Typing** | Digits appear in the box. | Delete removes the last digit. A screen reader may read each digit as it is typed. Noor does not say if the digits are right or close. |
| **Empty Check** | **Check** does nothing if the box is empty. | No error message, so it is not a hint. |
| **Wrong answer (1st or 2nd)** | Calm line: **"That is not right. Please try again."** A **new** random question every time. The box is cleared. | No count of tries is shown. No buzzer sound. No hint about how close the answer was. |
| **Wrong answer (3rd): lockout** | Instead of a new question, the question screen is replaced by the calm line **"Please ask a grown-up to try again in a minute"** and a **Back** button to home. No number, no ticking countdown, no scary wording. | The padlock does nothing for 60 seconds. |
| **Lockout, padlock held** | Nothing happens. The ring does not fill. | The calm line is shown again if the child is on the lockout screen. |
| **Restart during lockout** | After the app is closed and opened again, the 60-second wait is still running if it has not finished. The padlock still does nothing until it ends. | Only the end time of the wait is kept on the device. Nothing else is stored. |
| **Wait over** | The padlock works again. | A new hold and a new question are needed. |
| **Right answer** | The Grown-ups area opens (section 9.7). | Nothing about the answer is saved. |
| **Back** | Returns to the home screen. | Nothing is saved. |
| **Leaving the Grown-ups area** | Back on home, the gate is closed. | Opening it again needs a new hold and a new question. |
| **App goes to the background** | On return, the child sees the home screen. The gate is closed. | A new hold and a new question are needed. The lockout wait, if running, keeps running. |

**Accessibility:**
- The question is real text, not an image.
- Screen-reader label for the question: the question words, for example "Type the answer to thirty-eight times seven." The question may be read aloud. **Never** the answer.
- Answer box label: "Answer. Numbers only." The screen reader may read each digit as it is typed. Do not say whether the typed answer is right or close.
- Number pad keys: "One", "Two" ... "Zero", "Delete".
- Grown-ups button label: "Grown-ups. Press and hold for three seconds." With a screen reader or switch control on, the label is "Grown-ups. Opens a grown-up question." and activating it opens the question straight away.
- Hold progress: the ring is visual only. Do not announce every step. Announce "Opening grown-ups" when the hold completes.
- Lockout message uses a "polite" live region. Do not announce a time.
- Tap targets: padlock 48px, number pad keys 56px, buttons 48px or more.
- The gate works without sound.
- RTL: the padlock moves to the top-left corner. Numbers stay as digits. The number pad can stay left to right for digits. Text mirrors.

### 9.7 Grown-ups area

Reached only after the gate (section 9.6). It is for grown-ups, so text can be smaller than the child sizes, but nothing is below 18px.

**Contents:**
- **Age band:** shows the current band. Tapping opens the three choices (3 to 5, 6 to 8, 9 to 12).
- **Sound:** on or off, with the **sound on/off** icon (section 4A). Changing the age band here is behind the gate. Any outside link, if ever added, is behind the gate too.
- **Reset Noor on this device:** see section 9.8.
- Other items: **[PLACEHOLDER]**. No outside links, no ads, no purchases, no sign-up.

**Layout:** heading "Grown-ups" (28px), a list of rows (each row at least 56px high), and a **Back** button at the top. At the bottom of the list, a separate group with the reset row, set apart by space.

**States:** normal, and "app went to background" (returns to home and needs the gate again, section 9.6).

### 9.8 Reset Noor on this device

**Where:** a row in the Grown-ups area. The Grown-ups area is behind the gate (section 9.6). Anything that destroys data needs a **second confirm** (Security Analyst). So reset has **two confirm steps** after the gate.

**Step 1, the row:** "Reset Noor on this device", with a short line under it: "Clears saved data on this device."

**Step 2, first confirm (dialog):**
- **Heading:** "Reset Noor on this device?"
- **Text:** "This will clear everything Noor has saved on this device:" and the list below.
- **Buttons**, stacked, each 56px high, 16px apart:
  1. **Cancel**: secondary style (Mid Indigo Tint `#D3D5E4` fill, 2px indigo outline, indigo label). It is first and has the default focus.
  2. **Continue**: secondary style too, so it does not look like the final action. It opens step 3.

**Step 3, second confirm (a separate screen):**
- **Heading:** "Are you sure?"
- **Text, large:** **"This deletes everything on this device. It cannot be undone."**
- **Buttons**, stacked, each 56px high, 16px apart:
  1. **Cancel**: secondary style, first, **default focus**. The phone back gesture also cancels and goes back to the Grown-ups area.
  2. **Yes, reset Noor**: **danger style**. Deep rose fill `#8E1E45`, white label, 8.67:1 (AAA). No green.
- Nothing is deleted until **Yes, reset Noor** is tapped on this second screen.

**What is cleared:**
- The age band
- The avatar
- Stars and progress
- Settings (for example sound on/off)
- Downloaded or cached content
- Local logs

**What is kept:** only the **gate's 60-second wait time**, if a wait is running. This stops a child resetting to skip the wait.

**Other rules:**
- Reset works **offline**.
- There is **no server copy today**. If one is ever added, it must be deleted too.
- After reset, the app goes back to the **first-run screen** (section 9.1).

**Reset states:**

| State | What is shown | Next |
|---|---|---|
| **First confirm** | Step 2 dialog. | Cancel: closes, nothing changes. Continue: step 3. |
| **Second confirm** | Step 3 screen. | Cancel: back to the Grown-ups area, nothing changes. Yes, reset Noor: resetting. |
| **Resetting** | Buttons disabled. Three soft stars or a small spinner with "Resetting…". | Taps ignored until it finishes. |
| **Success** | The **first-run screen**, with a teal-blue banner (`#CFEAF7`, text `#0E4F6E`) and a tick: "Noor has been reset on this device." It goes away by itself after 4 seconds. | A grown-up picks the age band again. |
| **Error** | The second confirm screen stays. Rose banner (`#FBDCE4`, text `#8E1E45`) with a warning icon: "Sorry, Noor could not reset. Nothing was changed." Buttons: **Try again** and **Cancel** (default focus). | Try again runs it once more. No auto-repeat. |
| **Partly done** | Say "Nothing was changed" only if that is true. Otherwise: "Some data could not be cleared. Please try again." | Try again. **[PLACEHOLDER]** Coder to confirm if a partial reset can happen. |

**Accessibility:**
- Both confirms are modal. Screen readers cannot reach what is behind them.
- Focus moves to the heading, then to **Cancel**.
- Labels: "Cancel. Button. Keeps everything." "Continue. Button. Goes to the last check." "Yes, reset Noor. Button. Deletes everything on this device."
- Success and error use a live region.
- Danger is never shown by colour alone: the words say "deletes everything" and "cannot be undone".
- Buttons 56px high. Keyboard or switch: next moves Cancel, then the other button. Escape or back cancels.

## 10. What happens on each tap

| Tap | What happens |
|---|---|
| **Me / My avatar tile** or **avatar badge** | Plays the name ("Me") in the voice, then opens the avatar builder (issue #8). |
| **Learn tile / row** | Plays "Learn", then opens the Learn screen **[PLACEHOLDER]**. |
| **Play tile / row** | Plays "Play", then opens the Play screen **[PLACEHOLDER]**. |
| **Listen tile / row** | Plays "Listen", then opens the Listen screen **[PLACEHOLDER]**. |
| **Read this screen aloud** (header) | Reads the whole screen out loud: "Salaam! Tap a picture." Then the four names. Tap again to stop. It never loops. |
| **Padlock (Grown-ups), tap** | Nothing happens. **Exception:** with a screen reader or switch control on, activating the padlock opens the question straight away (unless a lockout is running). |
| **Padlock (Grown-ups), hold 3 seconds** | The ring fills. If held for 3 seconds, the question screen opens with a new worded multiplication (section 9.6). If released early, the ring empties and nothing opens. During a lockout, nothing happens. |
| **Gate: number pad keys** | Adds a digit to the answer box. Delete removes the last digit. Key presses are never logged. A screen reader may read each digit as it is typed. |
| **Gate: Check** | Checks the typed number. Right: the Grown-ups area opens. Wrong (1st or 2nd): a new question, the box is cleared, and the line "That is not right. Please try again." Third wrong: 60-second lockout with "Please ask a grown-up to try again in a minute". |
| **Gate: Back** | Returns to the home screen. |
| **Grown-ups area: Reset Noor on this device** | Opens the first confirm dialog (section 9.8). |
| **First confirm: Cancel** | Closes the dialog. Nothing is cleared. |
| **First confirm: Continue** | Opens the second confirm screen. |
| **Second confirm: Cancel** | Back to the Grown-ups area. Nothing is cleared. |
| **Second confirm: Yes, reset Noor** | Clears the saved data on this device, except the gate's 60-second wait. Success: first-run screen with a teal-blue banner. Error: screen stays, with a rose banner. |
| **Star banner** (6-8) | Says "You have 12 stars." Does nothing else. |
| **Progress card** (9-12) | Opens a star list **[PLACEHOLDER]**, or does nothing if PM does not confirm one. |
| **Optional challenge "Try it"** (9-12) | Opens the challenge **[PLACEHOLDER]**. A close button is always visible. |
| **Back (phone gesture) on home** | Does nothing. Home is the root. |
| **Try again (error)** | Tries to load once more. If it fails, keep the banner. No auto-repeat. |

Tap feedback: pressed colour and a small shrink, plus a soft tap sound (can be turned off). A tile ignores a second tap for 400ms to stop double opens. Tap areas do not overlap: see section 4B.

## 11. Accessibility

**Tap targets**
- Minimum **48 x 48px** everywhere, with at least **8px** between targets.
- 3-5: minimum **72px**, main buttons **88px** or bigger. The tiles are 167 x 252px.
- 6-8: minimum **56px**. 9-12: minimum **48px**, rows are 104px high.
- **Exception:** the Grown-ups padlock is 48px in every band, because it must be small and plain. It ignores single taps.
- **Gaps between tap areas:** 16px (3-5), 12px (6-8), 8px (9-12), never under 8px. Tap areas do not overlap. See section 4B.

**Contrast:** see section 8. Gold only on indigo. Success, error and warning always use an icon and words as well as colour.

**Audio alternatives (for ages 3-5, every picture has audio; for 6-8 it is recommended)**
- Every tile reads its name when pressed and has a text label.
- The "Read this screen aloud" button reads the whole screen. The tile audio badge (3-5) shows that a tile has a sound.
- Every sound has a visible text partner (the label, banner or caption), for children who are deaf or hard of hearing.
- Sound can be turned off in Grown-ups. Visible text and icons then carry all the meaning.
- Audio must be recorded by a real voice or licensed. **[PLACEHOLDER]** who records it. Do not use a copyrighted voice.

**Screen reader (VoiceOver / TalkBack)**
- Reading order: greeting, Read this screen aloud, Avatar, Learn, Play, Listen, then the rest. The Grown-ups padlock is in the top-trailing corner, so it is read near the start of the header. It does nothing on a tap and needs a hold, so this is safe.
- Labels (examples): "My avatar. Button. Opens the avatar builder." "Learn. Button." "Play. Button." "Listen. Button." "Read this screen aloud. Button." "Grown-ups. Press and hold for three seconds." "12 stars earned." "Learn, 3 of 8 done. Button."
- The progress bar is read as a number: "3 of 8", not as a picture.
- Decorative glows and sparkles are hidden from screen readers.
- Success and error banners are announced with a "polite" live region.
- The grown-up gate is the same for everyone, including screen-reader users. It is opened by a normal tap. See section 9.6 for its labels.

**Other**
- **Focus** (keyboard, switch access): a 3px gold outline with a 2px gap. On gold tiles use a 3px **indigo** outline with a 2px gap, because gold on gold cannot be seen.
- **Reduce motion:** no bounce, glow or star fades. Use a plain colour change.
- **Text size:** supports 130%, 160% and 200% and more (section 12A). Nothing is cut off.
- **Rotation:** portrait and landscape on phone and tablet (section 12B).
- **Three sound icons:** each sound control has its own icon, name and place (section 4A).
- **Colour-blind safe:** meaning is never in colour alone.
- **Left-handed / small hands:** the main tiles fill the middle of the screen, which is reachable.

**Right-to-left (Arabic)**
- Noor will need an Arabic version later **[PLACEHOLDER]**. Build with mirroring from the start (use "start" and "end", not "left" and "right").
- In RTL: the avatar moves to the top right, the read-aloud button and the padlock move to the top left, with the padlock in the corner, grid order reads right to left (Avatar on the right), chevrons flip, progress bars fill from the right.
- Do **not** mirror: the star, the speaker icon, the tick and the Arabic word itself.
- The Arabic labels in the mockups (أنا، تعلّم، العب، استمع، السلام عليكم) are a **[PLACEHOLDER]** and must be checked by a fluent Arabic speaker. Test the fonts with real words and vowel marks (the design system says this is not yet verified).

## 12. Resizing and layout rules

- Phones from 360px wide: tile width is `(screen width - 56px) / 2`. Keep the 20px side margin and 16px gap.
- Tablets: centre the content, 600px maximum width. Do not stretch tiles past 220px wide.
- Small heights (under 700px): 3-5 tiles shrink to 200px high but never below 160px. Anything that does not fit scrolls. The padlock stays in the top-trailing corner.
- If PM removes a tile, an odd tile centres on its own row. Never leave a hole.

## 12A. Text scaling (130%, 160%, 200% and more)

The phone's text-size setting must be followed **above 130%**. Layouts must work at **200%** and, where the phone allows it, more. Nothing is cut off, and no text ends in "…".

**How sizes grow:** multiply the base size in section 7 by the setting. Example, 3-5 greeting 36px: 47px at 130%, 58px at 160%, 72px at 200%. Buttons and tiles **grow taller** to fit the text. They never shrink the text.

| Text size | What happens |
|---|---|
| **100%** | As in the mockups. |
| **130%** | Text wraps onto a second line inside tiles and rows. Tiles and rows grow taller. The header greeting may wrap. The page starts to scroll if content is taller than the screen. Gaps between tap areas stay at the minimums in section 4B. |
| **160%** | The 2 x 2 tile grid (3-5 and 6-8) becomes **one column of full-width tiles**, in the same order: Avatar, Learn, Play, Listen. The 9-12 rows grow taller and their text wraps. The header puts the greeting under the avatar if they no longer fit side by side. The read-aloud button and padlock stay in the top-trailing corner, on the same line. Scrolling is normal. |
| **200% and more** | Everything is **one column**. Tiles become tall blocks with the picture above the words. Buttons are full width. Labels wrap onto as many lines as needed. The whole page scrolls. Progress bars stay under their text. The Grown-ups padlock stays in the top-trailing corner and stays 48px. |

**Rules for all sizes:**
- Use flexible heights. Do not fix a tile height in code.
- Text wraps at word breaks. Do not shrink text to fit.
- Scrolling is vertical only. No sideways scrolling.
- Pictures may get smaller a little, but never below 48px.
- Gaps between tap areas never go below the minimums in section 4B.

**Never truncated (always shown in full, at every text size):**
- Tile and row names: Me / My avatar, Learn, Play, Listen.
- Button labels, including **Check**, **Back**, **Cancel**, **Yes, reset Noor**, **Try again**.
- The Grown-ups gate question and its messages.
- Error, success and lockout messages.
- The reset confirm text and the list of what is cleared.
- Numbers such as "12 stars" and "3 of 8".

## 12B. Rotation (portrait and landscape)

**Supported:** portrait and landscape, on **phone and tablet**. The child may turn the device at any time. The screen keeps its place (scroll position and any open dialog) when turned.

**Safe areas:** keep content inside the safe area on every side. In landscape, phones with a notch or camera hole have a safe area on the **left and right** sides too. Use the device's safe-area insets, not fixed numbers. The status bar area at the top is kept clear. The Grown-ups padlock stays in the **top-trailing corner inside the safe area**.

| Device and orientation | Layout |
|---|---|
| **Phone, portrait** (390 x 844) | As in the mockups. 3-5 and 6-8: 2 x 2 tiles. 9-12: one column of rows. |
| **Phone, landscape** (about 844 x 390) | Header on top: avatar and greeting at the start, read-aloud and padlock at the top-trailing corner. **3-5 and 6-8:** the four tiles go in **one row of four**, each about 190 x 230px, or a 2 x 2 grid if the height allows. **9-12:** the four rows go in **two columns of two**. Content that does not fit scrolls down. Star banner or progress card goes under the header, full width. |
| **Tablet, portrait** (about 820 x 1180) | Content is centred, maximum width 600px. 2 x 2 tiles for 3-5 and 6-8. Tiles do not grow wider than 280px. |
| **Tablet, landscape** (about 1180 x 820) | Content is centred, maximum width 960px. The four tiles go in **one row of four** for 3-5 and 6-8. 9-12 rows go in **two columns of two**. |

**Rules:**
- The order is always Avatar, Learn, Play, Listen, reading in the reading direction (right to left in Arabic).
- Gaps between tap areas keep the minimums in section 4B in every orientation.
- Tap targets keep their minimum sizes in every orientation.
- Text scaling (section 12A) and rotation combine: at 200% in landscape, use one column and scroll.
- Nothing is cut off by the notch, the home indicator or rounded corners.

## 13. No dark patterns (rules for Coder and QA)

Noor is for children. The home screen must **never**:
- Show a streak, "days in a row" or "don't lose your streak".
- Show a countdown, a timer or "hurry" wording.
- Say "come back", "you missed", or use a sad face or sad character.
- Show a star or a count going down. Stars only go up.
- Ask for a rating, a share, a follow or a notification permission.
- Show a shop, an offer, a price, a locked item to buy, or any purchase link.
- Have rewards that need more taps to keep going, such as bonus boxes, spin wheels or loot.
- Use auto-play that starts again after it ends, or an endless list.
- Link outside the app, show ads or collect data.
- Use a copyrighted character, logo, voice or art. All art here is original.

Allowed: gentle praise, a one-time star for finishing something, and an **optional** challenge with no timer. A soft "time for a break?" reminder after 20 minutes is a suggestion for PM and Edhita **[PLACEHOLDER]**. If used, it must be calm, easy to dismiss and set by a grown-up.

## 14. Mockups

Made at 390 x 844 phone size, saved at 2x pixels (780 x 1688) so they look sharp. All numbers (stars, progress) are **sample data**. The avatar is a **placeholder**, not final art.

| File | Shows |
|---|---|
| `docs/design/mockups/home-3-5.png` | Ages 3-5 |
| `docs/design/mockups/home-6-8.png` | Ages 6-8 |
| `docs/design/mockups/home-9-12.png` | Ages 9-12 |
| `docs/design/mockups/home-states.png` | First run, loading, error (3-5), empty (9-12), success (6-8). The gate and reset screens are not drawn yet. |
| `docs/design/mockups/home-3-5.svg`, `home-6-8.svg`, `home-9-12.svg`, `home-states.svg` | The same pictures wrapped in SVG, so they also show in tools that only handle text. |
| `docs/design/mockups/src/` | HTML and the Python script that rebuilds them (`python3 build_mockups.py`, needs Google Chrome) |

## 15. Checklist for QA (check the built screen against this spec)

- [ ] No green anywhere.
- [ ] Gold only on indigo, or a gold fill with indigo text and an indigo outline.
- [ ] All tap targets 48px or more (72px or more for 3-5).
- [ ] Every button has a screen-reader label and, for 3-5, audio.
- [ ] Every state in section 9 exists.
- [ ] The Grown-ups padlock is in the **top-trailing corner** in every age band, including 3-5. It is small and plain. It is never bottom centre.
- [ ] A single tap on the padlock does nothing. A **3-second hold** with a filling ring opens the question.
- [ ] Releasing the hold early empties the ring and opens nothing.
- [ ] The question is a number from **13 to 49** times a number from **6 to 9**, written in words, with a new question each time.
- [ ] The answer is typed on an **in-app number pad**. No system keyboard, no suggestions or autofill, and key presses are never logged.
- [ ] Noor never shows, speaks or hints at the answer, and never says a partial answer is "close". The question may be read aloud. A screen reader may read each digit as it is typed.
- [ ] After 3 wrong answers there is a **60-second wait** with "Please ask a grown-up to try again in a minute". No ticking countdown. The wait survives an app restart.
- [ ] The gate is asked again after leaving the Grown-ups area and after the app goes to the background.
- [ ] The same gate is used for every age band, for Reset and for any outside link. There is no PIN in v1.
- [ ] The first-run age choice has no gate. Changing the age band later is behind the gate.
- [ ] With a screen reader or switch control on, activating the padlock opens the question straight away. There is no "activate twice" step.
- [ ] After a wrong answer (1st or 2nd) a new question appears, the box is cleared, and the line "That is not right. Please try again." is shown. After the 3rd wrong try the 60-second wait message is shown instead.
- [ ] "Reset Noor on this device" is only reachable after the gate, and has **two confirm steps**. The second screen says "This deletes everything on this device. It cannot be undone." with a clear Cancel.
- [ ] Reset clears the age band, avatar, stars and progress, settings, downloaded or cached content and local logs. It keeps the gate's 60-second wait. It goes back to first run. It works offline.
- [ ] Reset has success and error states, and the error state clears nothing.
- [ ] The three sound icons (tile audio badge, read this screen aloud, sound on/off) look different and are in the places in section 4A.
- [ ] Tap areas of neighbouring controls do not overlap. Gaps are at least 16px (3-5), 12px (6-8) and 8px (9-12).
- [ ] Text at 130%, 160% and 200% wraps and the page scrolls. Nothing is cut off, and nothing in the "never truncated" list is shortened.
- [ ] Portrait and landscape work on phone and tablet, and content stays inside the safe areas.
- [ ] No streaks, timers, shop, outside links, ads or data collection.
- [ ] Works with reduce-motion on.
- [ ] Age band is stored on the device only.
- [ ] Every grown-up screen checks the gate itself when it opens, so a deep link (for example `noor://grown-ups`) cannot skip it (PR #16 §3b, `182845f`).
- [ ] Edhita has approved the design (issue #7).

## 16. Open questions for PM (all marked [PLACEHOLDER] above)

1. What are the real destinations behind Learn, Play and Listen?
2. Is there a star or badge system? What earns a star?
3. What else is in the Grown-ups area? (The gate is the Security Analyst's final gate, section 9.6.)
7. The 3-5 header gap between the read-aloud button and the padlock is 12px, below the 16px set for 3-5. Accept it, or shrink the greeting? (Section 4B.)
4. Who records the audio, and are Arabic words checked by a fluent speaker?
5. Is a break reminder wanted?
6. Is an Arabic (RTL) version planned for launch?
