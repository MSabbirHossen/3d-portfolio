# Dynamic 3D Portfolio & Personal CMS — Implementation Plan

**Document ID:** PORTFOLIO-IMP-001  
**Version:** 2.0  
**Date:** 2027-01-01  
**Replaces:** v1.0 (2026-10-13), kept in Git history  
**Product owner:** Md. Sabbir Hossen  
**Decision record:** `docs/ADR/0003-public-site-first-delivery-order.md`  
**Existing site:** https://msabbirhossen.github.io/  
**Existing repository:** https://github.com/MSabbirHossen/MSabbirHossen.github.io

> The PRD sets scope, the TRD sets technical contracts, BACKEND_SCHEMA sets data models, APP_FLOW sets journeys, and the UI/UX brief sets the look. **This plan sets the order of work and what belongs to each release.** Phase numbers in the other documents use the old order; ADR 0003 §2.7 maps them. This is a plan, not proof that anything is built. Progress lives in `docs/IMPLEMENTATION_STATUS.md`.

---

## 1. Strategy

**Launch the public site with its 3D hero first. Add the admin panel afterwards.**

| Release | Phases | What you get | Accounts needed |
|---|---|---|---|
| **1. Public launch** | 0–4 | Every main public page with current content, dark and light themes, the 3D hero with a still-image fallback, live on Vercel | Vercel |
| **2. CMS** | 5–8 | Private admin panel, database, media uploads, contact form and inbox. Content is edited without code | MongoDB Atlas, Firebase, Cloudinary, email provider if used |
| **3. Growth** | 9–12 | Audience pages, blog and research, integrations, optional experiments | Decided per feature |

### 1.1 Rules that do not change
- Next.js App Router with strict TypeScript. Public pages are server-rendered.
- All text, links and navigation are normal HTML. 3D is decoration and never required.
- Pages read content through services and repositories (ADR 0002), never directly from files or the database.
- No invented projects, dates, results, testimonials or numbers.
- WCAG 2.2 AA is the target, along with LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile.
- The existing site stays live and untouched until the owner approves a cutover.
- No CMS code, database or login work starts before Gate G4 passes.

### 1.2 How work is tracked
- Task IDs are `IMP-P{phase}-{number}`. Work on one task at a time, following the loop in `AGENTS.md` §3.
- Statuses: `Not started`, `In progress`, `Blocked`, `Done`. A task is `Done` only with evidence.
- Effort is relative, not a promise: **S** small, **M** medium, **L** large. Split anything bigger.
- A phase closes only when its gate passes and the owner agrees.

---

## 2. Order of work

```mermaid
flowchart TD
  P0[0 Audit - done] --> P1[1 Finish the foundation]
  P1 --> P2[2 Content and public pages]
  P2 --> P3[3 The 3D hero]
  P3 --> P4[4 Public launch]
  P4 --> P5[5 Database, login, security]
  P5 --> P6[6 Projects and media CMS]
  P6 --> P7[7 Remaining CMS and contact inbox]
  P7 --> P8[8 Import content and switch to the database]
  P8 --> P9[9 Audience pages]
  P8 --> P10[10 Blog and research]
  P9 --> P11[11 Integrations]
  P10 --> P11
  P11 --> P12[12 Optional experiments]
```

The hero's art direction (`IMP-P3-01`) may start during Phase 2, because it depends only on the design tokens.

---

# Release 1: Public launch

## 3. Phase 0 — Audit (done)

Complete as of 2026-10-13. The audit describes commit `db32ec5` of the existing site and is now a historical snapshot. `IMP-P2-01` and `IMP-P2-02` replace it as the source for content.

## 4. Phase 1 — Finish the foundation

