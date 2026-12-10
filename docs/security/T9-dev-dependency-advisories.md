# T9: dev-only dependency advisories

**Status:** Accepted for now (December 2026)
**SDK:** Expo SDK 58. We stay on SDK 58.

## What we found

`npm audit` reports moderate issues. Some are in Jest, which is only used to run tests. With dev tools left out, three moderate issues remain. They are in `minimatch`, used by `@expo/fingerprint`, which the `expo` package uses while building. That is Expo tooling. It is not a screen, and it is not part of what a child uses in the app.

CI runs:

```bash
npm audit --omit=dev --audit-level=high
```

That step fails the build if a high or critical issue appears in production dependencies. These moderate tooling findings do not fail the build.

## Why we are not forcing a fix

`npm audit fix --force` would downgrade Expo from SDK 58 to SDK 52. That is a large step backwards. We do not take it.

npm overrides were considered and skipped. A safe, small override was not obvious, so we left the versions that Expo SDK 58 chose.

## Where this note belongs

`docs/SECURITY.md` is on an open pull request and is not on this branch yet. When that pull request merges, fold this note into `docs/SECURITY.md` under threat T9. Do not keep two copies after that.
