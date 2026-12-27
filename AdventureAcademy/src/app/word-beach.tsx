import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Celebration } from '@/components/Celebration';
import { ChoiceGrid } from '@/components/ChoiceGrid';
import { ScreenFrame } from '@/components/ScreenFrame';
import type { Sticker } from '@/content/stickers';
import { scoreRound } from '@/features/rewards';
import { createPuzzle, emptySpelling, placeTile, takeBack, type SentencePuzzle, type UnscramblePuzzle } from '@/features/wordBeach/gameLogic';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

const REMEMBERED_WORDS = 6;

export default function WordBeachScreen() {
  const { progress, completeRound } = useProgress();
  const { level } = progress.games.wordBeach;
  const [puzzle, setPuzzle] = useState(() => createPuzzle(level));
  const [seen, setSeen] = useState<string[]>([]);
  const [reward, setReward] = useState<{ stars: number; newStickers: Sticker[] } | null>(null);

  function finish(attempts: number) {
    const outcome = scoreRound(attempts);
    setReward({ stars: outcome.stars, newStickers: completeRound('wordBeach', outcome) });
  }

  function nextRound() {
    const avoid = [...seen, puzzle.word].slice(-REMEMBERED_WORDS);
    setSeen(avoid);
    setPuzzle(createPuzzle(level, avoid));
    setReward(null);
  }

  const detail = puzzle.kind === 'sentence' ? `${puzzle.word}: ${puzzle.meaning}` : `You spelled ${puzzle.word.toUpperCase()}.`;
  return (
    <ScreenFrame eyebrow="WORD BEACH" title={puzzle.kind === 'sentence' ? 'Finish the sentence' : 'Unscramble the word'}>
      {puzzle.kind === 'sentence' ? (
        <Sentence key={puzzle.word} puzzle={puzzle} done={reward !== null} onSolved={finish} />
      ) : (
        <Unscramble key={puzzle.word} puzzle={puzzle} onSolved={finish} />
      )}
      {reward && <Celebration {...reward} detail={detail} nextLabel="Next word" onNext={nextRound} />}
    </ScreenFrame>
  );
}

function Unscramble({ puzzle, onSolved }: { puzzle: UnscramblePuzzle; onSolved: (attempts: number) => void }) {
  const [spelling, setSpelling] = useState(emptySpelling);
  const letters = Array.from(puzzle.word, (_, position) => puzzle.tiles[spelling.placed[position]]?.toUpperCase());

  function place(tile: number) {
    const next = placeTile(puzzle, spelling, tile);
    setSpelling(next);
    if (next.solved && !spelling.solved) onSolved(next.attempts);
  }

  return (
    <>
      {puzzle.emoji && <Text accessibilityLabel="Picture clue" style={styles.picture}>{puzzle.emoji}</Text>}
      <Text style={styles.clue}>{puzzle.clue}</Text>
      <View accessible accessibilityLabel={`Your word so far: ${letters.map(letter => letter ?? 'blank').join(', ')}`} style={styles.slots}>
        {letters.map((letter, position) => (
          <View key={position} style={[styles.slot, (position < spelling.locked || spelling.solved) && styles.rightSlot]}>
            <Text style={styles.letter}>{letter ?? ''}</Text>
          </View>
        ))}
      </View>
      {!spelling.solved && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {spelling.attempts === 0 ? 'Tap the letters in order.' : 'Good try! The yellow letters are right. Fill in the rest.'}
          </Text>
          <View style={styles.tiles}>
            {puzzle.tiles.map((tile, index) => {
              const used = spelling.placed.includes(index);
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  accessibilityLabel={`Letter ${tile.toUpperCase()}${used ? ', used' : ''}`}
                  accessibilityState={{ disabled: used }}
                  disabled={used}
                  onPress={() => place(index)}
                  style={[styles.tile, used && styles.usedTile]}>
                  <Text style={styles.letter}>{tile.toUpperCase()}</Text>
                </Pressable>
              );
            })}
          </View>
          <AppButton label="Take back a letter" tone="secondary" onPress={() => setSpelling(takeBack(spelling))} />
        </>
      )}
    </>
  );
}

function Sentence({ puzzle, done, onSolved }: { puzzle: SentencePuzzle; done: boolean; onSolved: (attempts: number) => void }) {
  const [tried, setTried] = useState<string[]>([]);

  function choose(choice: string) {
    if (done) return;
    if (choice === puzzle.word) onSolved(tried.length + 1);
    else setTried([...tried, choice]);
  }

  return (
    <>
      <Text accessibilityLabel={puzzle.sentence.replace('___', done ? puzzle.word : 'blank')} style={styles.clue}>
        {puzzle.sentence.replace('___', done ? puzzle.word : '_____')}
      </Text>
      {!done && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {tried.length === 0 ? 'Which word fits the gap?' : `Good try! Here’s a hint: the word means “${puzzle.meaning}”.`}
          </Text>
          <ChoiceGrid choices={puzzle.choices} tried={tried} onChoose={choose} />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  picture: { fontSize: 84, lineHeight: 104 },
  clue: { ...text.body, fontSize: 21, lineHeight: 30, fontWeight: '700' },
  slots: { width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  slot: { flex: 1, maxWidth: 52, height: 56, borderRadius: 12, borderWidth: 2, borderColor: colors.navy, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  rightSlot: { backgroundColor: colors.sunshine },
  letter: { color: colors.navy, fontSize: 24, fontWeight: '800' },
  message: { ...text.body, minHeight: 50 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  tile: { width: 60, height: 60, borderRadius: 16, borderWidth: 3, borderColor: '#E4AF25', backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  usedTile: { opacity: 0.25 },
});
