# Adventure Academy

A child-safe, offline-first Expo game for ages 8–12.

## Current playable slice

- Number Jungle: multiplication, division, and two-step puzzles, with hints after a wrong answer
- Memory Garden: find matching pictures, then match multiplications to their answers
- Word Beach: unscramble words from a picture or clue, then choose the word that completes a sentence
- Three puzzle levels per game that adjust gently to recent results
- Explorer levels, stars, and a sticker shelf in the treehouse
- Local-only progress, puzzle levels, stickers, and music preference
- Optional looping jungle music
- Hold-to-open parent area with a confirmed progress reset

## Run locally

```powershell
npm.cmd install --cache .npm-cache
npm.cmd start
```

Run the checks with `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run typecheck`.

Scan the Expo QR code with Expo Go on Android/iOS, or run the Android/iOS scripts with a configured emulator.

## Safety

There are no ads, accounts, purchases, external links, social features, or tracking. See the repository-level `AGENTS.md` and `PLAN.md` for project rules and roadmap.

## Audio attribution

“Jungle Jingle Song (60 Second)” by Tom Parkin / MusicCatRF.com is included under the Creative Commons Attribution 3.0 license. The bundled track plays only when a player turns on the Jungle music control.
