# ADR 0004: How This Site and the Existing One Relate

**Status:** Proposed. The owner has not decided yet  
**Date:** 2027-01-01  
**Decider:** Product Owner (Md. Sabbir Hossen)  
**Task:** `IMP-P4-08`

---

## 1. Context

Two sites would show the same person and projects: the existing one at `msabbirhossen.github.io` and this one on Vercel. Search engines may treat them as copies. The existing site also has things this one does not: `/recruiter`, `/developer`, `/guide`, and Bengali and Arabic versions.

## 2. Proposal

1. The existing site stays live and unchanged.
2. This site uses its own Vercel address and names itself as canonical on each page.
3. Vercel previews are hidden from search engines. Only a production deployment can be indexed.
4. Nothing redirects until this site has Bengali and Arabic, and there is a decision on the recruiter, developer and guide pages.
5. Translations are already kept in `src/content/portfolio.json`, so adding languages does not need new text for the synced content.

## 3. Consequences

- Links in the CV and on LinkedIn keep working.
- Until a cutover, the two sites compete in search results for the same name.
- Content is edited in one place, the existing portfolio, and copied here with `npm run content:sync`.
