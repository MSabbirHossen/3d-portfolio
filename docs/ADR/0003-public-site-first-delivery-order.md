# ADR 0003: Launch the Public Site and 3D Hero Before the CMS

**Status:** Accepted  
**Date:** 2027-01-01  
**Decider:** Product Owner (Md. Sabbir Hossen)  
**Changes:** `docs/IMPLEMENTATION_PLAN.md` v1.0 phase order; release boundaries in PRD §1.3 and §10, TRD §2 and §20, APP_FLOW §23, UI_UX_DESIGN_BRIEF §19, BACKEND_SCHEMA §16; ADR 0001 §2.1, §2.2 and §2.4 (see below)

---

## 1. Context

Plan v1.0 put the database, login and the whole admin panel (Phases 2–4) before any public page or 3D (Phase 5), and launched only after Phase 6. Nothing could be shown or used until the largest part of the work was done.

A review on 2027-01-01 also found:

- The existing portfolio already keeps all its content in structured data files, so public pages do not need a database to start.
- That content has moved on since the October audit: 10 projects instead of 7, a real ETA link, a changed Life OS link, and corrected education dates.
- The documents disagree with each other on API paths, collection names and project fields.

## 2. Decisions

### 2.1 Delivery order
The public site and the 3D hero are built and launched first (Release 1). The database, login and CMS follow (Release 2), without changing the public pages' design or URLs.

### 2.2 Content source in Release 1
Public pages read typed, Zod-validated content files committed to this repository. They are produced by a repeatable script from the existing portfolio's `src/data/`. Pages read them only through the service and repository layer from ADR 0002, so Release 2 can replace the file repository with MongoDB without rewriting pages.

Until the CMS is live, the existing portfolio's `src/data/` stays the place where content is edited. The files here are generated and are not edited by hand.

### 2.3 Contact in Release 1
The contact page offers WhatsApp, email and social links, as the existing site does. The form, `POST /api/v1/contact` and the inbox arrive with the database in Release 2. This postpones ADR 0001 §2.2; it does not reverse it.

### 2.4 Domain
Release 1 launches at its own Vercel address. The existing GitHub Pages site stays live and untouched until the owner decides on a cutover. This replaces the "Phase 6" timing in ADR 0001 §2.1.

### 2.5 Publication state in Release 1
Only entries exported by the existing portfolio's data index are included. The commented-out records named in ADR 0001 §2.4 are not imported until drafts exist in the CMS.

### 2.6 Contract conflicts
| Topic | Conflict | Decision |
|---|---|---|
| Public API path | Plan v1.0 and the code use `/api/v1/projects`; PRD, TRD, APP_FLOW and BACKEND_SCHEMA use `/api/v1/public/projects` | Use `/api/v1/public/*` |
| Logout | Plan v1.0 uses `DELETE /auth/session`; the other documents use `POST /auth/logout` | Use `POST /api/v1/auth/logout` |
| Collection names | MIGRATION and ADR 0001 use `profiles`, `media_assets`, `contact_messages`, `education`, `experience` | BACKEND_SCHEMA wins: `siteSettings.profile`, `mediaAssets`, `messages`, `educations`, `experiences` |
| Owner UID variable | `.env.example` uses `OWNER_FIREBASE_UID`; PRD and TRD use `ADMIN_FIREBASE_UID` | Use `ADMIN_FIREBASE_UID` |
| Certificate publishing | No publish endpoint in the TRD | Add `/publish` and `/unpublish`, as BACKEND_SCHEMA §8.4 proposes |
| Project fields | BACKEND_SCHEMA lacks real source fields such as `architecture`, `challenges` and `lessonsLearned` | Release 1 follows the real content. A separate ADR settles the stored schema at the start of Phase 5 (`IMP-P5-01`) |

### 2.7 Phase numbers
Where another document gives a phase number from 2 upwards, it uses the old numbering. Read it with this table. Their requirements still apply; only the order and release change.

| Old phase | New phase |
|---|---|
| 0 Audit | 0 (done) |
| 1 Foundation | 1 (unfinished tasks remain) |
| 2 Auth, database, security | 5 |
| 3 Projects and media CMS | 6 |
| 4 Remaining CMS and contact | 7 |
| 5 Public site and 3D | 2 (pages) and 3 (3D) |
| 6 Migration and launch | 4 (public launch) and 8 (database import and switch) |
| 7 Audience experiences | 9 |
| 8 Editorial and research | 10 |
| 9 Integrations and analytics | 11 |
| 10 Optional experiments | 12 |

No task from old Phases 2–10 had been started, so their old IDs are retired and reused with new meanings.

## 3. Consequences

- **Positive:** Something real can launch without MongoDB, Firebase or Cloudinary accounts. The 3D hero is tested early. The security-heavy work happens later, away from launch pressure.
- **Negative:** Until Release 2, a content change needs a script run and a deploy. Requirements about owner editing, drafts and the contact form are met only in Release 2.
- **Risk:** Two sites can show different content. The script is rerun before every release and its check fails when the generated files are out of date.
