import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { label: string; onPress: () => void; tone?: 'primary' | 'secondary' };

export function AppButton({ label, onPress, tone = 'primary' }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, styles[tone], pressed && styles.pressed]}>
      <Text style={[styles.label, tone === 'secondary' && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, minWidth: 220, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.leafDark },
  secondary: { backgroundColor: colors.coral },
  pressed: { opacity: 0.82 },
  label: { color: colors.white, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  secondaryLabel: { color: colors.navy },
});
