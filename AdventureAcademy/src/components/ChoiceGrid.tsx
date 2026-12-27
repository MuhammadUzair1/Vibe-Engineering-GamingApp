import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props<T> = { choices: readonly T[]; tried: readonly T[]; onChoose: (choice: T) => void };

/** Answer buttons. Choices that were already tried are dimmed and can't be picked again. */
export function ChoiceGrid<T extends string | number>({ choices, tried, onChoose }: Props<T>) {
  return (
    <View style={styles.choices}>
      {choices.map(choice => {
        const wasTried = tried.includes(choice);
        return (
          <Pressable
            key={choice}
            accessibilityRole="button"
            accessibilityLabel={`Answer ${choice}`}
            accessibilityState={{ disabled: wasTried }}
            disabled={wasTried}
            onPress={() => onChoose(choice)}
            style={[styles.choice, wasTried && styles.tried]}>
            <Text style={[styles.label, typeof choice === 'string' && styles.word]}>{choice}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  choice: { width: 146, minHeight: 72, borderRadius: 24, backgroundColor: colors.sunshine, borderWidth: 3, borderColor: '#E4AF25', alignItems: 'center', justifyContent: 'center' },
  tried: { backgroundColor: colors.mist, borderColor: colors.mist, opacity: 0.6 },
  label: { color: colors.navy, fontSize: 28, fontWeight: '800' },
  word: { fontSize: 19 },
});
