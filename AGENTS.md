# Adventure Academy — agent instructions

This folder (`Class 10/`) is the root of the project's git repo (GitHub: `Vibe-Engineering-GamingApp`). The Expo app lives in `AdventureAcademy/`; run all app commands from there. The repo sits inside a larger course workspace (`Saylani/`) that is a separate git repo with unrelated projects, so check which repo you are in before any git operation.

## Commands (run from `AdventureAcademy/`)

- `npm.cmd install --cache .npm-cache` — install (uses the local cache)
- `npm.cmd start` — Expo dev server (`android`, `ios`, `web` scripts also exist)
- `npx.cmd tsc --noEmit` — type check (strict TS)
- `npx.cmd @expo/agent-cli install <pkg>` — add a dependency at an SDK-compatible version; never use npm/yarn/pnpm/bun add
- `npx.cmd @expo/agent-cli smoke --android` — gate: bundles and launches without errors

- `npm.cmd test` — all tests; `npx.cmd jest rules` runs one file, and `-t "name"` runs one test
- `npm.cmd run lint` — ESLint

## Architecture

- Routes live in `src/app/` (Expo Router). `_layout.tsx` loads saved progress before showing any screen. `parent.tsx` contains its own hold-to-open gate, so a deep link can't skip it.
- Game rules are pure and take an injectable random function: `src/features/<game>/gameLogic.ts`, `src/features/difficulty.ts` (level changes), and `src/features/rewards.ts` (`applyRound` adds stars, stickers, and level in one step).
- Screens change progress only through `useProgress()` in `src/state/ProgressContext.tsx`, which also queues device writes.
- `src/state/progress.ts` defines the saved data, under the key `@adventure-academy/progress-v1`. `upgradeProgress` fills in fields missing from older saves; extend it whenever the saved shape changes.
- Stickers, card pictures, words, and sentences are data in `src/content/`.

To add a game: add its `GameId`, default, and `upgradeProgress` line in `progress.ts`, its rules in `src/features/`, a route, an entry in the `islands` list in `src/app/index.tsx`, and a sticker.

## Things that are easy to break

- "Explorer level" (every 3 rounds, all games) is separate from each game's puzzle level (1–3, from recent results).
- Memory Garden has no timer on purpose: a mismatched pair stays visible until the next card is picked.
- Memory Garden boards must fill rows of four, and level 3 products must not repeat, or a card would have two valid partners.
- Word Beach accepts only the listed word, so don't add words with a common anagram (ocean/canoe) or sentences where two choices make sense.
- In tests, don't pass an async callback to `waitFor`; with Expo Router's fake timers it stops later updates from rendering. Flush with `await act(async () => {})` instead.

## Decisions

- Players are aged 8–12.
- Routes go in `src/app/`.

## Expo-specific (from `AdventureAcademy/AGENTS.md`)

- Expo ships breaking changes each SDK. Before touching Expo/RN APIs, run `npx @expo/agent-cli docs:search <query>`; never answer from memory.
- `ios/` and `android/` do not exist (Continuous Native Generation). Configure native behavior in `app.json`, never hand-edit native folders.
- After adding a library, run `npx @expo/agent-cli status` to check Expo Go compatibility.
- Before declaring a task done, run `npx @expo/agent-cli typecheck` and `npx @expo/agent-cli lint`.

## Child-safety guardrails (from `PLAN.md` / `README.md`)

- No ads, chat, social features, external links, location collection, or behavioral tracking.
- No purchases in the first release; add a parental gate before any future purchase or external action.
- Never punish mistakes; calm encouragement, hints, retries.
- Large touch targets, short instructions, high contrast, no time pressure.
