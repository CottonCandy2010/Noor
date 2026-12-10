# Avatar builder: screen spec

**Status:** draft for Edhita's approval. Coder must not build until she approves (issue #8).
**Issue:** #8 Paper-doll avatar builder design
**Owner:** UI/UX Designer
**Stack (proposed, not yet approved):** Expo (React Native, TypeScript)
**Revision:** follow-ups for Security and the Critic on PR #20: "Start again" (6.6), parent-only "Delete all data" and the final gate (6.7), on-device storage (7 and 9), tab labels for ages 6-8 (4.3), layer order for Edhita (2.1b), Islamic items for a trusted adult (2.6).
**Brand:** Noor Design System (Notion, Bot Studio). Blue/indigo and gold. **Never green in the app's own screens.**

Mockups (390 x 844 points, drawn with placeholder shapes, not final art):

| File | Shows |
| --- | --- |
| `docs/design/mockups/avatar-6-8.svg` | Ages 6-8, recommended layout (A) |
| `docs/design/mockups/avatar-3-5.svg` | Ages 3-5, guided stepper |
| `docs/design/mockups/avatar-9-12.svg` | Ages 9-12, more reading |
| `docs/design/mockups/avatar-states.svg` | First time, loading, layer error, saved |
| `docs/design/mockups/avatar-options.svg` | Layout options A, B and C |
| `docs/design/mockups/avatar-reset-delete.svg` (and `.png`) | Start again button and confirm, Delete all data confirm, success and error (6.6, 6.7) |

The `.svg` files hold the same picture as the PNG files (PNG files are not in the repo, see `docs/design/mockups/README.md`). Source: `docs/design/mockups/src/`.

---

## 1. Purpose

A child builds a small paper-doll avatar that looks a bit like them. The avatar then appears in Noor (home screen and rewards). It is **a drawing, never a photo**.

Success looks like this:
- A 4-year-old can finish with big taps and sounds, with no reading.
- A 7-year-old can find any part in two taps.
- An 11-year-old can see all their choices and change one thing quickly.
- Every child can make an avatar that fits their family, including a hijab, a kufi, shalwar kameez, a dupatta or a hoodie.

## 2. The avatar system

### 2.1 Layers and fixed stacking order

One base body plus six choosable layers. Drawn **bottom to top** in this order. The order never changes.

| z | Layer id | What it is | Choice rule |
| --- | --- | --- | --- |
| 1 | `skin` | Face, neck, hands and feet in the chosen skin tone (face features are painted on this layer) | Required. 4-6 tones |
| 2 | `body` | Base body: white long-sleeve top and leggings. Not choosable | Fixed |
| 3 | `bottom` | Shalwar, skirt, trousers | "Plain" shows the base leggings |
| 4 | `top` | Kurta, hoodie | "Plain" shows the base top |
| 5 | `hair` | Hair | "None" allowed |
| 6 | `headwear` | Kufi, hijab | "None" allowed |
| 7 | `accessory` | Dupatta, glasses, beads, brooch | "None" allowed. One at a time in v1 |

**Why this order** (short reasons):
1. **Skin first (bottom).** The skin art is only face, neck, hands and feet. Clothes then sit over the neck, wrists and ankles, so nothing pokes out.
2. **Body second.** The white base clothes mean the avatar is never undressed, even before the child picks clothes. It also hides the join between skin and clothes.
3. **Bottom before top.** A long kurta or hoodie must hang over trousers.
4. **Hair above clothes.** Long hair falls over the shoulders and over the top.
5. **Headwear above hair.** A kufi or hijab sits on or over hair.
6. **Accessories last.** A sheer dupatta goes over the top. Glasses go over hair and hijab.

**Skin tone as separate art, not a colour tint.** The art is hand painted, with soft shading. A runtime tint turns it muddy and would also tint the white clothes. So each tone is its own painted skin layer. Fallback if art time runs out: a tint on one grey skin layer, with lower quality.

**Hijab and hair rule.**
- Each headwear item has a flag `hidesHair`. All hijabs set it to `true`. Kufis set it to `false`.
- When the chosen headwear has `hidesHair: true`, the app does **not draw** the hair layer. The saved hair choice stays in the config, so the hair comes back if the child takes the hijab off.
- The stage shows a small note: "Hair is under the hijab" (with audio).
- We hide the hair, not a short-hair variant. One less set of art to paint, and no strands showing through.
- Kufi art must be drawn so all three hair styles sit under it without bits poking out (see art check in 2.4).

**Nothing is tied to a boy or a girl.** There is no gender question. Every option is open to every child.

### 2.1b Layer order: **Needs Edhita's approval**

Issue #8 says: "Layers, in order: body, skin tone, hair, headwear, top, bottom, accessories." This spec uses a different order. Issue #8 does not say if "in order" means the drawing order (what is on top of what) or just the list of layers. Please decide.

| Position | Issue #8 order | This spec (drawing order, bottom to top) |
| --- | --- | --- |
| 1 | body | skin |
| 2 | skin tone | body |
| 3 | hair | bottom |
| 4 | headwear | top |
| 5 | top | hair |
| 6 | bottom | headwear |
| 7 | accessories | accessory |

**Why this spec proposes its order** (drawing order, bottom to top):
1. **Skin at the bottom, body above it.** The skin art is only the face, neck, hands and feet. The white base clothes go on top, so the avatar is never undressed and joins are hidden.
2. **Bottom before top.** A long kurta or hoodie hangs over the trousers.
3. **Hair, then headwear.** Long hair falls over the shoulders. A kufi or hijab sits on or over the hair, and a hijab hides the hair.
4. **Accessory last.** A sheer dupatta goes over the top. Glasses go over hair and hijab.

The issue order would put hair and headwear **under** the top and bottom. Then long hair could not fall over the shoulders, and a hijab or kufi could be covered by the top. So the spec order is about what covers what.

**The tabs on screen are a separate thing.** The tab order can follow issue #8 (body, skin, hair, headwear, top, bottom, accessories) or the spec order. It does not change the drawing. Proposed tab order, left to right: Skin, Hair, Head, Top, Legs, Extras. **Needs Edhita's approval** too.

**Options for Edhita:**
- **A (recommended):** keep the spec drawing order. It draws clothes and headwear correctly.
- **B:** use the issue #8 order as the drawing order. Simpler to match the issue, but hair and headwear can be hidden by clothes.


### 2.2 Options per layer (target, 3-6 each, "None" and "Plain" not counted)

Names are placeholders. Edhita can rename them.

