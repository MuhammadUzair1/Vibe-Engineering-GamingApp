import { StyleSheet, Text, View } from 'react-native';

import { ScreenFrame } from '@/components/ScreenFrame';
import { stickers } from '@/content/stickers';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

export default function TreehouseScreen() {
  const { progress } = useProgress();
  return (
    <ScreenFrame eyebrow="MY TREEHOUSE" title="Your explorer hideout">
      <Text accessible={false} style={styles.tree}>🌳</Text>
      <Text style={text.heading}>Sticker shelf</Text>
      <View style={styles.shelf}>
        {stickers.map(sticker => {
          const found = progress.stickers.includes(sticker.id);
          return (
            <View key={sticker.id} accessible style={styles.sticker}>
              <Text style={styles.emoji}>{found ? sticker.emoji : '❔'}</Text>
              <Text style={text.body}>{found ? `${sticker.name} found!` : sticker.hint}</Text>
            </View>
          );
        })}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  tree: { fontSize: 96 },
  shelf: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  sticker: { flexGrow: 1, flexBasis: 140, backgroundColor: colors.cream, padding: 18, borderRadius: 22, alignItems: 'center', gap: 8 },
  emoji: { fontSize: 48 },
});
