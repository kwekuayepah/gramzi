# Gramzi

A daily Wordle-style word game for people in tech and startups. Guess the word in six
tries, unlock clues as you go, then read a short explainer of the concept.

No backend, no database, no accounts. Everything runs in the browser.

## Commands

```bash
npm run dev        # local development at http://localhost:3000
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `lib/config.ts` | Every tunable value: max guesses, clue schedule, start date, storage keys |
| `lib/words.ts` | The word list and all its copy. The order is the schedule |
| `lib/*.ts` | Game logic as pure TypeScript with no React, one test file each in `tests/` |
| `hooks/` | `usePuzzleNumber` (which day it is) and `useGame` (state and keyboard input) |
| `components/` | Rendering only; they forward events to the hook |

## Theme

`app/globals.css` is the single source of truth for colours, type, radius and motion.
Change a value there once and every component follows; components only use the classes
it generates (`bg-surface`, `text-muted`, `rounded-card`, `tile-correct`, ...).
`lib/brand.ts` repeats the few brand values that generated images need, and a test fails
if the two drift apart. Run the dev server and open `/styleguide` to see every token in
light and dark side by side (that page does not exist in production).

## Common changes

- **Add words:** append to the end of `lib/words.ts`. Never insert or reorder, because
  that changes which word lands on which day. `npm test` checks every entry.
- **Set the launch date:** change `EPOCH_DATE` in `lib/config.ts` to the UTC date of
  puzzle #1. Changing it after launch renumbers every puzzle.
- **Change difficulty:** edit `MAX_GUESSES` or `CLUE_SCHEDULE` in `lib/config.ts`.

## How the daily word works

The puzzle number is the count of UTC days since `EPOCH_DATE`, so everyone gets the same
word and it changes at midnight UTC. The list wraps around when it runs out. Because
there is no server, the answers ship with the page.
