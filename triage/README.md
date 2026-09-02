# Triage — Support Request Assistant

A support intake form that reads a plain-language issue description and
returns a structured AI analysis: category, priority, a summary, suggested
next steps, and follow-up questions. Built for the Ship It capstone
(Frontend AI Engineering).

**Live app:** https://remarkable-rugelach-f8af12.netlify.app/
**Problem it solves:** Support requests written in plain language are slow
to triage manually — someone has to read the description, work out what
category it belongs to, judge urgency, and figure out next steps before it
even reaches the right person. Triage does that first pass automatically,
so requests land with useful context already attached.
**Who it's for:** Small teams or solo builders handling support/help-desk
style requests without a dedicated triage system.

## Stack

- Next.js 16 (App Router, TypeScript, Server Components by default)
- Tailwind CSS v4
- Google Gemini API (`gemini-2.5-flash`) for AI analysis
- Vitest + React Testing Library for tests
- Deployed on Netlify

## Getting started

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000.

Get a free Gemini API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
(choose "Create key in new project" — no billing required for the free tier).

## Running tests

```bash
npm test
```

Runs the Vitest suite once. Use `npm run test:watch` for watch mode during
development. Current coverage: `RequestFlow.tsx` (the core AI-driven
component) — form validation, loading state, successful analysis rendering,
API error handling, and the edit/reset flow.

## Architecture
```
src/
├─ app/
│ ├─ page.tsx Landing page (Server Component)
│ ├─ layout.tsx Root layout, nav, footer
│ ├─ request/page.tsx Renders <RequestFlow /> (Client Component)
│ ├─ health/page.tsx Fetches /api/health server-side, renders result
│ └─ api/
│ ├─ health/route.ts Health-check JSON endpoint
│ └─ analyze/route.ts Calls Gemini, validates + returns structured JSON
├─ components/
│ ├─ RequestFlow.tsx Form → analyzing → result/error states (Client)
│ └─ RequestFlow.test.tsx Vitest + Testing Library coverage
└─ lib/
└─ types.ts Shared TriageAnalysis type + category list
```

**Why this split:** Everything that doesn't need interactivity (`/`, the
health page's data fetch) is a Server Component, rendered on the server with
no client-side JS shipped for that logic. `RequestFlow` is a Client
Component because it needs local state (the textarea, loading/result/error
states) and event handlers. The actual Gemini call lives server-side in
`/api/analyze`, not in the browser — this keeps the API key off the client
entirely and lets the route validate the AI's response before it ever
reaches the UI.

## AI integration

**Where:** `src/app/api/analyze/route.ts`, called from `RequestFlow.tsx` via
a `POST /api/analyze` request with `{ description }`.

**Model:** Google Gemini (`gemini-2.5-flash`), chosen for its generous free
tier — no billing setup required, which matters for a student project.

**Prompt approach:** A system prompt instructs the model to act as a
support-triage assistant and return *only* a JSON object matching a fixed
shape (`category`, `priority`, `summary`, `suggestedActions`,
`followUpQuestions`), with explicit constraints (only use the 5 defined
categories, base priority on described urgency/impact, don't invent details
that weren't mentioned). The route also sets
`generationConfig.responseMimeType: "application/json"` on the Gemini
request itself, so the model is constrained to emit valid JSON rather than
prose.

**Why this counts as meaningful integration, not a gimmick:** the AI isn't a
chatbot bolted onto the page — it's doing the actual categorization and
prioritization work the app exists to do. Without it, `/request` has no
purpose; the AI response *is* the product.

**Validation & fallbacks:** The route parses the model's JSON response and
runs it through `isValidAnalysis()`, which checks every field against the
expected shape and allowed values before returning it. If the model returns
something malformed, the route returns a `502` with a clear error message
rather than passing broken data to the UI. Other handled cases:
- Missing/short description → `400` with a validation message
- No API key configured → `503` ("AI analysis is not configured on this
  deployment")
- Gemini rate-limited → `429`
- Gemini unreachable or errors → `502`
- Unparseable response → `502`

On the client, `RequestFlow` surfaces whatever error message the route
returns via the existing `error` state — no silent failures, no raw stack
traces shown to the user.

## Known limitations & future improvements

- **No persistence.** Submitting a request shows a placeholder confirmation
  — nothing is saved to a database or routed anywhere yet. A real backend
  (storage + routing to an actual support queue) is the natural next step.
- **No authentication.** Anyone with the URL can submit requests; there's no
  concept of a logged-in user or request ownership.
- **Single-shot analysis.** The AI sees only the initial description — it
  can't ask a follow-up question and incorporate the answer before finalizing
  its analysis, even though it generates follow-up questions.
- **Rate limiting is provider-side only.** The free Gemini tier's own rate
  limits are the only throttling in place; there's no app-level rate limiting
  or abuse protection on `/api/analyze`.
- **Test coverage is currently limited to one component.** `RequestFlow` is
  covered, but the API route itself (`/api/analyze`) doesn't yet have its
  own isolated unit tests (e.g. mocking the Gemini fetch call directly).

## Environment variables

See `.env.example`. `GEMINI_API_KEY` is required for the AI analysis feature
to work — without it, `/api/analyze` returns a clear "not configured" error
rather than failing silently. No secrets are committed to this repo;
`.env.local` is git-ignored, and the deployed key lives only in Netlify's
environment variable settings.

## Routes

| Route          | Description                                              |
| -------------- | ----------------------------------------------------------|
| `/`            | Landing page explaining the tool                          |
| `/request`     | Describe an issue → real Gemini-generated analysis → submit |
| `/health`      | Renders live data fetched from `/api/health`               |
| `/api/health`  | JSON health-check endpoint                                 |
| `/api/analyze` | POST endpoint — takes a description, returns AI analysis   |