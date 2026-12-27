import { createContext, use, useEffect, useRef, useState, type PropsWithChildren } from 'react';

import type { Sticker } from '@/content/stickers';
import { applyRound, type RoundOutcome } from '@/features/rewards';
import { initialProgress, loadProgress, resetProgress, saveProgress, type GameId, type Progress } from '@/state/progress';

type ProgressStore = {
  progress: Progress;
  /** False until the saved progress has been read. */
  ready: boolean;
  /** True when the latest change could not be written to the device. */
  saveFailed: boolean;
  completeRound: (game: GameId, outcome: RoundOutcome) => Sticker[];
  toggleMusic: () => void;
  reset: () => void;
};

const ProgressContext = createContext<ProgressStore | null>(null);

export function ProgressProvider({ children }: PropsWithChildren) {
  const [progress, setProgress] = useState(initialProgress);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // Writes run one at a time, so an older save can never land after a newer one or after a reset.
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    loadProgress().then(saved => {
      setProgress(saved);
      setReady(true);
    });
  }, []);

  function update(next: Progress, write: () => Promise<void>) {
    setProgress(next);
    writes.current = writes.current.then(write).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }

  const store: ProgressStore = {
    progress,
    ready,
    saveFailed,
    completeRound(game, outcome) {
      const { progress: next, newStickers } = applyRound(progress, game, outcome);
      update(next, () => saveProgress(next));
      return newStickers;
    },
    toggleMusic() {
      const next = { ...progress, musicEnabled: !progress.musicEnabled };
      update(next, () => saveProgress(next));
    },
    reset() {
      update(initialProgress, resetProgress);
    },
  };
  return <ProgressContext value={store}>{children}</ProgressContext>;
}

export function useProgress(): ProgressStore {
  const store = use(ProgressContext);
  if (!store) throw new Error('useProgress must be used inside ProgressProvider');
  return store;
}