| Layer | Have now | Target | Planned list |
| --- | --- | --- | --- |
| `skin` | 1 (warm medium, inside the base body) | 6 | `skin-1` to `skin-6`, light to dark. Existing warm medium becomes `skin-3` |
| `hair` | 3 | 6 | `side-swept-brown`, `long-brown`, `bob-brown` + `curly-puffs-brown`, `plaits-brown`, `short-black` |
| `headwear` | 3 | 5 | `kufi-cream-gold`, `kufi-white-blue`, `hijab-lilac` + `hijab-indigo`, `hijab-cream` |
| `top` | 1 | 5 | `kurta-green-cream` + `kurta-indigo-gold`, `kurta-gold-cream`, `hoodie-indigo`, `hoodie-cream` |
| `bottom` | 1 | 5 | `shalwar-green` + `shalwar-indigo`, `shalwar-cream`, `skirt-lilac`, `trousers-denim` |
| `accessory` | 1 | 5 | `dupatta-green-cream` + `dupatta-indigo-gold`, `glasses-round`, `prayer-beads`, `star-brooch` |

**About the green clothes.** The app's own screens never use green. Avatar clothes can be any colour, so the three green pieces stay. But green must be at most one option in each of top, bottom and accessory, and the starting avatar must not wear green. This keeps the builder looking indigo and gold.

### 2.3 Asset checklist and gaps

Priority **P0** = the builder works with 3 or more options in each layer (4 skin tones). **P1** = reaches the full target.

| Layer | Item | Status | Priority |
| --- | --- | --- | --- |
| body | Base body (white top and leggings), cut away from skin | Exists. Re-cut as its own layer | P0 |
| skin | `skin-3` (existing warm medium) cut from base body | Exists. Re-cut | P0 |
| skin | `skin-1`, `skin-2`, `skin-4` | **Gap** | P0 |
| skin | `skin-5`, `skin-6` | **Gap** | P1 |
| hair | `side-swept-brown`, `long-brown`, `bob-brown` | Exist. Re-export on shared canvas | P0 |
| hair | `curly-puffs-brown`, `plaits-brown`, `short-black` | **Gap** | P1 |
| headwear | `kufi-cream-gold`, `kufi-white-blue`, `hijab-lilac` | Exist. Re-export | P0 |
| headwear | `hijab-indigo`, `hijab-cream` | **Gap** | P1 |
| top | `kurta-green-cream` | Exists. Re-export | P0 |
| top | `kurta-indigo-gold`, `hoodie-indigo` | **Gap** (hoodie is missing) | P0 |
| top | `kurta-gold-cream`, `hoodie-cream` | **Gap** | P1 |
| bottom | `shalwar-green` | Exists. Re-export | P0 |
| bottom | `shalwar-indigo`, `shalwar-cream` | **Gap** | P0 |
| bottom | `skirt-lilac`, `trousers-denim` | **Gap** | P1 |
| accessory | `dupatta-green-cream` | Exists. Re-export | P0 |
| accessory | `dupatta-indigo-gold`, `glasses-round` | **Gap** | P0 |
| accessory | `prayer-beads`, `star-brooch` | **Gap** | P1 |

Totals: 33 layer images at full target (6 skin + 1 body + 6 hair + 5 headwear + 5 top + 5 bottom + 5 accessory). 11 exist (to re-export). **22 are new:** 9 are P0 and 13 are P1.

Also needed:
- Audio name for every option (see 8.4).
- Icons for the six tabs (drawn in the mockup, final art to be made in the Noor icon style).
- A "None" and a "Plain" tile icon (circle with a line through it, drawn in the mockup).

### 2.4 Export rules (one shared canvas so layers line up)

| Rule | Value |
| --- | --- |
| Canvas size | **1024 x 1536 px** (2:3). Every layer is exactly this size. Never crop a layer |
| Format | PNG-32, sRGB, **transparent background** |
| Position | Avatar centred on the vertical line x = 512 |
| Feet line | Soles end at y = 1440 (96 px clear margin at the bottom) |
| Safe margin | Keep 96 px clear on all sides. Hijab, hair and dupatta must fit inside |
| Guides | All layers are made on the same Canva template that holds the base body as a locked guide layer. The exact guide numbers (head top, neck, shoulders, hands) are read off the real base body art and saved in `avatar/manifest.json` as `anchors` |
| No baked shadows | No drop shadow or ground shadow in any layer. The app draws the ground shadow |
| No overlap tricks | Each layer holds only its own part (a top has no neck skin). Neck, hands and feet belong to `skin` |
| File size | Aim for 250 KB or less each. Total about 8 MB. **Bundle all art inside the app**, so it works offline |
| Style | Soft pastel, hand painted, soft thin outlines, same line colour on all layers |
| Colour | Avatar clothes can be any colour. Keep to the soft pastel palette. No logos, no text, no copyrighted characters or patterns |
| Eyes | Painted on the `skin` layer. Glasses sit above the eyes on the `accessory` layer |
| Hoodie | Draw the hood **flat down** on the shoulders. It must not poke above or behind the neck. It must look fine under a hijab and a kufi |
| Dupatta | Semi-transparent. Check it over every top and over a hijab |

**Art check matrix (before handing to Coder):** every hair x every kufi (no hair pokes out); every top x every bottom (no gap at the waist); every top x every hijab (no hood or collar shows); dupatta x every top x hijab; glasses x every skin, hair and headwear.

### 2.5 File naming

```
avatar/
  manifest.json                      list of all options (see 7)
  body/base.png
  skin/skin-1.png ... skin-6.png
  hair/<id>.png                      e.g. hair/long-brown.png
  headwear/<id>.png                  e.g. headwear/hijab-lilac.png
  top/<id>.png
  bottom/<id>.png
  accessory/<id>.png
  <layer>/thumbs/<id>.png            256 x 256, made by a script, not by hand
audio/avatar/
  layer/<layer>.en.mp3               "Hair", "Head", ...
  <layer>/<id>.en.mp3                "Lilac hijab", ...
  ui/<key>.en.mp3                    "Saved", "Pick your skin tone", ...
```

- Ids: lower case, letters, numbers and hyphens only. Pattern `<kind>-<colour>[-<trim>]`, e.g. `kurta-indigo-gold`.
- The file name must equal the `id` in the manifest. Never rename an id after release (saved avatars use it). To retire an option, set `retired: true` and keep the file.
- `.en` is the language code. Other languages (for example `.ar`) can be added later without moving files.
- Thumbnails are cropped from the layer with a fixed box per layer, then shown over the plain body. Proposed boxes in pixels (x, y, w, h): skin and hair and headwear `256, 64, 512, 512`; top `256, 540, 512, 512`; bottom `232, 900, 560, 560`; accessory `212, 230, 600, 600`. Designer fixes them once the real art is in.

### 2.6 Islamic items: **For Edhita to check with a trusted adult**

