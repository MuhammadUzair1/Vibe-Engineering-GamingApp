import { stickers, type Sticker } from '@/content/stickers';
import { nextDifficulty, type RoundResult } from '@/features/difficulty';
import type { GameId, Progress } from '@/state/progress';

export const ROUNDS_PER_EXPLORER_LEVEL = 3;

export type RoundOutcome = { stars: number; result: RoundResult };

/** Scores a puzzle that was answered correctly. `attempts` includes the correct one. */
export function scoreRound(attempts: number): RoundOutcome {
  return { stars: attempts === 1 ? 3 : 2, result: attempts === 1 ? 'strong' : attempts === 2 ? 'steady' : 'tricky' };
}

export function explorerLevel(roundsPlayed: number): number {
  return Math.floor(roundsPlayed / ROUNDS_PER_EXPLORER_LEVEL) + 1;
}

export function roundsToNextExplorerLevel(roundsPlayed: number): number {
  return ROUNDS_PER_EXPLORER_LEVEL - (roundsPlayed % ROUNDS_PER_EXPLORER_LEVEL);
}

/** Adds a finished round to the player's progress, including stickers and difficulty. */
export function applyRound(progress: Progress, game: GameId, outcome: RoundOutcome): { progress: Progress; newStickers: Sticker[] } {
  const before = progress.games[game];
  const rounds = before.rounds + 1;
  const newStickers = stickers.filter(s => s.game === game && rounds >= s.roundsNeeded && !progress.stickers.includes(s.id));
  return {
    newStickers,
    progress: {
      ...progress,
      stars: progress.stars + outcome.stars,
      roundsPlayed: progress.roundsPlayed + 1,
      stickers: [...progress.stickers, ...newStickers.map(s => s.id)],
      games: { ...progress.games, [game]: { rounds, ...nextDifficulty(before.level, before.recent, outcome.result) } },
    },
  };
}
