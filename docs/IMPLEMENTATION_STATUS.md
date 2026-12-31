# Dynamic 3D Portfolio & Personal CMS — Implementation Status Tracker

**Document ID:** PORTFOLIO-STATUS-001  
**Last Updated:** 2027-01-01  
**Current Phase:** Phase 4 — Public launch  
**Overall Status:** Release 1 is live at https://3d-portfolio-ten-tan.vercel.app from `feat/public-launch`. `main` is unchanged. The owner has not approved the gates yet.
**Plan:** `docs/IMPLEMENTATION_PLAN.md` v2.0 (order changed by ADR 0003)

---

## Phase Gate Summary

| Phase | Title | Status | Notes |
|---|---|---|---|
| **0** | Audit | **Done** | Commits `6d68774` to `5ba79dd`. Describes the existing site as of 2026-10-13 |
| **1** | Finish the foundation | **Built** | Gate G1 waits for owner approval |
| **2** | Content and public pages | **Built** | Gate G2 waits for the owner to confirm the content |
| **3** | The 3D hero | **Built** | Still to do: measure on a real mid-range phone |
| **4** | Public launch | **In progress** | Live. Rollback test and owner approval remain |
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
| **IMP-P1-02** | UI primitives (`Button`, `Badge`, `Card`, `Input`, `Textarea`), `Navbar`, `Footer`, `Container` | **Done** | `a929ad3`, `987d77d` | Restyled with the brief's tokens |
| **IMP-P1-03** | Domain services, repository interfaces, Zod schemas, API error/response envelopes, ADR 0002 | **Done** | `d99681e` | GET `/api/v1/projects` endpoint and domain publication tests pass |
| **IMP-P1-04** | Testing infrastructure with Vitest, jsdom, React Testing Library, starter test suite | **Done** | `d938101` | 11 unit tests passing across 3 test files; `npm test` exit code 0 |
| **IMP-P1-05** | CI, Playwright smoke test, formatting check | **Done** | `b408c6e` | `.github/workflows/ci.yml`: format, lint, types, unit tests, audit, build, browser tests |
| **IMP-P1-06** | 404, error and loading screens, skip link, default metadata | **Done** | `0bb8b22` | No loading screen on purpose: every page is static, and a root one hid all content without JavaScript |
| **IMP-P1-07** | Upgrade Next.js and other flagged packages | **Done** | `ec2da59` | `npm audit`: 0 |
| **IMP-P1-08** | Apply the design brief's tokens | **Done** | `987d77d`, `fa33a54` | Tailwind had never compiled (the built CSS was 338 bytes). Dark buttons use `#7C3AED`, because white on `#8B5CF6` is only 4.2:1 |
| **IMP-P1-09** | Light, dark and system themes | **Done** | `0eeb0f4` | Browser test: choice is kept and applied before scripts run |
| **IMP-P1-10** | Remove links to missing pages | **Done** | `0bb8b22` | Browser test visits every internal link |
| **IMP-P1-11** | Public API path and owner UID variable name | **Done** | `95fc0b6` | `/api/v1/public/projects` |

### Phases 2 to 4 — Release 1