This is a list of the items in the avatar that have an Islamic meaning or link. It only **flags questions**. It does not make any religious ruling. Edhita should check each one with a trusted adult (for example a parent, teacher or imam) before the art is final.

| Item | Layer | Short description | Possible sensitivity: questions to ask |
| --- | --- | --- | --- |
| **Hijab** (lilac, indigo, cream) | headwear | A headscarf that covers the hair, neck and shoulders. Three colours planned | How much should it cover (neck, chest)? Should it be shown as everyday wear for children? Is any style or colour better avoided? |
| **Kufi, cream with gold eight-point star band** | headwear | A small cap with a gold band and a star | Is the eight-point star pattern fine on a cap? Is it OK for children to mix it with a hoodie or other casual clothes? |
| **Kufi, white knitted with blue band** | headwear | A white knitted cap with a blue band | Same questions as the cream kufi. Should there be more styles? |
| **Kurta / shalwar kameez** (light green kurta with cream embroidery, indigo and gold kurtas) | top | A long tunic worn with trousers. With shalwar trousers it makes a shalwar kameez | Is the name and look right for the families we want to reach? Should it be shown for all children, boys and girls? (The spec says every option is open to every child.) |
| **Shalwar trousers** (light green, indigo, cream) | bottom | Loose trousers that narrow at the ankle | Same as above. |
| **Dupatta** (light green sheer with cream trim, indigo) | accessory | A long sheer scarf, often worn over the shoulders or head | Should the dupatta be only over the shoulders, or can it also cover the head? Is it OK to wear it with a hoodie? With one accessory slot, glasses and a dupatta cannot be worn together (open question 5). |
| **Prayer beads** (tasbih) | accessory | A string of beads used to count prayers or remembrance of Allah | **Is it appropriate to show prayer beads as a fashion accessory on an avatar?** Some people may see this as disrespectful. Should it be removed, moved to a learning activity, or shown only in a prayer context? |
| **Star brooch** | accessory | A small gold star pin on the clothes | Is a star fine as decoration? Could it be confused with a religious or national symbol? (The Noor logo also has a star.) |
| **Round glasses** | accessory | Everyday glasses | No Islamic link known. Listed only so the list is complete. |
| **Hoodie** (indigo, cream) | top | A casual top with a hood | No Islamic link known. Question: is it fine next to the traditional clothes? Should the hood be drawn up or down? (Spec: hood flat down.) |
| **Eight-point star** (on the cream kufi band) | headwear detail | A geometric star pattern | Is it fine to use this pattern, or could it look like a symbol of something else? |

**Not in the plan yet, but might be asked about:** a thobe, an abaya, a prayer mat, a prayer cap for girls, Arabic calligraphy on clothes. None are planned. Add them only if Edhita and a trusted adult agree.

**For the adult check, please answer:**
1. Which items are fine as they are?
2. Which items should change (name, look, how they are worn)?
3. Which items should be removed (for example, prayer beads)?
4. Are there items we should add?

## 3. Big decision: layout of the builder

All three work on a phone. Sketch: `mockups/avatar-options.svg`.

### Option A: Big avatar on top, tabs below, grid of choices
Avatar fills the top half. A row of six part tabs sits under it. Under the tabs is a grid of choices for the selected part.
- **Pros:** the avatar is always big and visible; any part is two taps away; one pattern for all ages; easy to build in React Native (a tab row and a grid); easy to add a new layer later.
- **Cons:** six tabs are tight on small phones (see 4.5); a young child may not understand tabs.

### Option B: Avatar in the middle, part buttons around it
Six round part buttons sit round the avatar. Tapping one pops up its choices.
- **Pros:** playful; the avatar feels like the centre of the game.
- **Cons:** crowded on small phones; the pop-up hides the avatar; harder to make accessible (many floating targets, odd reading order); more custom code.

### Option C: Step by step
One part per step. Back and Next buttons. Big choices.
- **Pros:** very calm; best for ages 3-5; only one choice to make at a time.
- **Cons:** slow and boring for ages 9-12; hard to go back and change one thing; lots of taps.

### Recommendation: **Option A**, with the step-by-step controls from C for ages 3-5 only

- One layout means one set of code and one test plan for all ages.
- Ages 6-8 and 9-12 use the tab row (A).
- Ages 3-5 get a **stepper** in place of the tab row: big Back and Next arrows with the part icon between them and progress dots. The grid below is the same grid, just with bigger tiles. This gives the 3-5s the calm of C without a second screen.
- B is not recommended: crowded, and harder for screen readers.

**Edhita: please choose A (recommended), B or C.**

## 4. Layout per age band

Design size is 390 x 844 points. Safe areas are respected. All sizes below are in points (px in the design).

### 4.1 Common structure (top to bottom)

1. **Header:** Back button (left), title (centre, ages 6-12 only), Hear-instructions audio button (right)
2. **Stage:** the avatar on a soft glow, with Undo and Surprise-me buttons in the corners
3. **Part picker:** tab row (6-12) or stepper (3-5)
4. **Section heading + choice grid:** the choices for the selected part
5. **Save bar:** one big Save button at the bottom

### 4.2 Ages 3-5: pictures and audio, almost no text, huge buttons

See `avatar-3-5.svg`.
- **No words on screen.** Every control has an icon and a sound.
- Header: Back (80), Noor star (not a button), Hear-instructions (80).
- Stage: 262 high. Undo (72) bottom-left, Surprise-me dice (72) bottom-right.
- **Stepper (80 high):** Previous arrow (80), part icon (84 x 62), Next arrow (80), and six progress dots below. The Previous arrow is greyed out on step 1.
- **Grid:** 3 columns, tiles 100 x 100, gap at least 10. Selected tile has a thick indigo border, a big gold tick badge (34) and a lighter glow background. If a part has more than 6 tiles the grid scrolls up and down, and the third row peeks in as a clue.
- **Save:** a big gold button, 88 high, with an indigo tick and no word.
- Steps run in this order: skin, hair, head, top, legs, extras. The last step's Next arrow becomes the same as Save.
- Every tap plays the name of the thing: "Skin tone 3", "Lilac hijab".

### 4.3 Ages 6-8: short words, clear icons, rewards

