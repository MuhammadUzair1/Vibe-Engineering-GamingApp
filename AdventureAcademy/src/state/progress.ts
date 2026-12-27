import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Level, RoundResult } from '@/features/difficulty';

export const PROGRESS_KEY = '@adventure-academy/progress-v1';

export type GameId = 'numberJungle' | 'memoryGarden' | 'wordBeach';
export type GameProgress = { rounds: number; level: Level; recent: RoundResult[] };
export type Progress = {
  stars: number;
  roundsPlayed: number;
  stickers: string[];
  musicEnabled: boolean;
  games: Record<GameId, GameProgress>;
};

const newGame: GameProgress = { rounds: 0, level: 1, recent: [] };
export const initialProgress: Progress = {
  stars: 0,
  roundsPlayed: 0,
  stickers: [],
  musicEnabled: false,
  games: { numberJungle: newGame, memoryGarden: newGame, wordBeach: newGame },
};

/** Fills in fields that older saves don't have. Saves without `games` only ever contain Number Jungle rounds. */
export function upgradeProgress(saved: Partial<Omit<Progress, 'games'>> & { games?: Partial<Progress['games']> }): Progress {
  const numberJungle = saved.games ? newGame : { ...newGame, rounds: saved.roundsPlayed ?? 0 };
  return {
    ...initialProgress,
    ...saved,
    games: {
      numberJungle: { ...numberJungle, ...saved.games?.numberJungle },
      memoryGarden: { ...newGame, ...saved.games?.memoryGarden },
      wordBeach: { ...newGame, ...saved.games?.wordBeach },
    },
  };
}

export async function loadProgress(): Promise<Progress> {
  try {
    const saved = await AsyncStorage.getItem(PROGRESS_KEY);
    return saved ? upgradeProgress(JSON.parse(saved)) : initialProgress;
  } catch {
    return initialProgress;
  }
}

export async function saveProgress(progress: Progress): Promise<void> {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export async function resetProgress(): Promise<void> {
  await AsyncStorage.removeItem(PROGRESS_KEY);
}
