# Development: Architecture & Scalability Remediation

**Type:** Development (large, multi-part)  
**Status:** Recorded — NOT started  
**Recorded:** 2026-12-15

An architecture, maintainability, scalability and production-readiness pass on the existing app. **Target: a well-structured modular monolith that can scale horizontally — not a rewrite.**
Related: `security-privacy-remediation.md` (must not be weakened; they overlap on schema/migrations, FKs, sessions, CSRF, deletion, error handling, logging).

## Principles / hard rules
- No full rewrite. Keep React + Vite and the PHP backend; incremental, smallest-safe changes; preserve behaviour.
- **Do NOT introduce** microservices, Kubernetes, Kafka, GraphQL, Redis, Elasticsearch, multiple DBs, event buses, API gateways, or a heavy ORM unless the current app genuinely requires it.
- Preserve UI, branding, layout, user flows, SEO, **Google Analytics and Google Search Console** (no change to GA ID/gtag, GSC verification, sitemap/robots unless strictly necessary).
- Never delete user data; never expose/commit secrets.
- Inspect the existing implementation before every change; run build/lint/tests after; check for regressions.

## 1. Audit & map current architecture
Review: React/Vite structure, `src/`, `api/`, DB connection + schema/migration code, auth, authorization, profile/photo/content/email handling, deployment config, GitHub Actions, env/config, frontend API communication, state, hooks, routing, reusable components, error handling, logging, tests, build config, dependencies.
Document the flow *Frontend → API → Business logic → Database → File storage → External services* and where responsibilities are mixed.

## 2. Separate DB connection from schema management (high priority)
- Remove request-time `CREATE/ALTER TABLE`, index creation, schema repair from `db.php`/`ensure_schema()`; runtime does connection + queries only.
- Introduce ordered `migrations/` (e.g. `001_initial_schema`, `002_…`): ordered, repeat-safe, auditable, reversible where practical, production-safe, **run explicitly at deploy**, never auto-run destructive ones.

## 3. Database relationships
Clear ownership (`users → profiles → photos`): PKs, FKs, unique constraints, indexes, NOT NULL, `ON DELETE` behaviour. Stop using email as the link when a stable `user_id` exists; check the `user_id → email → profile` fallback (legacy?) and move toward `authenticated user_id → profile.user_id`. Risky data migrations → documented plan, not automatic.

## 4. Separate PHP responsibilities (still a monolith)
Move from fat endpoint files toward controller → validation → service → repository → infrastructure (e.g. `api/controllers|services|repositories|validation|middleware|infrastructure|routes`). Only add layers that solve a real maintainability problem; no empty abstractions.
- Controllers: request, auth context, validation, call services, format response.
- Services: business rules, workflows, transactions.
- Repositories: queries/persistence.
- Infrastructure: DB connection, email, file storage, external services.

## 5. Database access
Keep prepared statements; centralise duplicated SQL; no heavy ORM. Check N+1, redundant/repeated queries, missing indexes, `SELECT *`/unneeded columns, unbounded queries, inefficient joins, queries that degrade as data grows.

## 6. Transactions & consistency
Use transactions only where atomicity matters (create user + profile; delete profile + related records; other multi-step ops that could leave partial state).

## 7. Photo / file storage abstraction
Storage interface with local-filesystem implementation now and object storage later. Centralise save / retrieve / delete / exists / metadata / key-path generation; no scattered hard-coded filesystem ops. Don't adopt cloud storage unless deployment requires it.

## 8. Application server state
Identify local temp state, local sessions, caches, uploads, locks, generated files, runtime state. Document which parts need shared infrastructure for multiple PHP instances behind a load balancer. No Redis/distributed systems without a current need.

## 9. Session architecture
Keep current PHP sessions; keep them small (identifiers, not profile objects); document the path to shared session storage.

## 10. Frontend architecture
Keep the visual design. Review components, pages, hooks, contexts, API calls, state, validation, loading/error states, routing, lazy loading, reusable components, duplicated logic and duplicated requests. Target flow UI → hooks/state → API client → backend; introduce an API client incrementally; no large state library unless needed.