See `avatar-6-8.svg`.
- Header: Back (56), title "My avatar" (32), Hear-instructions (56).
- Stage: 300 high. Undo (56) and Surprise-me (56) in the corners. A chip appears when hair is hidden: "Hair is under the hijab".
- **Tab row:** 6 tabs. Each tab has an **icon with a short text label under it**: Skin, Hair, Head, Top, Legs, Extras. The icons and the audio names stay.
  - Icon box: 56 x 52. Label: 18 (Nunito, bold), line 22. Gap between icon and label: 4. The whole tab, icon plus label, is one tap target, about 56 x 78.
  - Gap between tabs: 8. Six tabs fit across 390: 6 x 56 + 5 x 8 = 376.
  - Selected tab: filled indigo icon box with a gold icon, **and the label is underlined** (3 thick). The dot under the icon is removed, because the label sits there. The underline means it is not colour alone.
  - Why "Legs" and not "Bottom": "Bottom" is about 63 wide at 18 bold, wider than the 56 tab. "Legs" is about 40 wide. "Extras" is about 54 wide. All six labels fit on one line.
  - **Text scaling (up to 130%):** at 130% the labels are about 23. "Extras" grows to about 70 wide, too wide for one tab. Rule: labels may grow up to 130%, stay on one line, and must not be cut off. If a label would not fit, the **tab row scrolls sideways** (keep 8 gap). Do not shrink the text below 18. Do not wrap a label onto two lines. Coder to test at 130% on a 360-wide phone.
  - The label under a tab is the same word as the heading row below, so the child sees the part name twice.
- **Heading row:** part name (26, e.g. "Head") and the chosen item (20, e.g. "Lilac hijab").
- **Grid:** 4 columns, tiles 82 x 82, gap 10. No text under tiles (it will not fit at 20 px). The name plays as sound and shows in the heading row.
- **Save:** indigo button, 64 high, star icon and the word "Save" (24).
- **Reward:** one star burst when saved (see 6.4). No points, no counters.

### 4.4 Ages 9-12: more reading, progress and challenge

See `avatar-9-12.svg`.
- Header: Back (48), title "Build your avatar" (28), Hear-instructions (48).
- Stage: 276 high, split in two. Avatar on the left. On the right a **"Your look"** list (18) of the six choices, then Undo, **Redo** and Surprise-me (48 each).
- **Tab row:** 6 tabs, 52 x 52, icons only. Full names are read by screen readers and shown in the heading.
- **Heading row:** part name (26) and "Choose 1 of 6" (18).
- **Grid:** 3 columns, tiles 92 x 92 with the **name under each tile** (18, up to 2 lines). Grid scrolls up and down.
- **Progress:** "Your look" shows what each part is set to. No score.
- **Challenge (optional):** a small idea chip, "Idea: a look for Jumu'ah. Just for fun." It can be closed. It gives no reward and no timer. It rotates through ideas (Eid, Ramadan, school day, rainy day). Tapping it only gives a little prompt, it does not change the avatar.
- **Save:** "Save avatar" button, 56 high (20).

### 4.5 Small and large phones
- Design base is 390 wide. On phones narrower than 380, the tab row scrolls sideways (keep 8 gap) and the grid goes down one column count if tiles would be under the minimum size.
- On tablets, keep the same layout, centred, max width 520. Stage grows. Tile sizes stay the same.
- Landscape: lock to portrait for this screen in v1.

## 5. Components

| Component | Sizes (3-5 / 6-8 / 9-12) | Notes |
| --- | --- | --- |
| `BackButton` | 80 / 56 / 48 round | Indigo fill, gold chevron |
| `AudioButton` | 80 / 56 / 48 round | Indigo fill, gold speaker. Replays instructions |
| `AvatarStage` | 262 / 300 / 276 high | Soft cream glow. Draws the 7 layers in order. Ground shadow drawn by the app |
| `StageButton` (Undo, Redo, Surprise) | 72 / 56 / 48 round | Secondary style: mid-tint fill, 2 px indigo outline, indigo icon |
| `HairHiddenChip` | not shown / 20 text / in list | Tint fill, indigo text, eye-off icon |
| `PartTabs` | stepper / 56 icon + label / 52 | `tablist`. Ages 6-8: icon with a short label under it (4.3). Ages 9-12: icon only, with the dot. Selected = filled indigo + underline (6-8) or dot (9-12) |
| `PartStepper` (3-5 only) | 80 buttons | Previous, part icon, Next, progress dots |
| `OptionGrid` | 3 cols / 4 cols / 3 cols | `radiogroup`. Scrolls if too tall |
| `OptionTile` | 100 / 82 / 92 square | Tint fill, rounded 20-28. Selected: 4 px indigo border + tick badge + glow fill |
| `NoneTile` | same | Circle-with-line icon. Audio "No hat", "No glasses" etc. |
| `SaveButton` | 88 gold tick / 64 indigo / 56 indigo | Primary style, or Reward (gold) style for 3-5 |
| `SavedSheet` | full | See 6.4 |
| `LayerErrorBanner` | 6-12 | Rose fill, deep rose text, icon |
| `IdeaChip` (9-12) | 18 text | Warning-amber fill, indigo text, can be closed |
| `StartAgainButton` | 72 / 56 / 48 round | Secondary style. Icon: a circular arrow around a small star. See 6.6. Not shown when the avatar is already the default |
| `StartAgainConfirm` (sheet) | two big buttons | See 6.6 |
| `DangerButton` (grown-ups only) | 56 high | Deep rose fill `#8E1E45`, white label (8.67:1). Always paired with a plain **Cancel** button, which is the default. See 6.7 |
| `GrownUpGate` | full | The worded-sum task from PR #16 section 3b. See 6.7 |

Built on the shared button styles in the Noor Design System. Press = Pressed Indigo and a small shrink. Focus = 3 px gold outline with 2 px gap.

## 6. Colours, text, states

### 6.1 Colours (from the Noor Design System)

| Use | Colour |
| --- | --- |
| Screen background | Off-white `#FFFEF0` |
| Stage glow | Star Glow `#FEFAC2` fading to `#FFFEF0` then `#E5E6EF` at the edge |
| Primary buttons, back, audio, selected tab, badge | Indigo `#242C79` (pressed `#191F55`) |
| Icons and ticks on indigo | Gold `#FED14B` |
| Secondary buttons, unselected tabs, tiles | Mid tint `#D3D5E4` / Lighter tint `#E5E6EF` |
| Selected tile fill | Glow `#FEFAC2` with 4 px indigo border |
| Save button (3-5) | Gold `#FED14B` with indigo tick (indigo on gold is 8.44:1) |
| Body text | Dark Text `#101436` |
| Saved / success | Background `#CFEAF7`, text and tick `#0E4F6E` (teal-blue, never green) |
| Error | Background `#FBDCE4`, text `#8E1E45` |
| Idea chip | Warning `#FFF1C9`, text indigo |
| Disabled | `#C9CAD3`, text `#101436` |

**Rules:** gold is only used on indigo (icons, ticks, stars) or as a button fill behind indigo. No gold text on light colours. No green anywhere in the screen's own chrome. The only green allowed is inside avatar art.

### 6.2 Text sizes (Baloo Bhaijaan 2 for headings and buttons, Nunito for body)

