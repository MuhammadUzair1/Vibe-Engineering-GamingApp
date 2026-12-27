import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Celebration } from '@/components/Celebration';
import { ScreenFrame } from '@/components/ScreenFrame';
import type { Sticker } from '@/content/stickers';
import { createQuestion, scoreRound } from '@/features/numberJungle/gameLogic';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

export default function NumberJungleScreen() {
  const { progress, completeRound } = useProgress();
  const { level } = progress.games.numberJungle;
  const [question, setQuestion] = useState(() => createQuestion(level));
  const [tried, setTried] = useState<number[]>([]);
  const [reward, setReward] = useState<{ stars: number; newStickers: Sticker[] } | null>(null);

  function choose(choice: number) {
    if (reward) return;
    if (choice !== question.answer) {
      setTried([...tried, choice]);
      return;
    }
    const outcome = scoreRound(tried.length + 1);
    setReward({ stars: outcome.stars, newStickers: completeRound('numberJungle', outcome) });
  }

  function nextRound() {
    setQuestion(createQuestion(level));
    setTried([]);
    setReward(null);
  }

  const { picture } = question;
  return (
    <ScreenFrame eyebrow="NUMBER JUNGLE" title="Jungle puzzle">
      <Text style={styles.prompt}>{question.prompt}</Text>
      {picture && (
        <View accessible accessibilityLabel={`${picture.groups} baskets with ${picture.size} mangoes in each`} style={styles.baskets}>
          {Array.from({ length: picture.groups }, (_, index) => (
            <Text key={index} style={styles.basket}>{picture.emoji.repeat(picture.size)}</Text>
          ))}
        </View>
      )}
      {reward ? (
        <Celebration {...reward} detail={question.explanation} nextLabel="Next puzzle" onNext={nextRound} />
      ) : (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {tried.length === 0 ? 'Take your time and pick an answer.' : `Good try! Here’s a hint: ${question.hint}`}
          </Text>
          <View style={styles.choices}>
            {question.choices.map(choice => {
              const wasTried = tried.includes(choice);
              return (
                <Pressable
                  key={choice}
                  accessibilityRole="button"
                  accessibilityLabel={`Answer ${choice}`}
                  accessibilityState={{ disabled: wasTried }}
                  disabled={wasTried}
                  onPress={() => choose(choice)}
                  style={[styles.choice, wasTried && styles.tried]}>
                  <Text style={styles.choiceText}>{choice}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  prompt: { ...text.body, fontSize: 21, lineHeight: 30, fontWeight: '700' },
  baskets: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  basket: { width: 118, backgroundColor: colors.cream, borderRadius: 18, borderWidth: 2, borderColor: '#E4AF25', padding: 10, fontSize: 26, lineHeight: 34, textAlign: 'center' },
  message: { ...text.body, minHeight: 50 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  choice: { width: 130, minHeight: 72, borderRadius: 24, backgroundColor: colors.sunshine, borderWidth: 3, borderColor: '#E4AF25', alignItems: 'center', justifyContent: 'center' },
  tried: { backgroundColor: colors.mist, borderColor: colors.mist, opacity: 0.6 },
  choiceText: { color: colors.navy, fontSize: 28, fontWeight: '800' },
});
