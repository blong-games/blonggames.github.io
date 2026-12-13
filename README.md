# Blong Games

Official bilingual website for Blong Games, Federico Ahumada’s independent game studio and testing portfolio.

The app opens with the existing brand identity and two actions: Games and Testing. Games keeps the unrevealed project private. Testing lists accepted playtests, with searchable cards and individual game details. The EN / ES switch remembers the visitor’s choice; the first visit uses the browser language, with English as the fallback.

## Local development

Use Node 22.12+ or Node 24+. Run `npm ci`, then `npm run dev`. Run `npm run build` to produce `dist`, and `npm run preview` to inspect that production build.

## Content

- `src/content.js`: English and Spanish app labels.
- `src/data/playtests.js`: verified portfolio entries and public source links.
- `src/PlaytestPortfolio.jsx` and `src/portfolio.css`: searchable cards and game details.
- `src/main.jsx` and `src/styles.css`: app shell, language selection and brand styling.

Routes use hashes (`#games`, `#testing`, `#testing/<id>`) so direct links and browser history work on GitHub Pages without server routing.

Acceptance is recorded separately from work performed. An accepted invitation does not assert a completed test, employment or a studio partnership. Descriptions are original summaries of public game pages. Media stays on its original host; videos load on demand. Each entry links to the source on player.gg.

Do not put credentials, access keys, private invitation links or confidential playtest material in this public repository. Account access is used only to verify the participation list; there is no account integration or automatic synchronization in the public app.

## Publishing

The existing GitHub Pages workflow runs manually from GitHub Actions after the intended changes have been pushed. It builds and deploys `dist`; the custom domain is configured as `blong.games`.