| Element | 3-5 | 6-8 | 9-12 |
| --- | --- | --- | --- |
| Title | none | 32 | 28 |
| Part name | none | 26 | 26 |
| Chosen item / list text | none | 20 | 18 |
| Tile names | none | none (sound) | 18 |
| Button label | none | 24 | 20 |
| Chips and banners | none | 20 | 18 |

Nothing is ever under 18. Arabic text, if used later, is 10-20% bigger.

### 6.3 Layer tab icons
Skin = drop, Hair = hair with fringe, Head = cap, Top = tunic, Legs = trousers, Extras = glasses. Rounded, simple, indigo on tint (gold on indigo when selected). Final icons to be drawn in the Noor icon style.

### 6.4 States

See `avatar-states.svg`.

| State | What the child sees | Sound |
| --- | --- | --- |
| **First time / empty** | No saved avatar. Plain body (white clothes), middle skin tone, Skin selected. Ages 6-12: a speech bubble "Pick your skin tone" points at the tabs. Ages 3-5: step 1 of 6 with a soft pulse on the first tile | "Let's make your avatar. Pick your skin tone." |
| **Loading** | Grey skeleton shape in the stage, skeleton tabs and tiles, pill with three pulsing gold stars "Getting ready". Save is grey and does nothing. Shown only if loading takes more than 200 ms, so it does not flicker | none |
| **Layer error** | The failed tile turns rose with a retry icon. A rose banner in the stage: "Could not load that one. Tap it to try again." The avatar keeps its last good look. Other tiles still work. Tapping the tile tries again. After 3 fails the tile is greyed and skipped | Soft "oops, try again" |
| **Empty part** (no options in manifest) | Tab greyed and skipped. Should never happen, so log it on the device | none |
| **Saved / success** | Dim background. Card with the avatar on a glow, a teal-blue tick, "Saved!" (32) and "Your avatar is ready.", buttons **Done** and **Keep editing**. Ages 3-5: no words, a big tick and a big pencil button. One gentle star burst, once | "Saved!" |
| **Unsaved changes** | Not shown as a state. See Back in 6.5 | none |
| **Start again confirm** | Dim background. Sheet with the question and two buttons. **Keep my avatar** is the default. See 6.6 | 3-5 and 6-8: the question is read aloud |
| **After Start again** | Avatar shows the default. Undo is enabled. A short note: "Started again. Tap undo to bring it back." (6-8 and 9-12 only, no words for 3-5). Fades after about 3 seconds. No timer is shown | "Started again." |

### 6.5 What every tap does

| Tap | Result |
| --- | --- |
| **Option tile** (not selected) | Layer changes at once. Tile gets the selected look. The name plays (3-5 and 6-8). Change is added to the undo list |
| **Option tile** (already selected) | No change. The name plays again |
| **None / Plain tile** | Removes that part (or shows the base clothes). Plays "No hat" etc. |
| **Option tile for a hijab** | Hair hides. Chip "Hair is under the hijab" appears. The saved hair choice is kept |
| **Tab** (6-12) | Shows that part's grid. Heading changes. Layer name plays (6-8 only if sounds are on) |
| **Stepper Next / Previous** (3-5) | Moves one part. The part name plays. Previous is greyed on step 1. On the last step, Next acts as Save |
| **Undo** | Goes back one change. Greyed when there is nothing to undo. Keeps up to 20 steps |
| **Redo** (9-12) | Re-applies an undone change. Greyed when none |
| **Surprise me** | Picks random **free** options for hair, top, bottom and accessory. **Skin tone and headwear stay as they are** (they are part of who the child is). Can be undone. Nothing is locked, nothing is paid |
| **Hear instructions** (speaker) | Plays "Pick a part, then pick a look" |
| **Save** | Writes the avatar on the device. Shows the Saved sheet |
| **Done** (Saved sheet) | Returns to the previous screen (home), which shows the new avatar |
| **Keep editing** (Saved sheet) | Closes the sheet |
| **Back, no changes** | Returns at once |
| **Back, with changes** | Ages 3-5: saves quietly and returns, so nothing is lost. Ages 6-12: a small box "Save your changes?" with **Save**, **Don't save**, **Keep editing**. Same sound and wording each time. No guilt text |
| **Phone back (Android) / swipe back (iOS)** | Same as Back |
| **Tap the layer error tile** | Tries to load that layer again |
| **Tap the idea chip** (9-12) | Shows a one-line prompt. No change to the avatar. The X closes it |
| **Start again** | Opens the Start again confirm sheet. Nothing changes yet. See 6.6 |
| **Keep my avatar** (Start again sheet) | Closes the sheet. No change. This is the default action |
| **Yes, start again** (Start again sheet) | Puts the avatar on screen back to the default. The old look goes on the undo list as one step. The saved avatar on the device changes only when the child taps Save. See 6.6 |
| **Grown-ups / Delete all data** | Not on the child screen. See 6.7 |

## 6.6 "Start again" (reset to the default avatar)

Requested by Security on PR #20.

**What it does.** Puts the avatar back to the default: `skin-3`, plain white base clothes, no hair, no headwear, no accessory. It is a child's action, so it is **not** behind the grown-up gate.

**Where it is.** A small secondary round button in the **top-right corner of the stage**. It is away from Undo and Surprise-me (bottom corners) and away from Save. It is plain, not bright. For ages 9-12 the "Your look" list is on the right of the stage, so the button sits above that list in the top-right corner.

**Confirm step.** Always asked. Tapping Start again opens a sheet. Nothing changes until the child confirms.

**Undoable.** Yes. The old look is pushed on the undo list as one step. Undo brings it back. This fits because the undo list already exists (6.5).

**Saved or not.** Start again changes the avatar **on screen** only. The saved avatar on the device changes only when the child taps **Save**. If the child goes Back without saving, the normal Back rule applies (6.5). So a mistaken reset can always be undone, or simply not saved.

**When the avatar is already the default.** The button is hidden (or disabled). There is nothing to reset.

| Age band | Button on stage | Confirm sheet: question | Buttons on the sheet | After confirming |
| --- | --- | --- | --- | --- |
| **3-5** | 72 round, icon only, no text. Audio on tap: "Start again?" | No words. A picture of the default avatar with a circular arrow. Audio: "Start again? Your avatar will go back to the first one." | **Keep my avatar**: 88 high, secondary, back-arrow icon, on the left, gets focus first. **Yes, start again**: 88 high, indigo, circular-arrow icon, on the right | Audio: "Started again." Undo (72) is enabled |
| **6-8** | 56 round, icon only | "Start again?" (32). "Your avatar will go back to the first one. You can undo it." (20) | **Keep my avatar** (secondary, default focus) and **Yes, start again** (indigo), 64 high each | Note "Started again. Tap undo to bring it back." |
| **9-12** | 48 round, icon only | "Start again?" (28). "This puts your avatar back to the first look. You can undo it." (18) | **Keep my avatar** (secondary, default focus) and **Yes, start again** (indigo), 56 high each | Same note |