`IMP-P1-01`, `-03` and `-04` delivered the app, service layer and unit tests. `IMP-P1-02` delivered the components but not the approved design tokens. These tasks remain:

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P1-07 | **Do this first.** Upgrade Next.js from 16.4.0 to a patched release and update the other packages `npm audit` reports | No critical or high advisories remain, or each exception is written down; lint, types, tests and build pass | S |
| IMP-P1-08 | Replace the sky-blue styling with the brief's colour, type, spacing and motion tokens (brief §4 and §7.2) | Components use tokens, not hardcoded colours | M |
| IMP-P1-09 | Light, dark and system themes with no flash on load | Both themes pass contrast checks and the choice persists | M |
| IMP-P1-10 | Remove links to pages that do not exist, including the public "Owner CMS" link | No visible link returns 404 | S |
| IMP-P1-06 | 404, error and loading screens, skip link, default metadata | Checked on mobile and desktop | S |
| IMP-P1-11 | Move the projects endpoint to `/api/v1/public/projects`; rename the owner UID variable in `.env.example` (ADR 0003) | Tests cover the new path | S |
| IMP-P1-05 | GitHub Actions for lint, types, tests and build; Playwright smoke test; formatting check | Checks pass on a pull request | M |

**Gate G1:** A fresh clone installs, checks and builds cleanly in CI. Both themes work. No broken links. No unexplained critical or high advisories.

## 5. Phase 2 — Content and public pages

### 5.1 Content

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P2-01 | Script that loads the existing portfolio's `src/data/` as modules (MIGRATION §1.1), validates it with Zod and writes typed content files. Record the source commit. Include a check mode | Running it twice gives identical files; the check fails when they are out of date | L |
| IMP-P2-02 | Reconcile the result with the live site: projects, education, experience, certificates, skills, profile and links | A report lists every record and any difference; the owner confirms it | M |
| IMP-P2-03 | File-backed repositories and services for every content type, replacing the two hardcoded sample projects | Pages and tests use the services only | M |
| IMP-P2-04 | Copy and optimise the screenshots, resume and icons in use | Every referenced file exists, with alt text and dimensions | M |

Keep the existing Bengali and Arabic text in the generated files even though Release 1 shows English only (see §16).

### 5.2 Pages

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P2-05 | Shared header, mobile menu, footer and section layouts | Menu works by keyboard, touch and screen reader | M |
| IMP-P2-06 | Homepage in the brief's order (§6.1), with space reserved for the hero and a still image in place | Identity and main buttons are visible without JavaScript | L |
| IMP-P2-07 | `/projects` with search and filters | Filters survive reload and Back; empty state works | M |
| IMP-P2-08 | `/projects/[slug]` case studies | All 10 current projects render; missing fields are left out; unknown slugs return 404 | L |
| IMP-P2-09 | `/about`, `/skills`, `/experience`, `/education` | Dates match the existing site's current data | M |
| IMP-P2-10 | `/certifications` and `/certifications/[slug]` | Verification links work | M |
| IMP-P2-11 | `/resume` as HTML plus PDF | The PDF is the current version | S |
| IMP-P2-12 | `/contact` with WhatsApp, email and social links, and `/privacy` | Every link opens the right destination; there is no form yet | S |
| IMP-P2-13 | Metadata, Open Graph images, sitemap, robots, canonical URLs and structured data | Checked in the built HTML | M |

**Gate G2:** Every page works on mobile, tablet and desktop, in both themes, by keyboard, and without 3D. The owner has confirmed the content.

## 6. Phase 3 — The 3D hero

One carefully made scene, following brief §7.1: an abstract engineered workspace, calm studio light and slight movement.

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P3-01 | Two or three hero directions as still images | The owner picks one | M |
| IMP-P3-02 | Add Three.js, React Three Fiber and Drei after checking they work with the installed React version | The hero is its own client component and loads only on the homepage | S |
| IMP-P3-03 | Build the scene: model or geometry, materials, light, fixed camera | It matches the chosen direction in both themes; any asset's licence is recorded | L |
| IMP-P3-04 | Render the still image from the same camera angle | Swapping the image for the scene causes no layout shift | S |
| IMP-P3-05 | Gentle response to the pointer and slow ambient movement | No per-frame React state updates; touch scrolling is unaffected | M |
| IMP-P3-06 | Fallbacks for reduced motion, data saving, no WebGL, failed load and lost context | Each case is tested and shows the still image | M |
| IMP-P3-07 | Performance: cap pixel ratio, compress assets, pause when hidden or off screen | Transfer is within the brief's 500 KB–1 MB starting budget for the 3D asset; results recorded on a real mid-range phone | M |

