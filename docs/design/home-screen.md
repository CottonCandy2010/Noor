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
| Grown-ups (padlock) | Grown-up gate (worded sum, section 9.6), then the Grown-ups area (section 9.7): change age band, sound on/off, **Reset Noor on this device** | Gate method is from PR #16 §3b. Other contents are **[PLACEHOLDER]**. No outside links allowed. |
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
- A **speaker button** at the top reads the page out loud.
- The four destinations are always in the same order: **Avatar, Learn, Play, Listen**.
- A padlock button for Grown-ups. It is **not** at the top for 3-5 and 6-8, so it is not the first thing a child taps. It opens the grown-up gate (section 9.6).
- Keep the safe areas (about 47px top and 34px bottom on a modern iPhone).

### 4.1 Ages 3-5: pictures and audio
Goal: no reading needed.
- **Header (y 61-149):** avatar 88px, then "Salaam!" (36px) with the Arabic below it. Big round speaker button, 88px, on the right.
- **Grid (y 176-696):** 2 x 2 big tiles, each **167 x 252px**, 16px gap, 20px side margin. Each tile has a **112px picture**, a one-word label (28px) and the Arabic word (24px).
- **Tile colours:** a chess-board pattern. Avatar and Listen are gold tiles with an indigo 4px outline. Learn and Play are indigo tiles with gold pictures.
- **Padlock:** 72px round button, centred at the bottom (y 722). A tap opens the grown-up gate (section 9.6).
- **No** star counter, no progress bars, no numbers.
- A tiny speaker mark in each tile corner shows "this talks".

### 4.2 Ages 6-8: short words, clear icons, rewards
- **Header (y 61-133):** avatar 72px, "Salaam!" (32px), "What shall we do?" (20px), a 56px speaker button.
- **Star banner (y 152-240):** indigo card, 350 x 88px, with a gold star and "12 stars" (32px) and "Stars you have earned" (18px). *The number is sample data.*
- **Grid (y 262-638):** 2 x 2 tiles, each **167 x 176px**. A 72px icon, a label (24px) and a short word (20px): "Dress up", "New words", "Fun games", "Hear it" **[PLACEHOLDER words]**.
- **Bottom row (y 690):** a "Hear this page" button (64px high) and the 64px padlock.

### 4.3 Ages 9-12: more reading, progress, challenge
- **Header (y 59-119):** avatar 60px, "Salaam!" (28px), "Pick something to explore." (18px), a 48px padlock at the top right.
- **Progress card (y 136-248):** indigo card with a star count, a progress bar to the next badge, and "12 more for your next badge" **[PLACEHOLDER: badges]**.
- **Four rows (y 264-716):** each 350 x 104px on a tint card. Left: a 64px indigo icon tile. Then a title (22px), a one-line description (18px), a progress bar and "3 of 8" **[PLACEHOLDER numbers]**. A chevron on the right.
- **Optional challenge (y 728-808):** gold card with an indigo outline. It says "Optional" and "No timer". A "Try it" button (48px high) **[PLACEHOLDER]**.
- The padlock here is a plain 48px control, because older children are less likely to tap it by mistake.

## 5. Components

| Component | Used in | Notes |
|---|---|---|
| `BigTile` | all bands | Props: icon, label, Arabic label, colour (`indigo` or `gold`), size (`xl` 3-5, `l` 6-8), `onPress`, `audio`. Pressed: shrinks to 96% and goes Pressed Indigo `#191F55` (gold tiles go Deep Gold `#F8B830`). |
| `AvatarBadge` | all bands | Round, shows the saved paper-doll avatar. If none saved, shows the **default avatar** (section 9). Tap goes to the avatar builder. |
| `AudioButton` | all bands | Round indigo, gold speaker. Sound-wave animation while playing. |
| `StarBanner` | 6-8 | Gold star and count. Count only ever goes up. |
| `ProgressCard` | 9-12 | Star count and a bar. |
| `SectionRow` | 9-12 | Icon tile, title, one-line text, progress bar, chevron. |
| `ChallengeCard` | 9-12 | Optional. Never has a timer. |
| `GrownUpsButton` | all bands | Padlock. Opens the grown-up gate (section 9.6). |
| `GrownUpGate` | on tap of `GrownUpsButton` | Worded sum, number entry, **Check**, **Back**. Section 9.6. |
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

