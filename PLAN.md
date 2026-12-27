# Kids Mobile Game Plan

## Working concept: Adventure Academy

**Adventure Academy** is a colorful, offline-friendly mobile game for children ages 8–12. Players help a friendly explorer restore a magical island by completing short learning games. Every activity lasts two to five minutes and rewards curiosity rather than speed or competition.

### Core experience

- Choose an island zone: Number Jungle, Word Beach, Shape Mountain, or Memory Garden.
- Play a simple challenge matched to the child’s progress.
- Earn stars, stickers, and decoration items for a personal treehouse.
- Unlock short, positive story moments as the island is restored.

### Learning mini-games (MVP)

1. **Number Jungle** (built) — solve multiplication, division, and two-step number puzzles.
2. **Memory Garden** (built) — turn over cards to find matching pictures, then match multiplications to their answers.
3. **Word Beach** (next) — needs a design for ages 8–12; the original idea, matching a picture to its first letter, is too easy.
4. **Shape Mountain** (next) — needs a design for ages 8–12; the original idea, dragging a shape to its outline, is too easy.

## Audience and safety principles

- Primary players: children aged 8–12 (decided 27 December 2026); setup and settings are for parents/caregivers.
- No ads, chat, social features, external links, location collection, or behavioral tracking.
- No purchases in the first release. Add a parental gate before any future purchase or external action.
- Never punish mistakes. Give calm encouragement, hints, and retry opportunities.
- Use large touch targets, short spoken/text instructions, high contrast, and no time pressure by default.

## MVP scope

### Included

- A home screen, player profile with a nickname/avatar, and four mini-games.
- Three difficulty levels per game, selected gradually from recent results.
- Stars, collectible stickers, and a simple treehouse decoration screen.
- Local-only progress saving.
- Optional sound, music, and vibration controls.
- A parent area protected by a simple hold-to-confirm gate.

### Deferred

- Accounts, cloud sync, multiplayer, leaderboards, ads, purchases, and online content.
- Multiple languages, voice recognition, and complex adaptive-learning models.

## Suggested technical direction

Build with **React Native + Expo + TypeScript** for a single Android/iOS codebase. Use Expo Router for navigation, a lightweight local state store, and AsyncStorage (or Expo SQLite if progress becomes relational) for device-only saves. Keep game rules independent from screens so they can be unit tested.

Suggested structure:

```text
src/app/             routes and screens (Expo Router)
src/components/      reusable accessible UI
src/features/        each mini-game and its game logic
src/content/         level definitions, text, and assets manifest
src/state/           profile, settings, rewards, and persistence
src/theme/           colors, typography, spacing, motion
src/utils/           pure shared helpers
assets/              illustrations, sound, and fonts
__tests__/           unit and interaction tests
```

## Delivery phases

Status as of 27 December 2026. Checked items are built and covered by automated tests or a browser run-through; nothing has been tested on a physical device yet.

### Phase 1 — Discovery and design

- [x] Confirm the age range: 8–12.
- [ ] Confirm platform priority, art direction, and educational goals.
- [ ] Write a child-friendly visual style guide and create low-fidelity screen flows.
- [ ] Define success measures: completed rounds, voluntary replay, parent-reported enjoyment, and frustration signals.

### Phase 2 — Playable vertical slice

- [x] Set up Expo/TypeScript, theme, and local persistence.
- [x] Set up Expo Router navigation, tests, linting, and type checking.
- [x] Build the home screen, Number Jungle, rewards, and the music setting.
- [ ] Test the loop with caregivers and a small, consented group of target-age children.

### Phase 3 — MVP build (in progress)

- [x] Rework Number Jungle for ages 8–12, with three levels.
- [x] Add Memory Garden, with three levels.
- [x] Add gentle difficulty progression based on recent results.
- [x] Add the hold-to-open parent area with a confirmed progress reset.
- [ ] Design and add Word Beach for ages 8–12. **Next.**
- [ ] Design and add Shape Mountain for ages 8–12.
- [ ] Add treehouse decorating (the sticker shelf is built).
- [ ] Add a player profile with a nickname and avatar.
- [ ] Add sound effects and vibration, each with its own control.
- [ ] Add animations that respect reduced-motion preferences.
- [ ] Resume an unfinished round after restarting the app (only finished rounds are saved today).
- [ ] Verify offline behavior and error recovery on a device.

### Phase 4 — Quality and launch preparation

- [ ] Test on small and large Android/iOS devices, including low-end hardware.
- [ ] Run accessibility, child-safety, privacy, and content reviews.
- [ ] Prepare store listing, privacy policy, age rating, screenshots, and a closed beta.

## Definition of done for MVP

- All four mini-games can be started, completed, retried, and resumed after restarting the app.
- Progress is stored only on-device and can be reset from the parent area.
- Every interaction is usable with large touch targets and understandable without reading fluency.
- Game logic, persistence, and reward rules have automated tests; primary flows receive device testing.
- The app works offline and contains no advertising, purchases, or unreviewed outbound links.