**Gate G3:** The homepage meets its performance budget in lab tests with the scene on. Every fallback works. Other pages load no 3D code. If the scene cannot meet the budget, launch with the still image and keep improving it.

## 7. Phase 4 — Public launch

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P4-01 | Playwright tests for the main journeys: find a project, open the resume, reach contact, switch theme, use the menu | They pass in CI | M |
| IMP-P4-02 | Accessibility pass: automated checks, keyboard and screen reader | No unresolved critical issue | M |
| IMP-P4-03 | Performance and SEO pass on the production build | Results recorded; exceptions approved | M |
| IMP-P4-04 | Security headers and content security policy, dependency check and secret scan | No unresolved critical or high finding | S |
| IMP-P4-05 | Rerun the content script and compare with the live site | No unexplained difference | S |
| IMP-P4-06 | Vercel project and preview deployment, with previews hidden from search engines | The owner reviews on a phone and a computer | S |
| IMP-P4-07 | Production deployment at its own address, smoke test and rollback test | The owner approves before deployment; rollback is proven | S |
| IMP-P4-08 | Decide how this site and the existing one relate: which is canonical, redirects, and what happens to pages with no equivalent here | Written as an ADR | S |

`IMP-P4-08` must cover the existing `/recruiter`, `/developer` and `/guide` pages and the Bengali and Arabic versions. None of them is part of Release 1.

**Gate G4 (public launch):** All items in §13.1 have evidence and the owner has approved.

---

# Release 2: CMS

Release 2 needs MongoDB Atlas and Firebase from Phase 5, and Cloudinary from Phase 6. The owner creates the accounts and enters the secrets. The public site keeps running on its content files until Phase 8.

## 8. Phase 5 — Database, login and security

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P5-01 | ADRs for the stored project schema, text format, edits to published content, session length and CSRF method | Accepted before any model is written | M |
| IMP-P5-02 | MongoDB connection with separate development and production databases | Connection errors reveal nothing sensitive | M |
| IMP-P5-03 | Shared schema fields, validation, public projections and index scripts | Tests cover validation and unique indexes | M |
| IMP-P5-04 | Firebase Google sign-in, checked on the server against one owner UID | Any other account is refused | M |
| IMP-P5-05 | `POST /api/v1/auth/session`, `GET /auth/me`, `POST /auth/logout` with secure cookies and CSRF protection | Sign-in, expiry and sign-out are tested | L |
| IMP-P5-06 | One `requireAdmin()` check used by every admin page and endpoint | Tests with no session, a forged session and the wrong user all fail safely | M |
| IMP-P5-07 | Rate limiting, audit log and safe error logging | Abuse tests pass; logs contain no secrets | M |

**Gate G5:** TST-001 to TST-004 and TST-022 pass. Only the owner can reach any admin page or endpoint.

## 9. Phase 6 — Projects and media CMS

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P6-01 | Project model and MongoDB repository behind the existing interface. Status can change only through publish actions | The same service tests pass for both repositories | M |
| IMP-P6-02 | Signed Cloudinary uploads, verified by the server | Forged and oversized uploads are refused | L |
| IMP-P6-03 | Admin layout and project list with search, filters and paging | Works by keyboard and on mobile | M |
| IMP-P6-04 | Project editor with validation, slug check and unsaved-changes warning | Save and reload keep every field | L |
| IMP-P6-05 | Private preview, publish, unpublish and archive, with revision checks and page refresh | A stale edit returns 409; drafts never appear publicly | L |
| IMP-P6-06 | Media library with alt text and protection for files in use | A file used by a published page cannot be deleted | M |

**Gate G6:** TST-005 to TST-014 pass in a test environment, from sign-in to publish to archive.

