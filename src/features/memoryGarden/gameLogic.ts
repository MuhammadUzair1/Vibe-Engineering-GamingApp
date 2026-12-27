import { gardenPictures } from '@/content/gardenCards';
import type { Level } from '@/features/difficulty';
import type { RoundOutcome } from '@/features/rewards';
import { randomInt, shuffle, type Random } from '@/utils/random';

export type Card = { pairId: string; face: string; spoken: string };
export type Board = {
  cards: Card[];
  /** Indexes of face-up cards that are not matched yet: none, one, or a pair that did not match. */
  open: number[];
  matched: string[];
  turns: number;
};

/** Every board fills complete rows of four cards. */
export const PAIRS_BY_LEVEL: Record<Level, number> = { 1: 6, 2: 10, 3: 8 };

function picturePairs(count: number, random: Random): Card[] {
  return shuffle(gardenPictures, random).slice(0, count).flatMap(({ emoji, name }) => {
    const card = { pairId: name, face: emoji, spoken: name };
    return [card, card];
  });
}

/** Pairs a multiplication with its answer. Answers never repeat, so each card has one partner. */
function factPairs(count: number, random: Random): Card[] {
  const facts = new Map<number, Card[]>();
  const products = new Map<number, [number, number][]>();
  for (let a = 3; a <= 9; a++) for (let b = a; b <= 9; b++) products.set(a * b, [...(products.get(a * b) ?? []), [a, b]]);
  for (const product of shuffle([...products.keys()], random).slice(0, count)) {
    const options = products.get(product)!;
    const [a, b] = options[randomInt(0, options.length - 1, random)];
    const pairId = String(product);
    facts.set(product, [
      { pairId, face: `${a} × ${b}`, spoken: `${a} times ${b}` },
      { pairId, face: pairId, spoken: pairId },
    ]);
  }
  return [...facts.values()].flat();
}

export function createBoard(level: Level, random: Random = Math.random): Board {
  const pairs = PAIRS_BY_LEVEL[level];
  const cards = level === 3 ? factPairs(pairs, random) : picturePairs(pairs, random);
  return { cards: shuffle(cards, random), open: [], matched: [], turns: 0 };
}

export function isFaceUp(board: Board, index: number): boolean {
  return board.open.includes(index) || board.matched.includes(board.cards[index].pairId);
}

/**
 * Turns a card over. Two cards that don't match stay visible until the player picks the next card,
 * so there is no timer and players can look for as long as they like.
 */
export function flipCard(board: Board, index: number): Board {
  if (board.matched.includes(board.cards[index].pairId)) return board;
  if (board.open.length === 2) return { ...board, open: [index] };
  if (board.open.includes(index)) return board;
  if (board.open.length === 0) return { ...board, open: [index] };
  const turns = board.turns + 1;
  const { pairId } = board.cards[index];
  if (board.cards[board.open[0]].pairId === pairId) return { ...board, open: [], matched: [...board.matched, pairId], turns };
  return { ...board, open: [board.open[0], index], turns };
}

export function isComplete(board: Board): boolean {
  return board.matched.length * 2 === board.cards.length;
}

export function scoreBoard(board: Board): RoundOutcome {
  const turnsPerPair = board.turns / (board.cards.length / 2);
  return { stars: turnsPerPair <= 2 ? 3 : 2, result: turnsPerPair <= 2 ? 'strong' : turnsPerPair <= 3 ? 'steady' : 'tricky' };
}
