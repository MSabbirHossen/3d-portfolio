# Content Reconciliation

**Task:** `IMP-P2-02`  
**Date:** 2027-01-01  
**Source:** existing portfolio, content commit `065ac63` on branch `feat/update-projects`

The files are copied by `scripts/content/sync.mjs`, and `src/content/schema.ts` checks them on every build.

| Type | Records | Shown at |
|---|---|---|
| Projects | 10 | `/projects`, `/projects/[slug]`, `/` |
| Experience | 9: 1 community role, 8 project builds | `/experience` |
| Education | 4 | `/education` |
| Certificates | 5 | `/certifications` |
| Skill groups | 5 | `/skills` |
| Contact channels | 7, plus WhatsApp | `/contact` |

## Differences to know about

1. **The source is newer than the last known live version.** `feat/update-projects` is 14 commits ahead of the last fetched `origin/main` of the existing portfolio (`624a46d`). This site can therefore show newer text than the existing one until that branch is merged there.
2. **Project titles and summaries** use the short, plain copy from `projectCopy.js`. For example, "Exploratory Training Academy (ETA)" appears as "ETA".
3. **Self-reported Lighthouse scores** in the source (such as "~94+") are left out, because they are estimates.
4. **Language percentages** are left out. The design brief does not allow skill or language percentages.
5. **Personal App Store** has an empty feature list in the source, so its page has no "What it does" section.
6. **"Life OS" duration** ("Ongoing / Production Ready") is not a length of time, so only the year is shown.
7. **Not in Release 1:** Bengali and Arabic pages, `/recruiter`, `/developer`, `/guide` and GitHub statistics.

The owner has not confirmed this list yet.