| Task ID | Description | Status | Commit | Verification Evidence |
|---|---|---|---|---|
| **IMP-P2-01** | Content sync script | **Done** | `5c565c7` | `content:check` passes |
| **IMP-P2-02** | Reconciliation report | **Needs the owner** | — | `docs/CONTENT_RECONCILIATION.md` |
| **IMP-P2-03** | Services for every content type | **Done** | `e0dd368` | 8 unit tests |
| **IMP-P2-04** | Screenshots and resume | **Done** | `74db7df` | Unit test checks that every file exists |
| **IMP-P2-05** | Header, menu, footer | **Done** | `0bb8b22` | Keyboard and touch tests |
| **IMP-P2-06** | Homepage | **Done** | `fc25f31` | Readable without JavaScript (tested) |
| **IMP-P2-07** | `/projects` | **Done** | `98737a0` | Filters survive Back (tested) |
| **IMP-P2-08** | Case studies | **Done** | `de1c196` | 10 pages; unknown slug returns 404 |
| **IMP-P2-09** | About, skills, experience, education | **Done** | `bd21018` | Browser and accessibility tests |
| **IMP-P2-10** | Certificates | **Done** | `cb76d90` | Internal links tested; the external certificate links were not opened |
| **IMP-P2-11** | Résumé | **Done** | `6c57c44` | PDF download tested |
| **IMP-P2-12** | Contact and privacy | **Done** | `7ea8c63` | WhatsApp and email links tested |
| **IMP-P2-13** | Metadata, sitemap, structured data | **Done** | `d669a83` | Lighthouse SEO 100 |
| **IMP-P3-01** | Hero direction | **Chosen without the owner** | — | The owner asked for an end-to-end build, so one direction was built: Life OS taken apart |
| **IMP-P3-02** | 3D packages | **Done** | `c1ca559` | Three.js and React Three Fiber. Drei is not used: the scene does not need it |
| **IMP-P3-03** | Scene | **Done** | `c1ca559` | All geometry is made in code; no third-party model or licence |
| **IMP-P3-04** | Still image | **Done** | `c1ca559` | About 51 KB per theme; layout shift 0 |
| **IMP-P3-05** | Pointer and ambient movement | **Done** | `c1ca559` | No React state per frame |
| **IMP-P3-06** | Fallbacks | **Done** | `c1ca559` | Reduced motion, data saver, no WebGL, failed load and lost context are tested |
| **IMP-P3-07** | Performance | **Partly done** | `c1ca559` | Lab results below. Not measured on a real phone |
| **IMP-P4-01** | Journey tests | **Done** | `fe3a502` | 94 browser tests pass on desktop and mobile sizes |
| **IMP-P4-02** | Accessibility | **Partly done** | `fe3a502` | axe finds nothing in either theme. No test with a real screen reader yet |
| **IMP-P4-03** | Performance and SEO | **Done** | — | Below |
| **IMP-P4-04** | Security headers and scans | **Done** | `1ffcb92` | `npm audit` 0. Pattern search of tracked files found no keys. The policy allows inline scripts, because static pages cannot carry nonces |
| **IMP-P4-05** | Rerun the content script | **Done** | — | `content:check` passes |
| **IMP-P4-06** | Vercel project | **Done** | — | Vercel project `3d-portfolio` follows `feat/public-launch`, not `main`. Other branches get previews, which are marked noindex |
| **IMP-P4-07** | Production deployment and rollback test | **Partly done** | — | Live on 2027-01-01. All 94 browser tests pass against the live address; Lighthouse mobile gives 100 in every category. Rollback not tested |
| **IMP-P4-08** | Relationship with the existing site | **Needs the owner** | — | ADR 0004 is a proposal |

---

## Checks run on 2027-01-01

On `feat/public-launch`, with Node 24.22.3 and Google Chrome on a Mac.

| Check | Result |
|---|---|
| Format, lint, types, build | Passed |
| `npm test` | 23 of 23 |
| `npm run test:e2e` | 94 passed, 2 skipped (each applies to one screen size only) |
| `npm audit` | 0 vulnerabilities |

Lighthouse 13.9.1 on the local production build. Single runs, so expect small changes between runs.

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` mobile | 98 | 100 | 100 | 100 |
| `/` desktop | 100 | 100 | 100 | 100 |
| `/projects` mobile | 97 | 100 | 100 | 100 |
| `/projects/report-bd` mobile | 99 | 100 | 100 | 100 |

The mobile score was 81 until 3D on touch devices was made to wait for the first scroll or tap. The 3D code is about 246 KB compressed and loads only on the homepage.

---

## Gate G1 Checklist

- [x] Next.js App Router with strict TypeScript.
- [x] UI components and responsive layout shell.
- [x] Service and repository layer with Zod validation (ADR 0002).
- [x] Unit tests running.
- [x] No unexplained critical or high advisories.
- [x] Design tokens match the brief, except the button violet noted above.
- [x] Light and dark themes work.
- [x] No broken internal links.
- [x] 404 and error screens. No loading screen, for the reason above.
- [x] CI passes from a fresh clone (run 53053887394).
- [ ] Owner approval.
