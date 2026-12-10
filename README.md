# Noor

Noor is an Islamic learning app for children aged 3 to 12. It is a Technovation Girls project. The goal is the App Store.

This repository holds the starter app. It is built with Expo (React Native and TypeScript). This stack is a proposed default. It is waiting for Edhita's OK.

The app collects no data. It has no ads, no tracking and no links that leave the app.

The iOS bundle id and the Android package name are placeholders (`com.example.noor`). Edhita will choose the real names.

## Run the app

You need Node.js 22.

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

- `src/theme.ts` holds the colours. Blue, indigo and gold only. Do not add green.
- `src/screen-scroll.tsx` centres a screen when it fits, and scrolls when it is too tall.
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
