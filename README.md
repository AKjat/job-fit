# Job-fit helper

**Live demo:** https://akshit-job-fit.vercel.app

Paste a job description and your resume to see which skills you already show, which are missing,
and which of your bullets fit the role best. An optional **AI meaning match** runs a small
open-source model **in your browser** to find matches that are said in different words.

No server, no API key, no cost: everything runs on the visitor's device, and their text is never
uploaded.

![Skill match results](docs/screenshot.jpg)

![AI meaning match](docs/ai-match.jpg)

## What this project shows

| Area                 | How                                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js + TypeScript | App Router, strict TypeScript, statically prerendered page with client components.                                                                                                                                                                                                                                                                           |
| Matching logic       | `src/lib/match.ts`: a curated skill dictionary (~90 skills with aliases, e.g. "ReactJS" → React), whole-word matching that prefers the longest match ("React Native" is not also "React"), required vs nice-to-have detection from the job's headings, skill implications ("GitHub Actions" counts as CI/CD), a weighted score, and bullet ranking.          |
| In-browser AI        | `public/embed-worker.js` runs the `all-MiniLM-L6-v2` sentence-embedding model with [Transformers.js](https://huggingface.co/docs/transformers.js) in a **Web Worker**, so the ~23 MB download and inference never block the UI. `src/lib/semantic.ts` compares embeddings with cosine similarity and labels each requirement covered / partly / not covered. |
| Privacy & cost       | Nothing leaves the browser except the one-time model download (cached afterwards). The AI step is opt-in, with a progress bar and retry on failure.                                                                                                                                                                                                          |
| UI                   | SCSS modules + CSS variables (accent `#1F3864`), light/dark themes, responsive layout, labelled fields with live character counts, `aria-live` results, `role="meter"` score, `role="alert"` errors, focus moved to results, reduced-motion support.                                                                                                         |
| Testing              | Jest + React Testing Library: matcher rules, sample-data analysis, similarity ranking, input limits, and the full UI flow including the AI step with the model mocked.                                                                                                                                                                                       |
| Tooling              | ESLint (Next config + Prettier), Prettier, GitHub Actions running format check, lint, typecheck, tests and build.                                                                                                                                                                                                                                            |

## How it works

```
Paste text ──▶ validateInput ──▶ analyze()                 keyword + rules, instant
                                   ├─ matched / missing skills
                                   ├─ score + fit level
                                   └─ strongest bullets

"Run AI match" ──▶ Web Worker (Transformers.js, all-MiniLM-L6-v2)
                     embed job bullets + resume bullets
                 ──▶ cosine similarity ──▶ best resume bullet per requirement
```

## Run it locally

Requires Node.js 20.9 or newer (`.nvmrc` pins 20). No environment variables are needed.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000 and click **Try sample data** to see it work with a fictional job and
resume.

## Scripts

| Command                | What it does                     |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start the dev server             |
| `npm run build`        | Production build                 |
| `npm run lint`         | ESLint                           |
| `npm run typecheck`    | `tsc --noEmit`                   |
| `npm test`             | Jest + RTL tests                 |
| `npm run format:check` | Prettier check (`format` to fix) |

## Deploy

Import the repository in Vercel (or any static host). There are no secrets to configure.

## Limits

- Keyword matching only knows the skills in `src/lib/skills.ts`; add entries there to extend it.
- The AI match compares meaning, not truth: it shows the closest bullet, which you still judge.
- Bullets are detected from lines starting with `-`, `*` or `•` (or long sentence lines).

## Built with AI tools

This project was built with help from Claude Code (an AI coding assistant), reviewed and tested by
me.