Font sizes must respect the phone's "larger text" setting up to 130%. At the largest setting, tiles grow in height and the page scrolls. Nothing is cut off.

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
- The first-run age choice is **not** behind the gate. PR #16 §3b says "all learning content" stays outside the gate, and this choice only picks a size. It is a setting that can be changed later in the Grown-ups area, which is behind the gate. If Security Analyst wants the first-run choice gated too, tell me.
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
- Sound error: the speaker button shows a small cross and a tiny text "No sound".
- Never show codes or technical words to a child. A grown-up can see more detail in the Grown-ups area **[PLACEHOLDER]**.

### 9.5 Success
- Used when a child earns a star (6-12 only). The star banner glows softly with a Star Glow ring for 2 seconds. A teal-blue banner (`#CFEAF7`, text `#0E4F6E`) says "New star! Well done." with a tick icon and a soft chime.
- It goes away by itself after 4 seconds. A tap also dismisses it. It never blocks a tile.
- Success is never shown by colour alone: always the tick, the words and the chime.
- For 3-5, success is audio only ("Well done!") and a gold sparkle on the avatar.
- Reduce-motion on: no glow animation, just the banner.

### 9.6 Grown-up gate (worded sum)

**Source: PR #16 §3b.** It replaces the old 3-second hold. §3b does not mention a hold, so the hold is **removed completely**. Tapping the Grown-ups button opens the gate at once.

**Rules from §3b (copied in meaning, not changed):**
- The Grown-ups button is small, in a corner of the home screen, away from the main buttons. It is plain, not bright or animated.
  - *Mismatch to fix:* in the current mockups the padlock is at the **bottom centre** (3-5) and bottom right (6-8), and **top right** (9-12). The bottom-centre one is not in a corner. I have not moved it yet. Moving it to a bottom corner needs a mockup change. PM and Security Analyst to agree.
- Tapping it opens a short task a young child cannot easily do but an adult can: a **sum written in words, typed as a number**. Example from §3b: "Type the answer to forty-two minus seventeen". **A new random question each time.**
- **Do not** show the answer, read the answer aloud, or give hints. Screen-reader labels read the question, never the answer.
- After **3 wrong answers**, go back to the home screen with a calm message. No timers, no countdowns, no scary wording.
- **Ask again every time** someone opens the Grown-ups area, and **after the app has been in the background**. Do not "remember" the gate for long.
- Optional later: a parent PIN, set only once past the gate, stored as a hash in the phone's secure storage. **Not in this design.**
- The gate works fully offline and sends no data.
- What the child sees: a friendly line such as **"This part is for grown-ups. Ask a grown-up to help."** No pressure, no tricks to make them try again.

**Layout (390 x 844, same for every age band; the gate is for grown-ups):**
- Top: back arrow or **Back** button (48px minimum) at the start side.
- Middle: the friendly line (20px, Nunito bold), then the question (28px, Baloo Bhaijaan 2), for example "Type the answer to forty-two minus seventeen".
- A number entry box, at least 64px high, showing only the digits typed.
- A number keypad (0-9, delete). Each key is at least **56 x 56px**, 8px gaps. The phone's own number keyboard may be used instead if it is easier. **[PLACEHOLDER]** Coder's choice; either is fine for the spec.
- **Check** button: primary indigo pill, 56px high, full width minus 40px margins.
- **Back** link/button: secondary, 48px high.
- Colours: background `#FFFEF0`, question indigo `#242C79`, entry box with 2px indigo outline. No gold needed. No animation.

**Question rules (my design, to keep it adult-level and random):**
- Use two numbers between 11 and 99, written as words in British English ("forty-two", not "42").
- Use minus or plus. The answer must be a whole number that is zero or more. Do not use times or divide unless Security Analyst agrees.
- Make a new question every time the gate opens, and after a wrong answer.

**Gate states:**

