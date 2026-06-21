# Sexuality Preference Test — Implementation Plan

> **For implementers:** Use ring:executing-plans (rolling wave: implement the
> detailed phase -> user checkpoint -> detail the next phase -> implement -> repeat),
> or ring:running-dev-cycle for the full subagent-orchestrated workflow.
> This document is the living source of truth — task elaboration for later
> phases is written back into it during execution.

**Goal:** Build a client-side pairwise comparison app that helps users explore their sexuality preferences across beauty, sexual attraction, and romance by ranking famous people through head-to-head votes.

**Architecture:** Vite + React + TypeScript SPA with no backend. Famous people data lives in a static JSON file bundled at build time. A merge-sort-based comparison engine uses user votes as the comparator, running three independent sorts (one per category). All state lives in React context/state — no persistence beyond the session. The app has three screens: Home, Test (pairwise voting), and Results (three ranked lists).

**Tech Stack:** Vite, React 19, TypeScript, CSS Modules (no UI library — keeping it minimal)

## Phase Overview

| Phase | Milestone | Epics | Status |
|-------|-----------|-------|--------|
| 1 | Scaffold + data + working comparison engine with voting UI | 1.1, 1.2, 1.3, 1.4 | Detailed |
| 2 | Results screen with three ranked lists + polish | 2.1, 2.2 | Epic-level |
| 3 | Visual polish, responsive design, image handling | 3.1, 3.2 | Epic-level |

---

## Algorithm Decision: Merge-Sort with Human Comparator

Why merge-sort over ELO or round-robin:
- **Round-robin** (every pair) = n(n-1)/2 comparisons = 190 for 20 people. Way too many clicks.
- **ELO** requires many rounds to stabilize and results feel arbitrary with few votes.
- **Merge-sort** = O(n log n) comparisons (~86 for 20 people, split across 3 categories = ~86 total since each matchup asks all 3 categories at once). Deterministic, produces a complete ranking, and every comparison is meaningful.

Each matchup presents two people and collects **all three votes at once** (beauty, attraction, romance), so the user answers 3 questions per pair. The merge-sort runs once, using the votes to build three independent sorted lists. This means ~86 screens, each with 3 quick taps — roughly 5 minutes total.

---

## Phase 1: Core App — Scaffold, Data, Engine, Voting UI

### Epic 1.1: Project Scaffold

**Goal:** Vite + React + TypeScript project runs with dev server, basic routing between Home/Test/Results screens
**Scope:** Project root — vite config, `src/` structure, routing
**Dependencies:** none
**Done when:** `npm run dev` serves the app; clicking "Start Test" on Home navigates to the Test screen; a placeholder Results route exists
**Status:** Pending

#### Task 1.1.1: Initialize Vite project with React + TypeScript

- [ ] Done

**Context:** Empty directory. No existing files.

**Implementation vision:** Use `npm create vite@latest . -- --template react-ts` to scaffold in place. Clean out boilerplate (`App.css` contents, default counter component). Set up a minimal folder structure:

```
src/
  components/     # React components
  data/           # JSON data file
  engine/         # Comparison/sorting logic
  types/          # TypeScript type definitions
  App.tsx         # Root with routing
  main.tsx        # Entry point
```

Use `react-router-dom` for routing with three routes: `/` (Home), `/test` (Test), `/results` (Results). Each route renders a placeholder component.

**Files:**
- Create: `src/types/index.ts`
- Create: `src/components/Home.tsx`
- Create: `src/components/Test.tsx`
- Create: `src/components/Results.tsx`
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

**Verification:** `npm run dev` — app loads at localhost; navigation between three routes works.

**Done when:** Three-route SPA runs in dev mode with placeholder content on each page.

---

### Epic 1.2: Famous People Data

**Goal:** A typed JSON dataset of 20+ famous people with diverse gender, age, and appeal profiles, importable by the app
**Scope:** `src/data/`, `src/types/`
**Dependencies:** Epic 1.1 (types)
**Done when:** Data file imports cleanly; TypeScript types enforce the schema; dataset has reasonable diversity

**Status:** Pending

#### Task 1.2.1: Define data types and create the dataset

- [ ] Done

**Context:** The data model needs: `id` (string), `name` (string), `gender` ("male" | "female" | "non-binary"), `age` (number — the age depicted, since same person can appear at different ages), `imageUrl` (string — URL to a photo), `description` (string — brief context like "singer, 2024" or "actor, 1990s").

**Implementation vision:** Define a `Person` type in `src/types/index.ts`. Create `src/data/people.json` with ~24 entries. Include diversity across:
- Gender: roughly balanced male/female, plus 1-2 non-binary
- Age: range from early 20s to 50s+; include 2-3 cases of same person at different ages (e.g., young Brad Pitt vs older Brad Pitt)
- Profession: actors, singers, models, athletes
- Ethnicity: diverse global representation

For images: use placeholder URLs initially (e.g., `"/images/person-id.jpg"`). Actual image sourcing is Phase 3. During dev, show the person's name/description prominently so the app is testable without images.

**Files:**
- Modify: `src/types/index.ts` — add `Person` type
- Create: `src/data/people.json` — the dataset

**Verification:** Import the JSON in a component and render the count. TypeScript compilation succeeds with no type errors.

**Done when:** 24+ entries in the JSON file, properly typed, importable.

---

### Epic 1.3: Merge-Sort Comparison Engine

**Goal:** A pure-logic engine that drives the pairwise comparison flow — it decides which pair to show next and accumulates votes into three independent rankings
**Scope:** `src/engine/`
**Dependencies:** Epic 1.2 (Person type)
**Done when:** Unit tests confirm the engine produces a correct total ordering from simulated votes across all three categories

**Status:** Pending

