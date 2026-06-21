# Sexuality Preference Test

## Project Overview

Client-side pairwise comparison app that helps users explore their sexuality preferences across three dimensions: beauty, sexual attraction, and romance. No backend — all state lives in the browser session.

## Tech Stack

- **Framework:** React 19 + TypeScript 6
- **Bundler:** Vite 8
- **Styling:** Tailwind CSS 4 + Shadcn UI (base-nova style)
- **Routing:** react-router-dom v7
- **State:** React hooks only (no external state library)

## Commands

- `npm run dev` — start dev server
- `npm run build` — typecheck + production build (`tsc -b && vite build`)
- `npm run lint` — ESLint
- `npm run preview` — preview production build

## Project Structure

```
src/
  components/        # App components (Home, Test, Results, PersonCard, VoteControls)
  components/ui/     # Shadcn UI components (do NOT edit manually)
  data/people.json   # Famous people dataset
  engine/            # Merge-sort comparison engine
  types/             # TypeScript type definitions
  lib/utils.ts       # Shadcn cn() utility
```

## Key Conventions

- **Import alias:** Use `@/` for all imports (maps to `src/`)
- **Shadcn components:** Add via `npx shadcn@latest add <component>` — never edit files in `components/ui/` directly
- **App.css:** Contains Tailwind + Shadcn theme configuration — do not replace, only append if needed
- **No backend:** Everything is client-side. No API calls, no localStorage (session-only state)

## Domain Concepts

- **Sex vs Gender:** Sex is biological (male/female). Gender is identity (man, woman, trans man, trans woman, non-binary, etc.). Both are displayed to users. The `Person` type has both fields.
- **Three categories:** Beauty (platonic aesthetic), Sexual Attraction (physical desire), Romance (emotional/partnership). Each produces an independent ranking.
- **Merge-sort engine:** Drives pairwise comparisons. Uses beauty votes to determine comparison order, collects all 3 category votes per pair, then replays the sort per-category for independent rankings.
- **Non-judgmental:** The app does not label, score, or categorize the user's sexuality. It only shows ranked lists for self-reflection.

## Gotchas

- `PersonCard` must be keyed by `person.id` in the parent to reset image fallback state between comparisons
- The merge-sort engine is a stateful object held in a `useRef` — do not recreate it on re-renders
- Navigation guards (useBlocker + beforeunload) are active during the test; an `isComplete` flag disables them before navigating to results
