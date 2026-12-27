import type { Level } from '@/features/difficulty';
import type { RoundOutcome } from '@/features/rewards';
import { randomInt, shuffle, type Random } from '@/utils/random';

export type Question = {
  answer: number;
  /** Four different positive numbers in ascending order, including the answer. */
  choices: number[];
  prompt: string;
  hint: string;
  /** Shown after the round, so that the answer always comes with its working. */
  explanation: string;
  /** Level 1 draws the groups; later levels are worked out from the words. */
  picture: { emoji: string; groups: number; size: number } | null;
};

const CHOICE_COUNT = 4;

function makeChoices(answer: number, nearMisses: number[], random: Random): number[] {
  const wrong = [...new Set(nearMisses)].filter(n => n > 0 && n !== answer);
  return [answer, ...shuffle(wrong, random).slice(0, CHOICE_COUNT - 1)].sort((a, b) => a - b);
}

function multiplication(random: Random): Question {
  const groups = randomInt(2, 5, random);
  const size = randomInt(2, 6, random);
  const answer = groups * size;
  return {
    answer,
    choices: makeChoices(answer, [answer - 1, answer + 1, answer - size, answer + size, answer + groups], random),
    prompt: `${groups} baskets hold ${size} mangoes each. How many mangoes are there altogether?`,
    hint: `Count up in ${size}s, once for each basket.`,
    explanation: `${groups} × ${size} = ${answer}`,
    picture: { emoji: '🥭', groups, size },
  };
}

function division(random: Random): Question {
  const monkeys = randomInt(3, 9, random);
  const answer = randomInt(3, 9, random);
  const total = monkeys * answer;
  return {
    answer,
    choices: makeChoices(answer, [answer - 2, answer - 1, answer + 1, answer + 2, answer + 3], random),
    prompt: `${total} bananas are shared equally between ${monkeys} monkeys. How many does each monkey get?`,
    hint: `Which number times ${monkeys} makes ${total}?`,
    explanation: `${total} ÷ ${monkeys} = ${answer}`,
    picture: null,
  };
}

function twoSteps(random: Random): Question {
  const parrots = randomInt(3, 9, random);
  const seeds = randomInt(4, 9, random);
  const eaten = randomInt(2, 9, random);
  const total = parrots * seeds;
  const answer = total - eaten;
  return {
    answer,
    choices: makeChoices(answer, [total, answer - 1, answer + 1, answer - 10, answer + 10, answer + seeds], random),
    prompt: `${parrots} parrots collect ${seeds} seeds each. Together they eat ${eaten} seeds. How many seeds are left?`,
    hint: `First work out ${parrots} × ${seeds}. Then take away ${eaten}.`,
    explanation: `${parrots} × ${seeds} = ${total}, and ${total} − ${eaten} = ${answer}`,
    picture: null,
  };
}

export function createQuestion(level: Level, random: Random = Math.random): Question {
  if (level === 1) return multiplication(random);
  if (level === 2) return division(random);
  return twoSteps(random);
}

/** Scores a correctly answered round. `attempts` includes the correct one. */
export function scoreRound(attempts: number): RoundOutcome {
  return { stars: attempts === 1 ? 3 : 2, result: attempts === 1 ? 'strong' : attempts === 2 ? 'steady' : 'tricky' };
}