## 10. Phase 7 — Remaining CMS and contact inbox

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P7-01 | Certificates, with publish and unpublish | Create, edit, publish and hide are tested | M |
| IMP-P7-02 | Skills, education and experience | Dates and ordering are validated | M |
| IMP-P7-03 | Profile, navigation, page content, SEO and site settings | Changes appear on the right pages | M |
| IMP-P7-04 | Resume versions | The right PDF is served | S |
| IMP-P7-05 | Contact form and `POST /api/v1/contact` with spam protection and rate limits. WhatsApp and email stay available | TST-015 and TST-016 pass | L |
| IMP-P7-06 | Private inbox, retention rule and updated privacy page | Only the owner can read messages | M |
| IMP-P7-07 | Dashboard with real counts, and audit log view | No placeholder numbers | S |

**Gate G7:** The owner can manage every content type in the test environment without touching code.

## 11. Phase 8 — Import content and switch to the database

| Task | Work | Done when | Effort |
|---|---|---|---|
| IMP-P8-01 | Import the content files into MongoDB as drafts, with a dry run and stable source IDs | A second run creates no duplicates and does not overwrite CMS edits | L |
| IMP-P8-02 | Import media and link it to its records | No missing files | M |
| IMP-P8-03 | Compare the database with the content files; the owner approves publication | No unexplained difference | M |
| IMP-P8-04 | Backup and a real restore in a separate database | Restored records match | M |
| IMP-P8-05 | Switch public pages to the database behind a setting | Pages match before and after; switching back works | M |
| IMP-P8-06 | Full security review, runbook and production release | Critical and high findings are fixed; the owner approves | L |

From this point the CMS is where content is edited, and the content script is retired.

**Gate G8 (CMS launch):** All items in §13.2 have evidence and the owner has approved.

---

# Release 3: Growth

## 12. Phases 9–12

Each phase needs its own detailed task list and owner approval before it starts.

| Phase | Scope | Gate |
|---|---|---|
| **9. Audience pages** | `/for/recruiters`, `/for/clients`, `/for/developers`, `/for/researchers`, `/for/visitors`. The visitor chooses; the same records are shown in a different order | **G9:** Switching is clear and reversible, with no duplicated content |
| **10. Blog and research** | Posts, research, timeline, testimonials with consent, revision history and restore, redirects | **G10:** Publish, revise, restore and hide work without losing history |
| **11. Integrations** | GitHub sync, search, privacy-aware analytics, monitoring | **G11:** The site still works when an outside service fails |
| **12. Optional experiments** | 3D skills map, 3D timeline, AI assistant, richer 3D | **G12:** Each has its own ADR, budget and accessible HTML version |

Bengali and Arabic have no fixed phase. The decision in §16 sets when they arrive.

---

## 13. Launch checklists

### 13.1 Public launch (G4)
- [ ] The owner has confirmed all public content, dates and links.
- [ ] Every page works on mobile, tablet and desktop, in both themes.
- [ ] Keyboard and screen reader checks pass on the main journeys.
- [ ] The site is complete with 3D off, reduced motion on and WebGL missing.
- [ ] Performance results are recorded, including a real mid-range phone.
- [ ] Metadata, sitemap, robots and 404s are correct.
- [ ] CI passes from a clean install, with no unresolved critical or high security finding.
- [ ] No link leads to an unfinished page.
- [ ] Rollback has been tested.

### 13.2 CMS launch (G8)
- [ ] Only the owner account can read or change private data, proven by failing tests for everyone else.
- [ ] Session, CSRF, upload, input, XSS and rate-limit tests pass.
- [ ] Drafts never appear in pages, APIs, metadata or the sitemap.
- [ ] Create, preview, publish, edit and archive work for every content type that has those states.
- [ ] The contact form stores valid messages and refuses abuse.
- [ ] Imported content matches the content files, and rerunning the import is safe.
- [ ] A backup has been restored successfully.
- [ ] Production secrets are separate from development and appear in no log or bundle.
- [ ] Switching back to the previous version has been tested.
- [ ] README, API notes and runbook are up to date.