| State | What is shown | What happens |
|---|---|---|
| **Open** | Friendly line, new worded question, empty entry box, keypad, **Check**, **Back**. | Focus goes to the question for screen readers. |
| **Typing** | Digits appear in the box. | Delete removes the last digit. |
| **Empty Check** | **Check** does nothing if the box is empty. | No error message, so it is not a hint. |
| **Wrong answer (1st or 2nd)** | Calm line under the box: "That is not right. Here is a new question." A new random question appears. The box is cleared. | No count of tries is shown. No sound that feels like a buzzer. |
| **Wrong answer (3rd)** | Go back to the home screen. Calm message there: "This part is for grown-ups. Ask a grown-up to help." | The message goes away by itself after a few seconds or on a tap. It never blocks the tiles. |
| **Right answer** | The gate closes and the Grown-ups area opens. | Nothing is saved about the answer. |
| **Back** | Back returns to the home screen. The phone back gesture does the same. | Nothing is saved. |
| **App goes to background while in the gate or Grown-ups area** | On return, the gate is closed and the child sees the home screen. A new question is needed. | From §3b: the gate resets after the app goes into the background. |

**Accessibility:**
- The question is real text, not an image, so screen readers can read it.
- Screen-reader label for the question: the question words only, for example "Type the answer to forty-two minus seventeen. Text field." **Never** include the answer.
- Entry box label: "Answer. Numbers only." Do not say whether the entry is right until **Check** is pressed.
- Keypad keys: "One", "Two" ... "Zero", "Delete".
- **Check**: "Check answer. Button." **Back**: "Back to home. Button."
- Wrong answer and lock-out messages use a "polite" live region.
- Tap targets 48px or more; keypad 56px or more.
- Contrast: indigo text on the background is 12.09:1 (AAA).
- The gate works without sound. Sound is not needed to pass it.
- RTL: numbers stay as digits. The keypad layout can stay left to right for digits. Text mirrors.

### 9.7 Grown-ups area

Reached only after the gate (section 9.6). It is for grown-ups, so text can be smaller than the child sizes, but nothing is below 18px.

**Contents:**
- **Age band:** shows the current band. Tapping opens the three choices (3 to 5, 6 to 8, 9 to 12).
- **Sound:** on or off.
- **Reset Noor on this device:** see section 9.8.
- Other items: **[PLACEHOLDER]**. No outside links, no ads, no purchases, no sign-up.

**Layout:** heading "Grown-ups" (28px), a list of rows (each row at least 56px high), and a **Back** button at the top. At the bottom of the list, a separate group with the reset row, set apart by space.

**States:** normal, and "app went to background" (returns to home and needs the gate again, section 9.6).

### 9.8 Reset Noor on this device

