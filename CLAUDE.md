# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Active development. React 19 + PHP backend for magulsakwala.lk — a Sri Lankan matrimonial service.

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — production build to `dist/`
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
- `api/config.php` (gitignored) holds live DB credentials. `api/config.production.php` is the server copy (upload as `api/config.php` on deploy).
- **DB is live** — `config.php` points to the remote server DB (`magulsak_db` at `209.42.255.1`). Running `php api/migrate.php` or `php tools/db.php` locally hits the production database directly. No separate migration step needed on deploy — schema changes applied locally take effect immediately.
- Deploy: build frontend (`npm run build`) into `dist/`, upload `dist/` contents + `api/` to the panel's web root as siblings. `public/.htaccess` handles SPA routing and lets `/api/*` pass through.
- Build with content inlining: `php -S localhost:8000 &` then `npm run build` — Vite plugin fetches `content.php` at build time and embeds it in HTML for Googlebot.
- Local API dev: run `php -S localhost:8000` from repo root; Vite's dev server proxy forwards `/api` to it (`vite.config.js`).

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
