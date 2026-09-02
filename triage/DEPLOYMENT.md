# Deployment Checklist

Filled out for the Triage capstone deployment on Netlify.

## Pre-deploy

- [x] `.env.local` (real secrets) is git-ignored, never committed
- [x] `.env.example` documents every required variable with no real values
- [x] `npm run build` succeeds locally with no errors
- [x] `npm test` passes locally
- [x] No console errors in the browser on the core user flow (`/request`)
- [x] Responsive check done at 375px and 1280px widths

## Netlify configuration

- [x] Base directory set to `triage` (the app lives in a subfolder of the repo, not the repo root)
- [x] Build command: `npm run build`
- [x] Publish directory: `.next` (must be explicitly set - leaving it blank caused
      Netlify to default the publish path to the same value as the base
      directory, which the `@netlify/plugin-nextjs` plugin rejects outright)
- [x] `@netlify/plugin-nextjs` listed under `[[plugins]]` in `netlify.toml`
- [x] `netlify.toml` saved without a UTF-8 BOM (a BOM at the start of the file
      breaks Netlify's TOML parser with a cryptic "invalid key" error)
- [x] `GEMINI_API_KEY` added in Site configuration -> Environment variables,
      marked as a secret, scoped to Functions (not just Builds)
- [x] Production visibility set to Public; deploy preview visibility left Private

## Post-deploy verification

- [x] Live URL loads the homepage with no 404
- [x] `/request`, `/health` load correctly on a fresh (non-cached) load
- [x] Functions tab shows the Next.js SSR handler deployed
- [x] Submitted a real request on the live URL (not just localhost) and
      confirmed a genuine Gemini-generated response, not a cached/mock one
- [x] Checked the deploy log end-to-end for warnings, not just the final
      "Site is live" line
- [x] If a deploy looks broken but the log looks clean, tried "Clear cache and
      deploy site" before assuming it is a code issue - Netlify's CDN can cache
      a stale 404 response for a path independently of browser cache

## Rollback plan

This is a small single-branch project (main) deployed via Netlify's
Git-connected continuous deployment, so the rollback plan is intentionally
simple rather than a complex blue/green setup:

1. Fastest option - redeploy a previous build. Netlify keeps every past
   deploy. Go to Deploys, find the last known-good deploy, and click
   Publish deploy to instantly roll production back to it without
   touching git at all. This is the first thing to try if a new deploy
   breaks something in production.
2. Git-level rollback. If the bad change needs to be undone at the source
   level too (not just in Netlify): git revert <bad-commit-sha> and push.
   This creates a new commit undoing the change (preferred over
   git reset --hard plus a force-push, since it preserves history and does
   not rewrite anything already pushed).
3. Environment variable issues. If a deploy fails or breaks specifically
   because of a missing or misconfigured environment variable (this happened
   during development - GEMINI_API_KEY disappeared from Netlify's UI at one
   point), check Site configuration -> Environment variables first,
   before assuming it is a code problem. The app's own error handling in
   /api/analyze returns a clear "AI analysis is not configured on this
   deployment" message specifically so this failure mode is diagnosable from
   the UI rather than a silent crash.

## Monitoring

No dedicated uptime/error monitoring service is set up for this project -
that is a known gap, worth calling out honestly rather than overstating.
In its current state, monitoring is:
- Netlify's own deploy notifications (visible in the dashboard) confirm
  whether a deploy succeeded or failed
- The /health endpoint (/api/health) can be checked manually or polled
  by an external uptime service (e.g. UptimeRobot) as a future improvement
  to catch runtime issues between deploys, not just at deploy time
