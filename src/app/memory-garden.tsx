import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Celebration } from '@/components/Celebration';
import { ScreenFrame } from '@/components/ScreenFrame';
import type { Sticker } from '@/content/stickers';
import { createBoard, flipCard, isComplete, isFaceUp, scoreBoard, type Board } from '@/features/memoryGarden/gameLogic';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

const COLUMNS = 4;

function message(board: Board): string {
  if (board.open.length === 2) return 'Not a pair this time. Remember them, then pick your next card.';
  if (board.open.length === 1) return 'Now find its partner.';
  return board.matched.length > 0 ? 'You found a pair! Pick another card.' : 'Pick any card to begin.';
}

export default function MemoryGardenScreen() {
  const { progress, completeRound } = useProgress();
  const { level } = progress.games.memoryGarden;
  const [board, setBoard] = useState(() => createBoard(level));
  // Kept with the board, because finishing a round can change the player's level.
  const [boardLevel, setBoardLevel] = useState(level);
  const [reward, setReward] = useState<{ stars: number; newStickers: Sticker[] } | null>(null);

  function pick(index: number) {
    if (reward) return;
    const next = flipCard(board, index);
    setBoard(next);
    if (!isComplete(next)) return;
    const outcome = scoreBoard(next);
    setReward({ stars: outcome.stars, newStickers: completeRound('memoryGarden', outcome) });
  }

  function nextRound() {
    setBoard(createBoard(level));
    setBoardLevel(level);
    setReward(null);
  }

  const rows = Array.from({ length: board.cards.length / COLUMNS }, (_, row) => board.cards.slice(row * COLUMNS, (row + 1) * COLUMNS));
  return (
    <ScreenFrame eyebrow="MEMORY GARDEN" title="Find the pairs">
      <Text style={text.body}>{boardLevel === 3 ? 'Match each multiplication with its answer.' : 'Match the pictures that are the same.'}</Text>
      {reward ? (
        <Celebration {...reward} detail={`You found every pair in ${board.turns} turns.`} nextLabel="Plant a new garden" onNext={nextRound} />
      ) : (
        <Text accessibilityLiveRegion="polite" style={styles.message}>{message(board)}</Text>
      )}
      <View style={styles.board}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((card, column) => {
              const index = rowIndex * COLUMNS + column;
              const faceUp = isFaceUp(board, index);
              const matched = board.matched.includes(card.pairId);
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  accessibilityLabel={`Card ${index + 1}, ${faceUp ? card.spoken : 'face down'}${matched ? ', matched' : ''}`}
                  onPress={() => pick(index)}
                  style={[styles.card, faceUp && styles.faceUp, matched && styles.matched]}>
                  <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.face, boardLevel === 3 && faceUp && styles.fact]}>
                    {faceUp ? card.face : '🌿'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  message: { ...text.body, minHeight: 50, fontWeight: '700' },
  board: { width: '100%', maxWidth: 440, gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, aspectRatio: 0.9, borderRadius: 16, borderWidth: 3, borderColor: colors.leafDark, backgroundColor: colors.leaf, alignItems: 'center', justifyContent: 'center' },
  faceUp: { backgroundColor: colors.white },
  matched: { backgroundColor: '#FFF1BA', borderColor: '#E4AF25' },
  face: { color: colors.navy, fontSize: 32 },
  fact: { fontSize: 20, fontWeight: '800' },
});
