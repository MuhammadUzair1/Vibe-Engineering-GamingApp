import { nextDifficulty, type Level } from '@/features/difficulty';
import { createBoard, flipCard, isComplete, isFaceUp, PAIRS_BY_LEVEL, scoreBoard, type Board } from '@/features/memoryGarden/gameLogic';
import { createQuestion } from '@/features/numberJungle/gameLogic';
import { applyRound, explorerLevel, roundsToNextExplorerLevel, scoreRound } from '@/features/rewards';
import { createPuzzle, emptySpelling, placeTile, takeBack, type UnscramblePuzzle } from '@/features/wordBeach/gameLogic';
import { clueWords, pictureWords, sentences } from '@/content/words';
import { initialProgress, upgradeProgress } from '@/state/progress';

const levels: Level[] = [1, 2, 3];

/** Small seeded generator (mulberry32), so that failures can be repeated. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Number Jungle', () => {
  test.each(levels)('level %i always offers four different positive choices including the answer', level => {
    for (let seed = 0; seed < 500; seed++) {
      const { answer, choices } = createQuestion(level, seeded(seed));
      expect(new Set(choices).size).toBe(4);
      expect(choices).toContain(answer);
      expect(Math.min(...choices)).toBeGreaterThan(0);
    }
  });

  test('answers match the numbers in the prompt', () => {
    const solve: Record<Level, (n: number[]) => number> = { 1: ([a, b]) => a * b, 2: ([a, b]) => a / b, 3: ([a, b, c]) => a * b - c };
    for (const level of levels) {
      for (let seed = 0; seed < 100; seed++) {
        const { prompt, answer } = createQuestion(level, seeded(seed));
        expect(answer).toBe(solve[level](prompt.match(/\d+/g)!.map(Number)));
      }
    }
  });

  test('a correct answer always earns at least two stars', () => {
    expect([1, 2, 3, 4].map(scoreRound)).toEqual([
      { stars: 3, result: 'strong' },
      { stars: 2, result: 'steady' },
      { stars: 2, result: 'tricky' },
      { stars: 2, result: 'tricky' },
    ]);
  });
});

describe('Memory Garden', () => {
  const card = (pairId: string) => ({ pairId, face: pairId, spoken: pairId });
  const small: Board = { cards: [card('a'), card('b'), card('a'), card('b')], open: [], matched: [], turns: 0 };

  test.each(levels)('level %i deals complete pairs with no ambiguous partners', level => {
    for (let seed = 0; seed < 200; seed++) {
      const { cards } = createBoard(level, seeded(seed));
      expect(cards).toHaveLength(PAIRS_BY_LEVEL[level] * 2);
      const pairIds = new Set(cards.map(c => c.pairId));
      expect(pairIds.size).toBe(PAIRS_BY_LEVEL[level]);
      for (const id of pairIds) expect(cards.filter(c => c.pairId === id)).toHaveLength(2);
    }
  });

  test('level 3 pairs each multiplication with its product', () => {
    for (const c of createBoard(3, seeded(1)).cards.filter(x => x.face.includes('×'))) {
      const [a, b] = c.face.split(' × ').map(Number);
      expect(String(a * b)).toBe(c.pairId);
    }
  });

  test('a mismatch stays visible until the next card is picked', () => {
    let board = flipCard(flipCard(small, 0), 1);
    expect(board).toMatchObject({ open: [0, 1], turns: 1, matched: [] });
    board = flipCard(board, 2);
    expect(board).toMatchObject({ open: [2], turns: 1 });
    expect(isFaceUp(board, 0)).toBe(false);
  });

  test('tapping an open or matched card changes nothing', () => {
    const open = flipCard(small, 0);
    expect(flipCard(open, 0)).toBe(open);
    const matched = flipCard(open, 2);
    expect(flipCard(matched, 0)).toBe(matched);
  });

  test('finishes when every pair is found', () => {
    const board = [0, 2, 1, 3].reduce(flipCard, small);
    expect(isComplete(board)).toBe(true);
    expect(scoreBoard(board)).toEqual({ stars: 3, result: 'strong' });
    expect(scoreBoard({ ...board, turns: 6 })).toEqual({ stars: 2, result: 'steady' });
    expect(scoreBoard({ ...board, turns: 7 })).toEqual({ stars: 2, result: 'tricky' });
  });
});

describe('Word Beach', () => {
  const shell: UnscramblePuzzle = { kind: 'unscramble', word: 'shell', emoji: null, clue: '', tiles: ['l', 'e', 's', 'l', 'h'] };
  const place = (tiles: number[], from = emptySpelling) => tiles.reduce((state, tile) => placeTile(shell, state, tile), from);

  test.each([1, 2] as const)('level %i scrambles every letter of the word and never shows the answer', level => {
    for (let seed = 0; seed < 500; seed++) {
      const puzzle = createPuzzle(level, [], seeded(seed)) as UnscramblePuzzle;
      expect([...puzzle.tiles].sort()).toEqual([...puzzle.word].sort());
      expect(puzzle.tiles.join('')).not.toBe(puzzle.word);
    }
  });

  test('no two words to unscramble share the same letters', () => {
    const letters = [...pictureWords, ...clueWords].map(({ word }) => [...word].sort().join(''));
    expect(new Set(letters).size).toBe(letters.length);
  });

  test('every sentence has one gap and four different choices', () => {
    for (const { sentence, answer, wrong } of sentences) {
      expect(sentence.split('___')).toHaveLength(2);
      expect(new Set([answer, ...wrong]).size).toBe(4);
    }
  });

  test('words the player has just seen are not repeated', () => {
    const avoid = pictureWords.slice(1).map(item => item.word);
    for (let seed = 0; seed < 50; seed++) expect(createPuzzle(1, avoid, seeded(seed)).word).toBe(pictureWords[0].word);
  });

  test('repeated letters can be used in either order', () => {
    expect(place([2, 4, 1, 0, 3])).toMatchObject({ solved: true, attempts: 1 });
    expect(place([2, 4, 1, 3, 0])).toMatchObject({ solved: true, attempts: 1 });
  });

  test('a wrong word keeps its correct start, reveals one letter, and can still be solved', () => {
    const wrong = place([2, 1, 4, 0, 3]);
    expect(wrong).toEqual({ placed: [2, 4], locked: 2, attempts: 1, solved: false });
    expect(takeBack(wrong)).toBe(wrong);
    expect(place([1, 0, 3], wrong)).toMatchObject({ solved: true, attempts: 2 });
  });

  test('taking back removes the last letter, and used tiles are ignored', () => {
    const two = place([2, 4]);
    expect(placeTile(shell, two, 4)).toBe(two);
    expect(takeBack(two).placed).toEqual([2]);
  });
});

describe('difficulty and rewards', () => {
  test('level changes only after two matching results in a row', () => {
    expect(nextDifficulty(1, [], 'strong')).toEqual({ level: 1, recent: ['strong'] });
    expect(nextDifficulty(1, ['strong'], 'strong')).toEqual({ level: 2, recent: [] });
    expect(nextDifficulty(2, ['strong'], 'tricky').level).toBe(2);
    expect(nextDifficulty(2, ['tricky'], 'tricky')).toEqual({ level: 1, recent: [] });
    expect(nextDifficulty(3, ['strong'], 'strong').level).toBe(3);
    expect(nextDifficulty(1, ['tricky'], 'tricky').level).toBe(1);
  });

  test('stickers come from their own game and are given once', () => {
    let progress = initialProgress;
    const earned: string[][] = [];
    for (let i = 0; i < 4; i++) {
      const round = applyRound(progress, 'memoryGarden', { stars: 2, result: 'steady' });
      progress = round.progress;
      earned.push(round.newStickers.map(s => s.id));
    }
    expect(earned).toEqual([[], [], ['garden-bloom'], []]);
    expect(progress).toMatchObject({ stars: 8, roundsPlayed: 4, stickers: ['garden-bloom'] });
    expect(progress.games.numberJungle).toEqual(initialProgress.games.numberJungle);
  });

  test('explorer level goes up every three rounds', () => {
    expect([0, 2, 3, 6].map(explorerLevel)).toEqual([1, 1, 2, 3]);
    expect([0, 2, 3].map(roundsToNextExplorerLevel)).toEqual([3, 1, 3]);
  });

  test('saves from the first version keep everything the player earned', () => {
    const old = { stars: 14, roundsPlayed: 5, stickers: ['jungle-leaf'], musicEnabled: true };
    expect(upgradeProgress(old)).toEqual({
      ...old,
      games: { numberJungle: { rounds: 5, level: 1, recent: [] }, memoryGarden: { rounds: 0, level: 1, recent: [] }, wordBeach: { rounds: 0, level: 1, recent: [] } },
    });
  });

  test('saves made before Word Beach keep their game levels', () => {
    const { wordBeach, ...games } = { ...initialProgress.games, memoryGarden: { rounds: 7, level: 3 as const, recent: [] } };
    const upgraded = upgradeProgress({ ...initialProgress, games });
    expect(upgraded.games).toEqual({ ...games, wordBeach });
  });
});