Other rules:
- Closing the sheet any other way (Back, tap outside, phone back) = **Keep my avatar**.
- Start again is not a danger button. It is easy to undo, so it uses normal indigo, not rose.
- No guilt text. No "Are you sure you want to lose your lovely avatar?".
- It never deletes anything from the device by itself.

## 6.7 Parent-only "Delete all data" (behind the grown-up gate)

Requested by Security on PR #20. **This is not on the child's avatar builder screen.** It lives in the Grown-ups area, which is reached from the home screen. We do not design the whole Grown-ups area here. We only specify this one option and the gate in front of it.

**Source of the gate.** The starting point is [PR #16](https://github.com/CottonCandy2010/Noor/pull/16), `docs/PRIVACY-CHECKLIST.md`, **section 3b "Recommended grown-up gate for Noor"**. Section 3b recommends a sum written in words, a new random question each time, the answer never shown, spoken or hinted, and "Delete all data" behind the gate.

**The Security Analyst has now set the final gate.** It changes some details of 3b. This spec follows the final gate below.

| Point | PR #16 section 3b (written) | Final gate (Security Analyst) |
| --- | --- | --- |
| Opening the gate | Tapping a small "Grown-ups" button | **Press and hold for 3 seconds** on the small, plain Grown-ups **padlock** while a ring fills. A tap does nothing |
| Question | A sum in words, for example a subtraction | A **random two-digit × one-digit multiplication** in words. The first number is **13 to 49**, the second is **6 to 9**. Example: "Type the answer to twenty-seven times four" |
| Answer entry | Typed as a number | Typed on an **on-screen in-app number pad**. No system keyboard, no autofill. Key presses are never logged |
| After 3 wrong answers | Go back to the home screen with a calm message | A **60-second wait** with "Please ask a grown-up to try again in a minute". **No countdown**. The wait **survives a restart** |
| Asking again | Every time the grown-up area opens, and after the app is in the background | After **leaving the area** or **backgrounding the app** |
| Ages | Not stated | The **same gate for all ages** |
| PIN | Optional later | **No PIN in v1** |

Unchanged from 3b: a new question each time, the answer never shown, spoken or hinted, the gate works offline and sends no data, and "Delete all data" is behind the gate.

Note: the home screen spec (PR #19) describes a padlock with a 3-second hold, and marks the gate method as a placeholder. The final gate above matches the hold. The team should use this one gate everywhere.

### 6.7.1 Flow

1. Grown-up **presses and holds** the small, plain **Grown-ups padlock** for 3 seconds. A ring fills around it. A quick tap does nothing.
2. **Grown-up gate:** a multiplication in words. Answer typed on the in-app number pad.
3. Grown-ups area: **Delete all data** is one clear button, in the danger style.
4. **First confirm** (6.7.3).
5. **Second confirm** (6.7.3).
6. Success or error (6.7.5). Then back to first run.

### 6.7.2 The gate

**Grown-ups padlock button**
- Small and plain, not bright or animated.
- It sits in the **top-trailing corner** (top right in English) for **every age band**.
- Press and hold for 3 seconds. A ring fills while held. If the finger lifts early, the ring resets and nothing opens.
- A tap does nothing (no message, no sound that invites tapping).

**Question screen**
- Question in words: a number from **13 to 49** times a number from **6 to 9**. Example: "Type the answer to twenty-seven times four".
- A new random question each time the gate opens.
- Answer box, and an **on-screen in-app number pad** (0-9, delete). **No system keyboard. No autofill.** Key presses are never logged.
- Buttons: **Cancel** (secondary) and **Continue** (indigo).
- The screen reader reads the question. It never reads, shows or hints the answer.

**Wrong answers**
- Wrong answer line (calm): "That is not right. Please try again." **[For Security to confirm]**
- A new random question after a wrong answer. **[For Security to confirm]** whether the question changes.
- After **3 wrong answers**: a **60-second wait** with the message **"Please ask a grown-up to try again in a minute"**. No countdown, no timer shown.
- The wait **survives a restart** of the app. Store only the end time of the wait on the device.

**Asking again**
- Ask the gate again after leaving the grown-up area, and after the app goes to the background.

**Other rules**
- Same gate for all ages. No PIN in v1.
- Works offline. Sends no data.
- Child-facing wording if a child lands here: "This part is for grown-ups. Ask a grown-up to help." (PR #16 section 3b.)

### 6.7.3 Two confirm screens

Security asks for a **second confirm screen**. So there are two confirms after the grown-up taps **Delete all data**.

**First confirm**

| Part | Wording |
| --- | --- |
| Title | **Delete all data?** |
| Text | "This will delete the avatar and everything else Noor keeps on this device." (Proposed wording. Short, so the second screen carries the warning.) |
| Default button | **Cancel**. Secondary style. First in order and focused |
| Other button | **Continue**. Indigo. Goes to the second confirm. It does **not** delete |

**Second confirm (the one that deletes)**

| Part | Wording |
| --- | --- |
| Title | **Delete all data?** |
| Text | **"This deletes everything on this device. It cannot be undone."** |
| Default button | **Cancel**. Secondary style (mid-tint fill, indigo outline and text). It is first (top or left), it has focus when the screen opens, and it is what Back, Escape and tapping outside do |
| Danger button | **Delete all data**. Deep rose fill `#8E1E45`, white label (8.67:1). Not focused. Needs its own tap |
| Size | Buttons at least 48 high, 56 is better. Gap at least 8 |

Rules for both:
- Cancel on either screen goes back to the Grown-ups area. Nothing is deleted.
- On a phone the two buttons stack if they do not fit side by side. Cancel stays first (top).
- No countdown, no "type DELETE to confirm".

### 6.7.4 What gets deleted

**Delete all data** clears **everything Noor keeps on the device**:
- the age band
- avatar choices (the saved `AvatarConfig`)
- stars and progress
- settings
- downloaded or cached content
- local logs
- the undo and redo list in memory

Then it **goes back to first run**.

**Kept:** only the gate's **60-second wait time**, so the wait cannot be skipped by deleting.

**Not deleted:** the app itself.

**Server copy:** there is **no server copy today**. If one is ever added, it must be deleted too.

**Offline:** it works offline.

### 6.7.5 States

| State | What the grown-up sees |
| --- | --- |
| **Deleting** | Danger button shows a small spinner and "Deleting…". Both buttons ignore taps until it finishes |
| **Success** | Teal-blue tick (`#CFEAF7` / `#0E4F6E`) and "All data on this device has been deleted." The app then **goes back to first run**. No star burst, no celebration |
| **Error** | Rose banner (`#FBDCE4` / `#8E1E45`): "Could not delete. Please try again." Buttons: **Try again** and **Cancel**. The data is kept as it was, if the delete did not finish. If part was deleted, say so plainly: "Some data could not be deleted. Please try again." The grown-up can retry |
| **Cancel** | Nothing is deleted. Back to the Grown-ups area |

Delete should be **all or nothing**. If part of the data cannot be deleted, show the "Some data could not be deleted" message. Coder to confirm how the local store behaves.

### 6.7.6 Rules
- No child can reach this option without passing the gate.
- Never ask the child to confirm deleting.
- No countdown on the danger button. No "type DELETE to confirm". Simple and calm.
- No dark pattern: the option is easy to find for a grown-up, and Cancel is always the default.

## 7. Data model sketch (TypeScript)

```ts
// The seven layers in drawing order (bottom to top). Never reorder.
export const LAYER_ORDER = [
  'skin', 'body', 'bottom', 'top', 'hair', 'headwear', 'accessory',
] as const;
export type LayerId = (typeof LAYER_ORDER)[number];

// Layers the child can choose (body is fixed).
export type ChoosableLayer = Exclude<LayerId, 'body'>;

export type AgeBand = '3-5' | '6-8' | '9-12'; // set by the parent in setup, not by the child

// What we save. ON THE DEVICE ONLY. Never uploaded. No account needed.
export interface AvatarConfig {
  schemaVersion: 1;
  skin: string;              // required, e.g. 'skin-3'
  top: string | null;        // null = plain base top
  bottom: string | null;     // null = plain base leggings
  hair: string | null;       // null = none
  headwear: string | null;   // null = none
  accessory: string | null;  // null = none (one slot in v1)
  updatedAt: string;         // ISO time, local only
}

// One entry in avatar/manifest.json
export const DEFAULT_AVATAR: Omit<AvatarConfig, 'updatedAt'> = {
  schemaVersion: 1,
  skin: 'skin-3',
  top: null,
  bottom: null,
  hair: null,
  headwear: null,
  accessory: null,
};

export interface AvatarOption {
  id: string;                // equals the file name, e.g. 'hijab-lilac'
  layer: ChoosableLayer;
  label: { en: string };     // shown text and screen reader name
  image: string;             // 'avatar/headwear/hijab-lilac.png'
  thumb: string;             // 'avatar/headwear/thumbs/hijab-lilac.png'
  audio: { en: string };     // 'audio/avatar/headwear/hijab-lilac.en.mp3'
  hidesHair?: boolean;       // true for hijabs
  order: number;             // position in the grid
  retired?: boolean;         // keep file, hide from grid
}

export interface AvatarManifest {
  canvas: { width: 1024; height: 1536 };
  anchors?: Record<string, { x: number; y: number }>; // filled from the real base body art
  options: AvatarOption[];
}

// What the stage draws, bottom to top.
export function resolveLayers(cfg: AvatarConfig, m: AvatarManifest): string[] {
  const find = (layer: ChoosableLayer, id: string | null) =>
    id ? m.options.find(o => o.layer === layer && o.id === id) : undefined;
  const headwear = find('headwear', cfg.headwear);
  const out = [find('skin', cfg.skin)?.image ?? DEFAULT_SKIN_IMAGE, BODY_IMAGE];
  for (const layer of ['bottom', 'top', 'hair', 'headwear', 'accessory'] as const) {
    if (layer === 'hair' && headwear?.hidesHair) continue; // hijab hides hair
    const opt = find(layer, cfg[layer]);
    if (opt) out.push(opt.image);
  }
  return out;
}
```

**Rules for Coder**
- **Avatar choices are stored on the device only.** They are **never uploaded**. **No account is needed.** This matches the privacy section (9).
- Save with a local store only (for example AsyncStorage). **No network call.** No analytics event may carry avatar choices.
- `updatedAt` is kept on the device only. It is not sent anywhere.
- **Start again** replaces the working `AvatarConfig` with `DEFAULT_AVATAR` (skin-3, all else `null`) and pushes the old one on the undo list. It does not write to storage. Only **Save** writes.
- **Delete all data** removes the stored `AvatarConfig`, the undo list and everything else in 6.7.4. It keeps only the gate's 60-second wait time.
- If a saved id is not in the manifest (retired or removed), fall back to the default for that layer. Never crash.
- Undo list is in memory only (up to 20 `AvatarConfig` copies).
- Preload the 7 images in the current config first, then thumbnails for the selected tab, then other tabs when idle.
- Default avatar: `skin-3`, everything else `null`.
- "Surprise me" must keep `skin` and `headwear` unchanged.

## 8. Accessibility

### 8.1 Tap targets
All targets are at least 48. Ages 3-5: at least 72. Gaps are at least 8. Tab row: 6 x 56 + 5 x 8 = 376 fits 390.

### 8.2 Contrast (numbers from the Noor Design System)
- Gold on indigo 8.44:1. White on indigo 12.27:1. Indigo on tint 9.87:1. Dark text on off-white 17.60:1.
- Indigo on gold (3-5 Save tick) 8.44:1. Deep teal on success blue 7.10:1. Deep rose on error rose 6.80:1.
- Icon shapes against tiles are at least 3:1.
- Avatar art sits on a pale glow. Outlines are soft indigo-grey so the avatar edge is visible. Check the cream hijab and white kufi on the glow.

### 8.3 Not colour alone
- Selected = thicker border **and** tick badge **and** a lighter fill. Selected tab = fill **and** dot.
- Success = tick **and** word/sound, never only blue. Error = icon **and** words, never only rose.
- Skin tones go light to dark in order. Names are numbered ("Skin tone 3 of 6"), so a child or screen reader does not rely on colour.

### 8.4 Audio (every option has a name in sound)
- Every option, every layer name, every button and every message has a recorded audio name. The file list is in 2.5.
- Ages 3-5: sounds are always on (unless the phone is muted). Ages 6-8: on by default. Ages 9-12: off by default, can be turned on.
- Sounds are short (under 2 seconds), never loop, never start by themselves except the first-time instruction. A tap during a sound stops it and starts the new one.
- Who records the voice (a person or text-to-speech) is **not decided**. Edhita to choose. Do not ship a robotic voice without her OK.

### 8.5 Screen readers (VoiceOver and TalkBack)
- Tabs: `accessibilityRole="tab"`, label "Hair", state selected. Group has role `tablist`.
- Grid: `radiogroup`. Each tile: "Lilac hijab, 4 of 5, selected". None tile: "No hat, 1 of 6".
- Skin tile: "Skin tone 3 of 6, selected".
- Stage: one image with label "Your avatar: skin tone 3, indigo kurta, lilac hijab, cream shalwar". The label updates after each change. Announce "Hair hidden under hijab" when it happens.
- Buttons: "Back", "Undo", "Redo", "Surprise me, picks hair, clothes and extras", "Save".
- Start again button: "Start again. Puts your avatar back to the first look."
- Start again sheet: takes focus. Announces the question. Focus starts on **Keep my avatar**. Buttons: "Keep my avatar", "Yes, start again". After confirming: announce "Started again. Tap undo to bring it back."
- Grown-up gate: reads the question in words. **Never** reads, shows or hints the answer (PR #16 section 3b).
- Grown-ups padlock: label "Grown-ups. Press and hold for three seconds." A screen-reader user cannot easily press and hold, so the "activate" action opens the gate question directly. **[For Security to confirm]**
- The in-app number pad keys have labels "1" to "9", "0" and "Delete". The typed answer is not read out as it is typed. **[For Security to confirm]**
- Delete confirm screens (both): announce "Delete all data?" and the text. Focus starts on **Cancel**. Danger button label: "Delete all data. This cannot be undone."
- Order of focus: Back, Hear instructions, Start again, stage, Undo, Redo, Surprise me, tabs, grid, Save.
- The Saved sheet takes focus and announces "Saved. Your avatar is ready."

### 8.7 Colour of the danger button
- Deep rose `#8E1E45` with white text: 8.67:1 (AAA). Calculated with the same method as the design system.
- Danger is never shown by colour alone: the button says "Delete all data".

### 8.6 Other
- Respect "Reduce motion": no star burst, no pulse, no shrink. Use a plain fade.
- Respect the phone's text size up to 130% for ages 6-12 (layout wraps, nothing is cut off). Ages 3-5 have no text to scale.
- Switch Access and keyboards: all controls reachable, focus ring 3 px gold with 2 gap.
- No gestures needed. Everything works with a single tap. No drag, no long press, no time limit.

## 9. Privacy and safety

- The avatar is **a drawing instead of a photo**. The app never asks for a photo, the camera or the photo library here.
- No real faces. Avatar art is original (made in ChatGPT, assembled in Canva). No copyrighted characters, logos or patterns.
- **Avatar choices are stored on the device only. They are never uploaded. No account is needed.** The app works offline. (Issue #8 asks the Security Analyst to confirm.)
- Skin tone and headwear can show a child's background or faith, so they must never go into analytics, logs or crash reports.
- A grown-up can delete everything Noor saved on the device with **Delete all data**, behind the grown-up gate (6.7).
- No name or nickname field on this screen.
- Check this screen against the privacy checklist (issue #9) and the privacy notice work (issue #12) before launch.

## 10. No dark patterns

- **Everything is free and open from the first day.** No paid items, no coins, no gems, no "premium" parts.
- No loot boxes, no random unlocks, no "mystery" items. "Surprise me" only picks from options the child already has, and can be undone.
- No streaks, timers, countdowns, "only today" or "your friends have this" messages.
- No guilt or pressure: no sad faces, no "are you sure you want to leave?" tricks. The Back box (6-12) is plain and neutral, and the child can say "Don't save".
- No rewards for tapping more. The star burst appears once on save and has no points.
- No notifications from this screen. No ads. No links out.
- If a later version unlocks parts through learning, it must be **clear, fixed (not random), never paid, and never lost**. That needs Edhita's approval first.

## 11. Open questions for Edhita

1. Layout: A (recommended), B or C?
2. Names for skin tones. Proposed: plain numbers 1 to 6. OK?
3. "Surprise me" keeps skin tone and headwear unchanged. OK?
4. Who records the audio names, and in which languages (English now, Arabic later)?
5. One accessory at a time in v1 means glasses and a dupatta cannot be worn together. Is that OK, or should v1 allow two?
6. Green clothes: keep the three existing green pieces as one option each?
7. Should the avatar builder be open to children of all ages from the start, or only after setup (age band set by a parent)?
8. Layer order: keep the spec drawing order (A, recommended) or use the issue #8 order (B)? See 2.1b.
9. Islamic items: please check section 2.6 with a trusted adult.

## 12. Checks for finished work (Designer will check the build against this)

- [ ] Layers draw in the order in 2.1, once Edhita approves it (2.1b). Hair hides under any hijab and comes back.
- [ ] Ages 6-8: every tab has a short label under its icon. Labels fit at 18 and at 130% text size (or the row scrolls). Nothing is cut off.
- [ ] Every layer has 3-6 options. Skin has 4-6 tones.
- [ ] No green in the screen chrome. Colours match 6.1.
- [ ] Every tap target is at least 48 (72 for ages 3-5). Gaps at least 8.
- [ ] Text sizes match 6.2. Nothing under 18.
- [ ] All six states in 6.4 exist.
- [ ] Every tap in 6.5 does what the table says.
- [ ] Every option and button has a screen reader label and an audio name.
- [ ] Selected state is clear without colour.
- [ ] Saved on the device only. No network call from this screen.
- [ ] No paid items, timers, streaks or random unlocks.
- [ ] Reduce motion respected.
- [ ] Start again is on the stage, away from Save. It always asks first.
- [ ] Keep my avatar is the default in the Start again sheet. Back and tapping outside also keep.
- [ ] After Start again, Undo brings the old look back. The saved avatar on the device is unchanged until Save.
- [ ] Ages 3-5: Start again has an icon and audio, and no words.
- [ ] Delete all data is only reachable after the final gate (6.7): 3-second hold on the Grown-ups padlock (top-trailing corner), then a multiplication in words (13-49 × 6-9) on the in-app number pad. A new random question each time. The answer is never shown or spoken. No system keyboard, no autofill, key presses never logged.
- [ ] After 3 wrong answers: 60-second wait with "Please ask a grown-up to try again in a minute", no countdown, and the wait survives a restart.
- [ ] The gate is asked again after leaving the area or backgrounding the app. Same gate for all ages. No PIN.
- [ ] There are two confirm screens. The second says "This deletes everything on this device. It cannot be undone." Cancel is clear and is the default.
- [ ] Delete all data clears the age band, avatar choices, stars and progress, settings, downloaded or cached content and local logs, keeps only the gate wait time, works offline, and goes back to first run.
- [ ] In both delete confirm screens, Cancel is the default and has focus. The danger button is deep rose with a white label.
- [ ] Success and error messages appear as in 6.7.5.
- [ ] Avatar choices are stored on the device only, never uploaded, and no account is needed. Check with the network off and with a network monitor.
