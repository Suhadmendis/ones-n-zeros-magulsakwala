# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Active development. React 19 + PHP backend for magulsakwala.lk — a Sri Lankan matrimonial service.

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — production build to `dist/`
- `npm run prerender` — after a build, pre-renders the public pages to `dist/_prerender/*.html` with headless Chrome (`scripts/prerender.mjs`); `public/.htaccess` serves them so crawlers and WhatsApp/Facebook previews get per-page titles and content. `npm run build:prod` does both. CI runs it on every deploy.
- `npm run preview` — serve the production build locally
- `npm run lint` — run ESLint over the project

There is no test runner configured yet.

## Architecture

- Plain JS (no TypeScript), ES modules, React 19, bundled with Vite 8 (`@vitejs/plugin-react`, SWC-free default config).
- Entry point: `src/main.jsx` mounts `<App />` from `src/App.jsx` into `#root` (defined in `index.html`) inside `StrictMode`.
- Single-component app currently — no router, no state management library, no component directory structure established yet. When adding features, decide component/folder layout since none exists.
- Static assets referenced via `src/assets/` (imported into JSX) vs `public/` (referenced by absolute path, e.g. `public/icons.svg` used via `<use href="/icons.svg#...">`).
- ESLint config (`eslint.config.js`) uses flat config format with `@eslint/js` recommended rules, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh` (Vite-specific fast-refresh rule). Lint scope is `**/*.{js,jsx}`, `dist/` ignored.

## Backend

- Backend is **PHP, not Node.js** — target hosting panel (cPanel) doesn't support Node. Lives in `api/` at repo root (plain PHP files, PDO + MySQL, no framework).
- Endpoints: `api/content.php` (GET), `api/register.php` (POST, multipart), `api/health.php` (GET). Frontend calls them with the `.php` extension (e.g. `fetch('/api/content.php')`).
- `api/config.php` (gitignored) holds the DB credentials for **both** environments and picks one automatically: `local` on the Mac (`PHP_OS_FAMILY === 'Darwin'`) or for requests to localhost → `127.0.0.1:3307` (SSH tunnel to the server's MySQL); otherwise `server` → `localhost:3306`. `APP_ENV=local|server` overrides. The same file is uploaded to the server as `api/config.php`; `api/config.production.php` is an identical copy.
- **DB is live** — there is one database (`magulsak_db` on the cPanel server). Locally it is reached through the SSH tunnel on port 3307, so `php api/migrate.php` or `php tools/db.php` locally hits the production database directly. "Connection refused" locally means the tunnel isn't running.
- Deploy: build frontend (`npm run build`) into `dist/`, upload `dist/` contents + `api/` to the panel's web root as siblings. `public/.htaccess` handles SPA routing and lets `/api/*` pass through.
- Build with content inlining: `php -S localhost:8000 &` then `npm run build` — Vite plugin fetches `content.php` at build time and embeds it in HTML for Googlebot.
- Local API dev: run `php -S localhost:8000` from repo root; Vite's dev server proxy forwards `/api` to it (`vite.config.js`).

- Public contact details (phone, WhatsApp, socials) live in one place per side: `src/constants/contact.js` (frontend, also feeds `index.html` via a Vite plugin) and `api/contact.php` (backend, e.g. the registration confirmation email). Keep the two in sync.

## Database toolset

No MCP for this DB. Use `tools/db.php` to perform any database operation directly from the CLI.

```
php tools/db.php tables                           # list tables + row counts
php tools/db.php describe <table>                 # show columns + types
php tools/db.php count <table>                    # row count
php tools/db.php select <table> [limit] [where]   # fetch rows (default limit 20)
php tools/db.php insert <table> '<json>'          # insert row
php tools/db.php update <table> '<json>' '<where>'# update rows
php tools/db.php delete <table> '<where>'         # delete rows
php tools/db.php sql '<query>'                    # raw SQL
php tools/db.php truncate <table>                 # empty table
```

When the user asks to do anything with the database (inspect, insert, update, delete, seed, migrate data), use this tool via Bash — do not write one-off PHP scripts. The tool reads from `api/config.php` so it connects to whatever DB is configured there (currently `magulsak_db` on the remote cPanel server at `209.42.255.1`).

## Design reference

`design-reference/` is **read-only**. Never edit, create, or delete files inside it. It exists solely as a reference for understanding the desired look and feel to apply to the actual source files in `src/`.

## Dev instructions (`dev-instructions/`)

Only two folders live here:
- `bugs/` — open problems to fix. **When an issue is fixed, remove it from its file** (and update the counts); files list only what is still open. Delete a file once it has nothing open.
- `devs/` — development guides, tasks and reference material (e.g. `seo-keywords.md`, `google-indexing.md`).

### Session start: ask about open bugs

At the start of every new session, check `dev-instructions/bugs/`. If it has at least one open bug, ask the developer before doing anything else: "There are open bugs in `dev-instructions/bugs/`. Are you going to work on them in this session?"

- **Yes:** work from the bug files, and remove each bug once it is fixed.
- **No:** skip it and continue with what the developer asked. Don't ask again in that session.
- **No open bugs:** don't ask.
