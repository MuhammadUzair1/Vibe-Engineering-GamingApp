import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import type { Sticker } from '@/content/stickers';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

type Props = { stars: number; detail: string; newStickers: Sticker[]; nextLabel: string; onNext: () => void };

export function Celebration({ stars, detail, newStickers, nextLabel, onNext }: Props) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.box}>
      <Text style={text.heading}>🎉 You earned {stars} stars!</Text>
      <Text style={text.body}>{detail}</Text>
      {newStickers.map(sticker => (
        <Text key={sticker.id} style={text.body}>{sticker.emoji} New sticker: {sticker.name}!</Text>
      ))}
      <AppButton label={nextLabel} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', backgroundColor: colors.cream, borderRadius: 28, padding: 20, alignItems: 'center', gap: 12 },
});
