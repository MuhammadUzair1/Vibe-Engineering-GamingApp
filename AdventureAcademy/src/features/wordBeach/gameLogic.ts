import { clueWords, pictureWords, sentences } from '@/content/words';
import type { Level } from '@/features/difficulty';
import { randomInt, shuffle, type Random } from '@/utils/random';

export type UnscramblePuzzle = { kind: 'unscramble'; word: string; emoji: string | null; clue: string; tiles: string[] };
export type SentencePuzzle = { kind: 'sentence'; word: string; sentence: string; choices: string[]; meaning: string };
export type Puzzle = UnscramblePuzzle | SentencePuzzle;

function scramble(word: string, random: Random): string[] {
  const tiles = shuffle([...word], random);
  // A shuffle can land on the answer. Moving the first letter to the end always changes these words.
  return tiles.join('') === word ? [...tiles.slice(1), tiles[0]] : tiles;
}

/** `avoid` lists words the player has just seen. */
export function createPuzzle(level: Level, avoid: readonly string[] = [], random: Random = Math.random): Puzzle {
  function pick<T>(items: readonly T[], wordOf: (item: T) => string): T {
    const fresh = items.filter(item => !avoid.includes(wordOf(item)));
    const pool = fresh.length > 0 ? fresh : items;
    return pool[randomInt(0, pool.length - 1, random)];
  }
  if (level === 1) {
    const { word, emoji } = pick(pictureWords, item => item.word);
    return { kind: 'unscramble', word, emoji, clue: 'What is in the picture?', tiles: scramble(word, random) };
  }
  if (level === 2) {
    const { word, clue } = pick(clueWords, item => item.word);
    return { kind: 'unscramble', word, emoji: null, clue, tiles: scramble(word, random) };
  }
  const { sentence, answer, wrong, meaning } = pick(sentences, item => item.answer);
  return { kind: 'sentence', word: answer, sentence, choices: shuffle([answer, ...wrong], random), meaning };
}

export type Spelling = {
  /** Indexes into the puzzle's tiles, in the order they were placed. */
  placed: number[];
  /** How many letters at the start are known to be right and can't be taken back. */
  locked: number;
  /** Number of complete words tried. */
  attempts: number;
  solved: boolean;
};

export const emptySpelling: Spelling = { placed: [], locked: 0, attempts: 0, solved: false };

/** Finds tiles that spell the first `length` letters of the word. */
function tilesForStart({ word, tiles }: UnscramblePuzzle, length: number): number[] {
  const used: number[] = [];
  for (const letter of word.slice(0, length)) used.push(tiles.findIndex((tile, index) => tile === letter && !used.includes(index)));
  return used;
}

/**
 * Adds a letter. A finished word that isn't right keeps its correct beginning and reveals one more letter,
 * so every try brings the player closer.
 */
export function placeTile(puzzle: UnscramblePuzzle, spelling: Spelling, tile: number): Spelling {
  if (spelling.solved || spelling.placed.includes(tile)) return spelling;
  const placed = [...spelling.placed, tile];
  if (placed.length < puzzle.word.length) return { ...spelling, placed };
  const attempts = spelling.attempts + 1;
  const firstWrong = placed.findIndex((index, position) => puzzle.tiles[index] !== puzzle.word[position]);
  if (firstWrong === -1) return { ...spelling, placed, attempts, solved: true };
  const locked = firstWrong + 1;
  return { placed: tilesForStart(puzzle, locked), locked, attempts, solved: false };
}

export function takeBack(spelling: Spelling): Spelling {
  if (spelling.solved || spelling.placed.length <= spelling.locked) return spelling;
  return { ...spelling, placed: spelling.placed.slice(0, -1) };
}
