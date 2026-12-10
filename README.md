# Noor

Noor is an Islamic learning app for children aged 3 to 12. It is built for Technovation Girls. The goal is an App Store release.

A starter app exists in pull request #17. It is not on `main` yet. The app collects no data. It has no ads, no tracking and no links that leave the app.

The iOS bundle id and the Android package name are placeholders (`com.example.noor`). Edhita will choose the real names.

## Status

A starter app exists (see pull request #17). It is not on `main` yet.

## Proposed tech stack

**Expo SDK 58 (React Native, TypeScript). Proposed, waiting for Edhita's approval.**

This is only a proposal. It is not decided yet.

## How to run it

Run these after pull request #17 is merged. You need Node.js 22.

Install the tools, once:

```bash
npm install
```

Start the app with one command:

```bash
npm start
```

A menu opens in the terminal.

- Press `w` to open the app in a web browser.
- Or scan the QR code with the Expo Go app on a phone.

You can also start the web version directly:

```bash
npm run web
```

Before you start the app, tell the Expo tool not to send usage data. Set `EXPO_NO_TELEMETRY` to `1`.

On a Mac or Linux:

```bash
export EXPO_NO_TELEMETRY=1
```

On Windows PowerShell:

```powershell
$env:EXPO_NO_TELEMETRY = "1"
```

The checks on GitHub already set this.

## Check the code

```bash
npm run lint
npm run typecheck
npm test
```

- `npm run lint` checks that the code follows the style rules.
- `npm run typecheck` checks the TypeScript types.
- `npm test` checks that the home screen shows the word Noor.

## Where things live

These paths are in pull request #17.

- `src/theme.ts` holds the colours. Blue, indigo and gold only. Do not add green.
- `src/app/index.tsx` is the home screen.
- `src/app/learn.tsx` is the second screen.
- `src/app/grown-ups.tsx` is the screen for parents and carers. It checks the parent gate itself, so a direct link still shows the gate.
- `src/parent-gate.tsx` is that gate.
- `src/app/_layout.tsx` joins the screens so you can move between them.
- `tests/home-screen.test.tsx` checks the home screen.
- `tests/grown-ups-screen.test.tsx` checks that a direct open shows the gate, not the notes.
- `docs/security/T9-dev-dependency-advisories.md` records the decision to stay on Expo SDK 58.

## Colours

The designer can replace the palette later by editing `src/theme.ts` only. Screens should use those colour names, not new colour codes of their own.

## Team workflow

Work moves through these steps, in order:

1. Design
2. Build
3. Debug
4. QA
5. Security
6. Repo check
7. Edhita merges
8. Then docs

`main` only changes through a pull request that Edhita merges.

## Ground rules

**Brand**

- The brand colours are blue/indigo and gold.
- Never use green.

**Privacy and safety**

- No children's data collection without review.
- No user-to-user contact.
- No outside links.
- No ads or tracking.

## How to contribute

1. Create a branch for your work.
2. Make your changes on that branch.
3. Open a pull request into `main`.
4. Never push to `main`.
5. Edhita reviews and merges the pull request.

## Decisions

The decisions log is in [docs/DECISIONS.md](docs/DECISIONS.md). It records what was decided, when, and why.

## Roadmap

[Roadmap (added in a separate pull request)](docs/ROADMAP.md)