#### Task 1.3.1: Implement the interactive merge-sort engine

- [ ] Done

**Context:** Standard merge-sort, but instead of comparing values directly, the merge step pauses and asks the caller "which of these two wins?" The engine must track three parallel sorts (beauty, attraction, romance) but present them together — each matchup asks all three questions simultaneously to avoid showing the same pair three times.

**Implementation vision:** 

The engine exposes a state-machine interface:

```typescript
type ComparisonRequest = { left: Person; right: Person }
type Vote = { beauty: 'left' | 'right'; attraction: 'left' | 'right'; romance: 'left' | 'right' }
```

Approach: Run a single merge-sort sequence on the person array. The merge-sort determines the ORDER of comparisons (which pairs get compared). For each comparison, the user votes on all 3 categories. Store votes in a map keyed by `[personA.id, personB.id]`. After all comparisons are done, replay the merge-sort three times — once for each category — using the stored votes as the comparator. This way the user sees each pair exactly once but we get three rankings.

Implementation as a generator or callback-based state machine:
- `createEngine(people: Person[])` — shuffles and initializes
- `engine.getNextPair()` — returns `ComparisonRequest | null` (null = done)
- `engine.submitVote(vote: Vote)` — records the vote and advances
- `engine.getResults()` — returns `{ beauty: Person[]; attraction: Person[]; romance: Person[] }`
- `engine.getProgress()` — returns `{ completed: number; total: number }`

The total number of comparisons is deterministic for merge-sort (n*ceil(log2(n)) - 2^ceil(log2(n)) + 1 in worst case), so progress can be estimated upfront.

**Files:**
- Create: `src/engine/merge-sort.ts` — the engine
- Create: `src/engine/merge-sort.test.ts` — unit tests
- Modify: `src/types/index.ts` — add engine-related types (`Vote`, `ComparisonRequest`, `EngineState`)

**Verification:** `npx vitest run src/engine/` — tests pass for: (a) engine produces correct number of comparisons, (b) simulated votes yield expected ranking order, (c) three categories rank independently.

**Done when:** Engine correctly sorts a test array of 8 people using simulated votes, producing three independent rankings.

---

### Epic 1.4: Voting UI (Test Screen)

**Goal:** The Test screen presents pairs from the engine and collects three-category votes with a progress indicator
**Scope:** `src/components/Test.tsx`, related sub-components
**Dependencies:** Epic 1.2 (data), Epic 1.3 (engine)
**Done when:** User can start a test from Home, vote through all pairs, and the app navigates to Results when done

**Status:** Pending

#### Task 1.4.1: Build the Test screen with voting interface

- [ ] Done

**Context:** The Test screen is the core interaction. It shows two people side-by-side and three vote buttons per person (or three rows of A/B choice).

**Implementation vision:** 

Layout for each matchup:
```
[Progress: 12/86]

     Person A              Person B
  [Photo/Placeholder]   [Photo/Placeholder]
   Name, age              Name, age
   "Actor, 2020s"         "Singer, 1990s"

  Beauty:     [A] [B]
  Attraction: [A] [B]  
  Romance:    [A] [B]

         [Confirm Votes]
```

- Initialize the engine with shuffled people data on mount
- Each matchup requires all 3 categories to be voted before "Confirm" is enabled
- On confirm: submit vote to engine, get next pair
- When `getNextPair()` returns null: navigate to `/results` passing the results via React state (context or navigation state)
- Show progress bar: `completed / total` comparisons
- Add a brief instruction text on the first matchup explaining the three categories

State management: Use a `useReducer` in the Test component or a lightweight React context. No external state library.

**Files:**
- Modify: `src/components/Test.tsx` — main voting screen
- Create: `src/components/PersonCard.tsx` — person display card (photo placeholder + name + age + description)
- Create: `src/components/VoteControls.tsx` — the three-category voting buttons

**Verification:** `npm run dev` — start test, vote through all pairs, app navigates to Results route.

**Done when:** Full voting flow works end-to-end; all three categories must be voted per matchup; progress updates correctly.

---

## Phase 2: Results + Session Flow

### Epic 2.1: Results Screen

**Goal:** Results screen displays three ranked lists (beauty, attraction, romance) side-by-side from the completed test
**Scope:** `src/components/Results.tsx`, sub-components
**Dependencies:** Phase 1 complete
**Done when:** After completing a test, user sees three ranked lists; each list shows all people in voted order with rank numbers
**Status:** Pending

*(Tasks elaborated after Phase 1 lands.)*

### Epic 2.2: Session Flow Polish

**Goal:** Handle edge cases: restart test, go back to home from results, "are you sure?" on navigation away during test
**Scope:** `src/components/`, routing guards
**Dependencies:** Epic 2.1
**Done when:** User can restart; navigating away mid-test prompts confirmation; results are clearable
**Status:** Pending

*(Tasks elaborated after Phase 1 lands.)*

---

## Phase 3: Visual Polish + Images

### Epic 3.1: Image Handling

**Goal:** Replace placeholder images with actual photos — either bundled assets or reliable external URLs
**Scope:** `src/data/`, `public/images/`, `src/components/PersonCard.tsx`
**Dependencies:** Phase 2 complete
**Done when:** All people display photos; broken images show graceful fallback
**Status:** Pending

*(Tasks elaborated after Phase 2 lands.)*

### Epic 3.2: Responsive Design + Visual Polish

**Goal:** App looks good on mobile and desktop; voting is touch-friendly; results are scrollable and readable
**Scope:** CSS across all components
**Dependencies:** Epic 3.1
**Done when:** App is usable on 375px mobile and 1440px desktop; touch targets are 44px+
**Status:** Pending

*(Tasks elaborated after Phase 2 lands.)*
