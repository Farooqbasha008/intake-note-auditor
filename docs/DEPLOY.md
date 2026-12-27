# Stage 7 — Ship

## What ships

- The static app on GitHub Pages: `index.html`, `assets/`, `src/`, `data/cases/`. No server, no build, no key.
- A tagged release with the source archive, so "runnable release" is literally true even if Pages is down.

## Why GitHub Pages

The app has no backend. Pages serves the repository as-is, which means the deployed artefact is the reviewed commit — there is no build step that could differ from what was tested. The alternative, a Vercel/Netlify deploy, adds an account, a build and a second source of truth for zero benefit here.

## Enable it (one time)

1. Repository → **Settings** → **Pages**.
2. Source: **Deploy from a branch**. Branch `main`, folder `/ (root)`. Save.
3. Wait for the first build (about 30 seconds), then open the URL shown: `https://<owner>.github.io/intake-note-auditor/`.

`?case=c03` deep-links straight to a case, which is useful when sharing a specific failure in a post or a message.

## Verify a deploy

- The page loads with case c01 selected and shows **Pass**, score 100.
- Switching to `c03` flips the gate to **Needs clinician review** with one danger sign: chest pain with a cardiac feature.
- `?case=c16` shows the Tanglish case: breathlessness at rest missed.
- The browser console has no errors and the network tab shows only same-origin requests.

## Rollback

Pages serves `main`. To roll back, revert the offending commit on `main`; the site follows within a minute. There is no cache to purge beyond the browser's.

## Release

```bash
git tag -a v1.0.0 -m "Intake Note Auditor v1.0.0"
git push origin v1.0.0
gh release create v1.0.0 --title "v1.0.0" --notes "First working release: 26 cases, 15 unit tests, eval gate green."
```

The release notes should carry the eval table, not adjectives.

## Operational notes

- No secrets, no environment variables, no analytics, no third-party fonts or scripts. The page makes zero outbound requests after load.
- Because there is no backend, there is nothing to keep running and no cost.