## 11. API contracts
Consistent shapes for success, validation (field-level), authentication, authorization and server errors, plus pagination where applicable. Return intentional API representations, not raw DB rows; no internal details; frontend must not depend on accidental DB structure.

## 12. Error handling
One backend error strategy: no SQL errors, stack traces, paths, config, env vars, class names or DB structure in production responses; internal logging without sensitive data; predictable errors for frontend UI states.

## 13. Logging & observability
Log request failures, auth failures, security events, app errors, migration failures, external-service failures. Never log passwords, tokens, session IDs, reset tokens, full profile data, photos. Must support diagnosing across multiple instances. No expensive observability platform.

## 14. Background work
Identify future-async operations (emails, image processing, thumbnails, notifications, cleanup, imports). No queue now; structure code so it can sit behind a job/queue interface later (e.g. ProfileService → NotificationService → email provider).

## 15. Email architecture
Centralise email: formatting, SMTP/sender config, error handling, verification and reset emails — so providers can change without touching business logic.

## 16. Configuration management
Separate code from environment config (DB/email creds, API keys, storage, environment mode, URLs, feature config). No hard-coded secrets; dev/staging/production configurable without code changes.

## 17. Deployment architecture
Target pipeline: Build → Test → Deploy code → Run safe DB migrations → Verify. No manual production edits. Deploys must not overwrite uploads, env config, secrets, production-only files or backups. No GA/GSC changes.

## 18. Caching strategy
No blanket caching. Identify expensive queries, static/immutable assets, repeated config/content first; leave room for CDN + app cache + DB tuning; **caching must never be required for correctness**.

## 19. Database scalability
Review indexes, query patterns, data types, large text fields, photo metadata, timestamps, FKs, uniqueness, selectivity. No sharding; stay on one primary relational DB, read replicas only if later needed.

## 20. Security architecture
Do not weaken auth, authorization, CSRF, session security, rate limiting, upload validation, password security, OAuth validation or privacy controls. One authentication mechanism only — no duplicate implementations.

## 21. Testability
Make auth, registration, profile updates, photo ops, authorization, DB ops, business rules and error conditions testable. No abstractions purely for coverage; prioritise business logic and security boundaries. (There is currently no test runner.)

## 22. Dependency management
Review `package.json`, lockfiles, PHP deps, build deps: unnecessary, duplicated, outdated, vulnerable. Careful, tested upgrades only — no mass upgrade.

## 23. Do not over-engineer
(see Principles) — modular monolith that can scale horizontally is the target.

## 24. Target architecture (direction, not to deploy now)
CDN/WAF → Load balancer → PHP app instances 1..N → MySQL + (object) storage + external services; later a background-job abstraction for email/notifications/processing.

## 25–26. Preserve GA/GSC and the product
No changes to Google Analytics, Search Console, SEO, branding, colours, typography, layout, user flows, positioning, unless required to fix a genuine bug/architecture problem.

## 27. Implementation strategy
For each change: inspect → note the problem solved → smallest safe change → preserve behaviour → run tests/build → check regressions → next. Break large migrations into safe stages.

## 28. Final deliverable (when implemented)
Report with: current architecture; changes (files, directories, DB, migrations, API, frontend, deployment); scalability improvements (users, API requests, photos, DB records, multiple app servers, object storage, background jobs, caching, read replicas); what was intentionally NOT introduced; remaining limitations at larger scale; manual production migration steps; testing performed (build, tests, lint, migration tests, API tests, frontend tests, manual); production recommendation **READY / READY WITH CONDITIONS / NOT READY** with reasons.

## Final objective
A secure, maintainable, modular monolith with clear boundaries, strong DB integrity, stateless-friendly architecture, replaceable infrastructure components and a clear path to horizontal scaling — implemented in code, not just recommended, without over-engineering or breaking anything.

## Overlaps to coordinate with `security-privacy-remediation.md`
Schema/migration split (sec §14), FKs and duplicate email (sec §15–16), CSRF/session/rate-limit (sec §3, §10, §19), deletion + file cleanup (sec §5), error handling/logging (sec §18). Do these once, in one design, to avoid two competing implementations.