**Where:** a row in the Grown-ups area, which is behind the gate (PR #16 §3b lists "Delete all data" as behind the gate).

**Step 1, the row:** "Reset Noor on this device" with a short line under it: "Clears saved data on this device."

**Step 2, confirm dialog** (opens when the row is tapped):
- **Heading:** "Reset Noor on this device?"
- **Text:** "This will clear everything Noor has saved on this device:"
- **List of what is cleared:**
  - The age band
  - The avatar
  - Stars and progress **[PLACEHOLDER: stars and progress are not confirmed yet]**
  - Sound setting
- **Text under the list:** "This cannot be undone. You will need to choose the age band again."
- Noor keeps no server copy today (the privacy rules say no data collection), so there is nothing else to delete. If a server copy is ever added, the reset must delete it too (PR #16 section 1).
- **Buttons**, stacked, each 56px high, 16px apart:
  1. **Cancel**: secondary style (Mid Indigo Tint `#D3D5E4` fill, 2px indigo outline, indigo label). It is **first**, and it gets the **default focus** and is the default action. The phone back gesture and a tap outside the dialog also cancel.
  2. **Yes, reset Noor**: **danger style**. Deep rose fill `#8E1E45` with a white label. White on deep rose is 8.67:1 (AAA). There is no green or red-orange. The label says the action, not just "OK".
- The dialog is plain. No scary pictures, no countdown, no "are you sure you really want to" pressure wording.

**Reset states:**

| State | What is shown | Next |
|---|---|---|
| **Confirm** | The dialog above. | Cancel: closes, nothing changes, focus returns to the reset row. |
| **Resetting** | Dialog buttons are disabled. Three soft stars or a small spinner with "Resetting…". | Taps are ignored until it finishes. |
| **Success** | The dialog closes. The app goes to the **first-run screen** (section 9.1), because the age band is cleared. A teal-blue banner (`#CFEAF7`, text `#0E4F6E`) with a tick: "Noor has been reset on this device." It goes away by itself after 4 seconds. | Grown-up picks the age band again. |
| **Error** | The dialog stays open. A rose banner (`#FBDCE4`, text `#8E1E45`, rose outline) with a warning icon: "Sorry, Noor could not reset. Nothing was changed." Buttons: **Try again** (primary) and **Cancel** (secondary, default focus). | Try again runs the reset once more. No auto-repeat. |
| **Partly done** | Treated as an error: say "Nothing was changed" only if that is true. If some data could not be cleared, show "Some data could not be cleared. Please try again." | Try again. **[PLACEHOLDER]** Coder to confirm whether a partial reset can happen. |

**Accessibility:**
- The dialog is a modal. Screen readers cannot reach what is behind it.
- When it opens, focus moves to the **heading**, then to **Cancel**.
- Labels: "Cancel. Button. Closes this and keeps everything." "Yes, reset Noor. Button. Clears all saved data on this device."
- Success and error are announced with a live region.
- Danger is never shown by colour alone: the button says "Yes, reset Noor" and the dialog says "This cannot be undone."
- Tap targets 48px or more (buttons 56px).
- Keyboard and switch access: Tab/next moves Cancel, then the danger button. Escape or the back gesture cancels.

## 10. What happens on each tap

| Tap | What happens |
|---|---|
| **Me / My avatar tile** or **avatar badge** | Plays the name ("Me") in the voice, then opens the avatar builder (issue #8). |
| **Learn tile / row** | Plays "Learn", then opens the Learn screen **[PLACEHOLDER]**. |
| **Play tile / row** | Plays "Play", then opens the Play screen **[PLACEHOLDER]**. |
| **Listen tile / row** | Plays "Listen", then opens the Listen screen **[PLACEHOLDER]**. |
| **Speaker button** | Reads the page out loud: "Salaam! Tap a picture." Then the four names. Tap again to stop. It never loops. |
| **Padlock (Grown-ups)** | A normal tap opens the grown-up gate (section 9.6): a random sum written in words, typed as a number. There is no hold. Right answer: the Grown-ups area opens. Three wrong answers: back to home with a calm message. |
| **Gate: Check** | Checks the typed number. Right: open the Grown-ups area. Wrong: new question, calm line. Third wrong: home. |
| **Gate: Back** | Returns to the home screen. |
| **Grown-ups area: Reset Noor on this device** | Opens the confirm dialog (section 9.8). |
| **Reset dialog: Cancel** | Closes the dialog. Nothing is cleared. |
| **Reset dialog: Yes, reset Noor** | Clears the saved data on this device. Success: first-run screen with a teal-blue banner. Error: dialog stays, with a rose banner. |
| **Star banner** (6-8) | Says "You have 12 stars." Does nothing else. |
| **Progress card** (9-12) | Opens a star list **[PLACEHOLDER]**, or does nothing if PM does not confirm one. |
| **Optional challenge "Try it"** (9-12) | Opens the challenge **[PLACEHOLDER]**. A close button is always visible. |
| **Hear this page** (6-8) | Same as the speaker button. |
| **Back (phone gesture) on home** | Does nothing. Home is the root. |
| **Try again (error)** | Tries to load once more. If it fails, keep the banner. No auto-repeat. |

Tap feedback: pressed colour and a small shrink, plus a soft tap sound (can be turned off). Keep taps forgiving: a tile has a 16px pad around the tap target and ignores a second tap for 400ms to stop double opens.

## 11. Accessibility

**Tap targets**
- Minimum **48 x 48px** everywhere, with at least **8px** between targets.
- 3-5: minimum **72px**, main buttons **88px** or bigger. The tiles are 167 x 252px.
- 6-8: minimum **56px**. 9-12: minimum **48px**, rows are 104px high.

**Contrast:** see section 8. Gold only on indigo. Success, error and warning always use an icon and words as well as colour.

**Audio alternatives (for ages 3-5, every picture has audio; for 6-8 it is recommended)**
- Every tile reads its name when pressed and has a text label.
- The speaker button reads the whole page.
- Every sound has a visible text partner (the label, banner or caption), for children who are deaf or hard of hearing.
- Sound can be turned off in Grown-ups. Visible text and icons then carry all the meaning.
- Audio must be recorded by a real voice or licensed. **[PLACEHOLDER]** who records it. Do not use a copyrighted voice.

**Screen reader (VoiceOver / TalkBack)**
- Reading order: greeting, speaker button, Avatar, Learn, Play, Listen, then the rest, padlock last.
- Labels (examples): "My avatar. Button. Opens the avatar builder." "Learn. Button." "Play. Button." "Listen. Button." "Read this page out loud. Button." "Grown-ups. Button. Opens a grown-up question." "12 stars earned." "Learn, 3 of 8 done. Button."
- The progress bar is read as a number: "3 of 8", not as a picture.
- Decorative glows and sparkles are hidden from screen readers.
- Success and error banners are announced with a "polite" live region.
- The grown-up gate is the same for everyone, including screen-reader users. It is opened by a normal tap. See section 9.6 for its labels.

**Other**
- **Focus** (keyboard, switch access): a 3px gold outline with a 2px gap. On gold tiles use a 3px **indigo** outline with a 2px gap, because gold on gold cannot be seen.
- **Reduce motion:** no bounce, glow or star fades. Use a plain colour change.
- **Text size:** supports up to 130% (section 7).
- **Colour-blind safe:** meaning is never in colour alone.
- **Left-handed / small hands:** the main tiles fill the middle of the screen, which is reachable.

**Right-to-left (Arabic)**
- Noor will need an Arabic version later **[PLACEHOLDER]**. Build with mirroring from the start (use "start" and "end", not "left" and "right").
- In RTL: the avatar moves to the top right, the speaker button to the top left, grid order reads right to left (Avatar on the right), chevrons flip, progress bars fill from the right.
- Do **not** mirror: the star, the speaker icon, the tick and the Arabic word itself.
- The Arabic labels in the mockups (أنا، تعلّم، العب، استمع، السلام عليكم) are a **[PLACEHOLDER]** and must be checked by a fluent Arabic speaker. Test the fonts with real words and vowel marks (the design system says this is not yet verified).

## 12. Resizing and layout rules

- Phones from 360px wide: tile width is `(screen width - 56px) / 2`. Keep the 20px side margin and 16px gap.
- Tablets: centre the content, 600px maximum width. Do not stretch tiles past 220px wide.
- Small heights (under 700px): 3-5 tiles shrink to 200px high but never below 160px. Anything that does not fit scrolls. Padlock stays last.
- If PM removes a tile, an odd tile centres on its own row. Never leave a hole.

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
| `docs/design/mockups/home-states.png` | First run, loading, error (3-5), empty (9-12), success (6-8) |
| `docs/design/mockups/home-3-5.svg`, `home-6-8.svg`, `home-9-12.svg`, `home-states.svg` | The same pictures wrapped in SVG, so they also show in tools that only handle text. |
| `docs/design/mockups/src/` | HTML and the Python script that rebuilds them (`python3 build_mockups.py`, needs Google Chrome) |

## 15. Checklist for QA (check the built screen against this spec)

- [ ] No green anywhere.
- [ ] Gold only on indigo, or a gold fill with indigo text and an indigo outline.
- [ ] All tap targets 48px or more (72px or more for 3-5).
- [ ] Every button has a screen-reader label and, for 3-5, audio.
- [ ] Every state in section 9 exists.
- [ ] Padlock is not at the top for 3-5 and 6-8.
- [ ] There is **no 3-second hold**. Tapping the padlock opens the worded-sum gate (section 9.6, PR #16 §3b).
- [ ] The gate shows a new random question each time, written in words, and the answer is typed as a number.
- [ ] The answer is never shown, spoken or hinted, including by screen readers.
- [ ] After 3 wrong answers, the gate goes back to home with a calm message. No timer or countdown.
- [ ] The gate is asked again every time the Grown-ups area is opened, and after the app has been in the background.
- [ ] "Reset Noor on this device" is only reachable after the gate.
- [ ] The reset confirm dialog lists what is cleared, has a Cancel button with default focus, and a danger-style "Yes, reset Noor" button.
- [ ] Reset has success and error states, and the error state clears nothing.
- [ ] No streaks, timers, shop, outside links, ads or data collection.
- [ ] Works at 130% text size and with reduce-motion on.
- [ ] Age band is stored on the device only.
- [ ] Edhita has approved the design (issue #7).

## 16. Open questions for PM (all marked [PLACEHOLDER] above)

1. What are the real destinations behind Learn, Play and Listen?
2. Is there a star or badge system? What earns a star?
3. What else is in the Grown-ups area? (The gate method is settled: PR #16 §3b.)
4. Who records the audio, and are Arabic words checked by a fluent speaker?
5. Is a break reminder wanted?
6. Is an Arabic (RTL) version planned for launch?
