import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_KEY = '@adventure-academy/progress-v1';
export type Progress = { stars: number; roundsPlayed: number; stickers: string[]; musicEnabled: boolean };
export const initialProgress: Progress = { stars: 0, roundsPlayed: 0, stickers: [], musicEnabled: false };

export async function loadProgress(): Promise<Progress> {
  try {
    const saved = await AsyncStorage.getItem(PROGRESS_KEY);
    return saved ? { ...initialProgress, ...JSON.parse(saved) } : initialProgress;
  } catch { return initialProgress; }
}
export async function saveProgress(progress: Progress): Promise<void> { await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); }
export async function resetProgress(): Promise<void> { await AsyncStorage.removeItem(PROGRESS_KEY); }
