import type { GameId } from '@/state/progress';

export type Sticker = { id: string; emoji: string; name: string; game: GameId; roundsNeeded: number; hint: string };

export const stickers: readonly Sticker[] = [
  { id: 'jungle-leaf', emoji: '🍃', name: 'Jungle Leaf', game: 'numberJungle', roundsNeeded: 3, hint: 'Finish 3 Number Jungle rounds' },
  { id: 'garden-bloom', emoji: '🌺', name: 'Garden Bloom', game: 'memoryGarden', roundsNeeded: 3, hint: 'Finish 3 Memory Garden rounds' },
  { id: 'beach-shell', emoji: '🐚', name: 'Beach Shell', game: 'wordBeach', roundsNeeded: 3, hint: 'Finish 3 Word Beach rounds' },
];
