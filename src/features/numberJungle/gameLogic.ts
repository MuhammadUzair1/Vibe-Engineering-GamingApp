export type Question = {
  answer: number;
  animals: string[];
  prompt: string;
};

const animalSets = ['🦜', '🐸', '🦋', '🐒', '🦊', '🐢'];

export function createQuestion(level: number, seed = Math.random): Question {
  const max = level === 1 ? 5 : level === 2 ? 10 : 15;
  const answer = Math.max(1, Math.floor(seed() * max) + 1);
  const animal = animalSets[Math.floor(seed() * animalSets.length)];
  return { answer, animals: Array.from({ length: answer }, () => animal), prompt: 'How many friends can you count?' };
}

export function answerIsCorrect(answer: number, question: Question): boolean {
  return answer === question.answer;
}

export function starsForRound(isCorrect: boolean, attempts: number): number {
  if (!isCorrect) return 0;
  return attempts === 1 ? 3 : 2;
}
