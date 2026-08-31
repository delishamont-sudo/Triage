# Triage — Support Request Assistant

A support intake form that reads a plain-language issue description and
returns a structured analysis: category, priority, a summary, suggested next
steps, and follow-up questions. Built for the Ship It capstone.

## Stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4
- Deployed on Netlify

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in ANTHROPIC_API_KEY when AI integration lands
npm run dev
```

Open http://localhost:3000.

## Routes

| Route        | Description                                              |
| ------------ | ---------------------------------------------------------|
| `/`          | Landing page explaining the tool                         |
| `/request`   | Describe an issue → review AI analysis → submit          |
| `/health`    | Renders live data fetched from `/api/health`              |
| `/api/health`| JSON health-check endpoint                                |

## Status

Foundations phase: routing, layout, design tokens, and deployment are in
place. The `/request` flow currently uses a placeholder analysis function —
real Claude API integration, persistence, tests, and the accessibility/perf
audit land in later phases.

## Environment variables

See `.env.example`. Nothing in this repo requires a secret to build or run
the placeholder flow.
