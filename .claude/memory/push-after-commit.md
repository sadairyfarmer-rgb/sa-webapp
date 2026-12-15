---
name: push-after-commit
description: Owner lets Claude run git push itself for the SA Dairies site after an approved commit
metadata:
  node_type: memory
  type: feedback
  originSessionId: 06d90443-41b7-4fcd-8a24-47bbc851c1bd
  modified: 2026-12-16T00:00:00.000Z
---

For E:\SADAIRIESANDFEED, the owner said (4-Dec-2026) "push yourself": after a commit they approved, run `git push origin main` myself instead of asking them to push from their terminal. Never ask for or type their GitHub password.

**Moved 16-Dec-2026:** repo is now https://github.com/sadairyfarmer-rgb/sa-webapp (owner sadairyfarmer-rgb). `origin` = https://TheDairyApp@github.com/sadairyfarmer-rgb/sa-webapp.git; GitHub user TheDairyApp is a collaborator and pushes via Git Credential Manager. Old repo abdulbasitab0341-pixel/SA-DARIES-FEED is retired.

**Hosting (16-Dec-2026):** Vercel project sa-webteam/sa-webapp (https://vercel.com/sa-webteam/sa-webapp, live https://sa-webapp-tau.vercel.app; NOT sa-webapp.vercel.app, that is someone else's "ATLAS" app), Hobby plan, auto-deploys from main. Supabase project ref vqhedbkqyrzragovjmqm (name sa-webapp), https://supabase.com/dashboard/project/vqhedbkqyrzragovjmqm; supabase/setup.sql already run there. Old project tzvqllyuhhlpwiumlwjw and old Vercel ab-trader/sa-dairies-feed are retired. .env.local holds NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (never commit it).

**Why:** pushing from their terminal was slow and manual.
**How to apply:** the commit itself still needs the owner's OK (owner rule: ask before every action). Once a commit is approved, push without a second ask. If push fails for auth, say a GitHub sign-in window may need approval on their screen.
