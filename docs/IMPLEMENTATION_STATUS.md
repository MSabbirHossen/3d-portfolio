# Dynamic 3D Portfolio & Personal CMS — Implementation Status Tracker

**Document ID:** PORTFOLIO-STATUS-001  
**Last Updated:** 2027-01-01  
**Current Phase:** Phase 1 — Finish the foundation  
**Overall Status:** Phase 0 done. Phase 1 reopened: it was marked done on 2026-10-13 with tasks and gate items still missing.  
**Plan:** `docs/IMPLEMENTATION_PLAN.md` v2.0 (order changed by ADR 0003)

---

## Phase Gate Summary

| Phase | Title | Status | Notes |
|---|---|---|---|
| **0** | Audit | **Done** | Commits `6d68774` to `5ba79dd`. Describes the existing site as of 2026-10-13 |
| **1** | Finish the foundation | **In progress** | `6b06de1` to `d938101` delivered part of it. Gate G1 not passed |
| **2** | Content and public pages | Not started | Waits for G1 |
| **3** | The 3D hero | Not started | Waits for G2; art direction may start earlier |
| **4** | Public launch | Not started | Waits for G3 |
| **5** | Database, login and security | Not started | Waits for G4 and the owner's accounts |
| **6** | Projects and media CMS | Not started | Waits for G5 |
| **7** | Remaining CMS and contact inbox | Not started | Waits for G6 |
| **8** | Import content and switch to the database | Not started | Waits for G7 |
| **9–12** | Audience pages, blog and research, integrations, experiments | Not started | Planned after Release 2 |

---

## Detailed Task Breakdown

### Phase 0 — Repository Audit & Migration Inventory

| Task ID | Description | Status | Commit | Verification Evidence |
|---|---|---|---|---|
| **IMP-P0-01** | Inspect legacy repository, log branch, commit, directory structure, runtime | **Done** | `719583a` | Cloned `MSabbirHossen.github.io` commit `db32ec579b7af695ee785ed38f2c23541ae8e2ab`, analyzed in `docs/AUDIT.md` |
| **IMP-P0-02** | Enumerate legacy routes, components, and interactive dependencies | **Done** | `719583a` | Component matrix & route analysis documented in `docs/AUDIT.md` |
| **IMP-P0-03** | Extract all source records and media assets into structured catalog | **Done** | `babdc0c` | 97 content & asset records cataloged in `docs/CONTENT_INVENTORY.csv` |
| **IMP-P0-04** | Document issues register, security findings, and technical debt | **Done** | `2d8a31a` | Security findings (EmailJS) and data quality issues documented in `docs/AUDIT.md` |
| **IMP-P0-05** | Map legacy data to MongoDB schemas, slug policies, and sample fixtures | **Done** | `ddb9702` | Complete mapping matrix and JSON fixtures in `docs/MIGRATION.md` |
| **IMP-P0-06** | Resolve PRD/TRD conflicts, domain strategy, and initialize tracker | **Done** | `8507b69` | `docs/ADR/0001-phase-0-scope-reconciliation-and-domain-strategy.md` & `docs/IMPLEMENTATION_STATUS.md` |

---

### Phase 1 — Application Foundation & Design System

| Task ID | Description | Status | Commit | Verification Evidence |
|---|---|---|---|---|
| **IMP-P1-01** | Next.js App Router, strict TypeScript, Tailwind CSS, .env.example, .gitignore | **Done** | `6b06de1` | `npm run build` & `npm run typecheck` pass with zero errors |
| **IMP-P1-02** | UI primitives (`Button`, `Badge`, `Card`, `Input`, `Textarea`), `Navbar`, `Footer`, `Container` | **Partly done** | `a929ad3` | Components exist. The approved tokens and light theme are missing; see `IMP-P1-08` and `-09` |
| **IMP-P1-03** | Domain services, repository interfaces, Zod schemas, API error/response envelopes, ADR 0002 | **Done** | `d99681e` | GET `/api/v1/projects` endpoint and domain publication tests pass |
| **IMP-P1-04** | Testing infrastructure with Vitest, jsdom, React Testing Library, starter test suite | **Done** | `d938101` | 11 unit tests passing across 3 test files; `npm test` exit code 0 |
| **IMP-P1-05** | CI, Playwright smoke test, formatting check | Not started | — | No `.github/` folder; Playwright and Prettier are not installed |
| **IMP-P1-06** | 404, error and loading screens, skip link, default metadata | Not started | — | Only basic metadata exists |
| **IMP-P1-07** | Upgrade Next.js and other flagged packages | Not started | — | `npm audit` on 2027-01-01: 3 critical, 3 high, 8 moderate. Includes `next` 16.4.0 |
| **IMP-P1-08** | Apply the design brief's tokens | Not started | — | Code uses sky blue and `#090d16`; the brief sets violet, cyan and `#09090F` |
| **IMP-P1-09** | Light, dark and system themes | Not started | — | The layout is fixed to dark |
| **IMP-P1-10** | Remove links to missing pages | Not started | — | `/projects`, `/skills`, `/certifications`, `/experience`, `/contact` and `/admin/login` do not exist |
| **IMP-P1-11** | Public API path and owner UID variable name | Not started | — | Endpoint is still `/api/v1/projects` |

---

## Checks run on 2027-01-01

Run on commit `d3d676e` with Node 24.22.3 after `npm ci`.

| Check | Result |
|---|---|
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | Passed, 11 of 11 |
| `npm run build` | First run stopped with a security warning about Next.js 16.4.0. Second run passed |
| `npm audit` | 14 vulnerable packages |

---

## Gate G1 Checklist

- [x] Next.js App Router with strict TypeScript.
- [x] UI components and responsive layout shell.
- [x] Service and repository layer with Zod validation (ADR 0002).
- [x] Unit tests running.
- [ ] No unexplained critical or high advisories.
- [ ] Design tokens match the brief.
- [ ] Light and dark themes work.
- [ ] No broken links.
- [ ] 404, error and loading screens.
- [ ] CI passes from a fresh clone.
- [ ] Owner approval.