**Never launch with:** unauthorised access to admin data, a visible draft, an exposed secret, lost content, or navigation that depends on 3D.

---

## 14. Testing

| Layer | Tool | Starts in |
|---|---|---|
| Lint, types, format, build | ESLint, TypeScript, Prettier, Next.js | Phase 1 |
| Unit and component | Vitest, Testing Library | Phase 1 (running) |
| Content script | Vitest and the check mode | Phase 2 |
| Browser journeys | Playwright | Phase 1 smoke test, full set in Phase 4 |
| Accessibility | axe plus manual checks | Phase 2 |
| Performance | Lighthouse and real devices | Phase 3 |
| Database and API | Vitest with a separate test database | Phase 5 |
| Security | Dependency and secret scans; access tests | Phase 1 scans, access tests from Phase 5 |

The TRD's `TST-*` cases still apply. In Release 1 that means TST-018, TST-019 and TST-020, plus the content comparison in TST-017. The others belong to Release 2 or later.

---

## 15. Risks

| Risk | Response |
|---|---|
| The two sites drift apart before the CMS is live | One editing source, a check mode, and a rerun before each release |
| The hero is too heavy for phones | Still image first, a fixed budget, real-device testing, and launch without the scene if needed |
| Release 2 forces page rewrites | Pages use services only; both repositories pass the same tests |
| The CMS grows too large | Projects and media first; other types reuse the same pattern |
| Someone other than the owner gains access | Server-side checks everywhere, tested with the wrong user |
| Import duplicates or overwrites content | Stable IDs, dry runs, backups and conflict reports |
| Outdated or invented content is published | Owner confirmation at G2 and G4 |
| Two sites compete in search results | Canonical decision in `IMP-P4-08` |

---

## 16. Decisions for the owner

| Decision | Needed by | Default until decided |
|---|---|---|
| Keep the brief's violet and cyan, or match the existing site's newer navy and yellow | `IMP-P1-08` | The brief |
| Which 3D hero direction to build | `IMP-P3-03` | None; the scene waits, pages continue |
| Whether Bengali and Arabic are needed before this site replaces the existing one | `IMP-P4-08` | English only; translations kept in the content files |
| What happens to the recruiter, developer and guide pages | `IMP-P4-08` | They stay on the existing site |
| Final address, and whether the existing site redirects | `IMP-P4-08` | Separate Vercel address, no redirect |
| Which account plans to use for the database, login, media and email | `IMP-P5-02` | None; Phase 5 waits |

---

## 17. Working with an AI agent

```text
Read AGENTS.md, docs/IMPLEMENTATION_PLAN.md, docs/IMPLEMENTATION_STATUS.md and
docs/ADR/0003, then the parts of the PRD, TRD, APP_FLOW, UI/UX brief and
BACKEND_SCHEMA that the task touches.

Do task [IMP-Px-yy] only.
1. Check the real state of the code and Git before editing.
2. Say which files will change, how you will test it, and any risk.
3. Make the smallest complete change. Do not start CMS work before Gate G4.
4. Never invent content, results or test output.
5. Run the relevant checks and report exactly what passed, failed or was not run.
6. Update docs/IMPLEMENTATION_STATUS.md with evidence and commit the change.
7. Stop at a phase gate and ask the owner to review it.
```

**Gate review:** compare the code and real test output with the gate. Mark each point pass, fail or not tested, give evidence, and end with go or no-go. Do not fix anything during the review.

---

## 18. Next steps

1. `IMP-P1-07`: upgrade Next.js and the other flagged packages.
2. `IMP-P1-08` and `IMP-P1-09`: apply the design tokens and both themes.
3. `IMP-P1-10`, `-06`, `-11` and `-05`: finish the foundation and pass Gate G1.
4. `IMP-P2-01`: bring in the current content.

**Release 1 succeeds when** a visitor on any device can understand who Sabbir is, see real work and get in touch, with a 3D hero that adds to the page and never gets in the way.
