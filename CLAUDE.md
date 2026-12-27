# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Product guardrails, UI rules, and workflow (applies to everything here): @AGENTS.md

Expo-specific rules, including looking up current Expo docs before writing Expo code: @AdventureAcademy/AGENTS.md

`PLAN.md` holds the roadmap and MVP scope.

## Layout

The Expo app lives in `AdventureAcademy/`; run all app commands from there. The git repository root is this folder, one level above the app, so commits cover the app and these docs. It sits inside a larger course repository with its own remote and many unrelated projects. Check which repo you are in before any git operation.

## Commands (from `AdventureAcademy/`)

```powershell
npm.cmd install --cache .npm-cache            # install from the lockfile's dependencies
npm.cmd start                                 # Expo dev server (also: run android / run ios / run web)
npx.cmd tsc --noEmit                          # type check
npm.cmd test                                  # all tests
npx.cmd jest rules -t "Memory Garden"         # one test file, filtered by test name
npm.cmd run lint                              # ESLint
npx.cmd @expo/agent-cli install <package>     # add a dependency at an SDK-compatible version
npx.cmd @expo/agent-cli smoke --android       # check that the app bundles and launches without errors
```

Architecture, fragile spots, and product decisions are in the root `AGENTS.md` imported above.
