# Noor

Noor is an Islamic learning app for children aged 3 to 12. It is a Technovation Girls project. The goal is the App Store.

This repository holds the starter app. It is built with Expo (React Native and TypeScript). This stack is a proposed default. It is waiting for Edhita's OK.

The app collects no data. It has no ads, no tracking and no links that leave the app.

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
- `src/app/index.tsx` is the home screen.
- `src/app/learn.tsx` is the second screen.
- `src/app/_layout.tsx` joins the screens so you can move between them.
- `tests/home-screen.test.tsx` is the test for the home screen.

## Colours

The designer can replace the palette later by editing `src/theme.ts` only. Screens should use those colour names, not new colour codes of their own.
