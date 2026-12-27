import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { ScreenFrame } from '@/components/ScreenFrame';
import { explorerLevel, roundsToNextExplorerLevel } from '@/features/rewards';
import type { GameId } from '@/state/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

const islands: { id: GameId; name: string; emoji: string; description: string; action: string; href: Href }[] = [
  { id: 'numberJungle', name: 'Number Jungle', emoji: '🌴 🦜 🐒', description: 'Solve number puzzles for the jungle animals.', action: 'Explore the jungle', href: '/number-jungle' },
  { id: 'memoryGarden', name: 'Memory Garden', emoji: '🌻 🐝 🦋', description: 'Turn over cards and find the matching pairs.', action: 'Enter the garden', href: '/memory-garden' },
  { id: 'wordBeach', name: 'Word Beach', emoji: '🏖️ 🐚 🦀', description: 'Unscramble words and finish sentences.', action: 'Go to the beach', href: '/word-beach' },
];

export default function HomeScreen() {
  const { progress, toggleMusic } = useProgress();
  const roundsLeft = roundsToNextExplorerLevel(progress.roundsPlayed);
  return (
    <ScreenFrame eyebrow="YOUR MAGICAL ISLAND" title="Adventure Academy" showBack={false}>
      <View style={styles.stats}>
        <Text style={styles.stat}>⭐ {progress.stars} stars</Text>
        <Text style={styles.stat}>🏅 Explorer level {explorerLevel(progress.roundsPlayed)}</Text>
      </View>
      <Text style={text.body}>Finish {roundsLeft} more round{roundsLeft === 1 ? '' : 's'} to reach the next explorer level.</Text>
      {islands.map(island => (
        <View key={island.id} style={styles.card}>
          <Text accessible={false} style={styles.cardEmoji}>{island.emoji}</Text>
          <Text style={text.heading}>{island.name}</Text>
          <Text style={text.body}>{island.description}</Text>
          <Text style={text.small}>Puzzle level {progress.games[island.id].level} of 3</Text>
          <AppButton label={island.action} onPress={() => router.push(island.href)} />
        </View>
      ))}
      <View style={styles.locked}>
        <Text style={text.heading}>🔒 A new island is growing</Text>
        <Text style={text.body}>Shape Mountain</Text>
      </View>
      <AppButton label="Visit my treehouse" tone="secondary" onPress={() => router.push('/treehouse')} />
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel="Jungle music"
        accessibilityState={{ checked: progress.musicEnabled }}
        onPress={toggleMusic}
        style={styles.music}>
        <Text style={styles.musicIcon}>{progress.musicEnabled ? '🎵' : '🔇'}</Text>
        <Text style={styles.musicLabel}>Jungle music: {progress.musicEnabled ? 'on' : 'off'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/parent')} style={styles.parentLink}>
        <Text style={styles.parentText}>For grown-ups</Text>
      </Pressable>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  stat: { backgroundColor: colors.cream, borderRadius: 18, color: colors.navy, fontSize: 16, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 8 },
  card: { width: '100%', backgroundColor: colors.cream, borderRadius: 28, padding: 22, alignItems: 'center', gap: 10 },
  cardEmoji: { fontSize: 40 },
  locked: { width: '100%', backgroundColor: colors.mist, borderRadius: 22, padding: 18, gap: 6 },
  music: { width: '100%', minHeight: 56, backgroundColor: colors.white, borderRadius: 20, borderWidth: 2, borderColor: '#B9D6C5', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  musicIcon: { fontSize: 28 },
  musicLabel: { color: colors.navy, fontSize: 17, fontWeight: '800' },
  parentLink: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  parentText: { color: colors.leafDark, textDecorationLine: 'underline', fontSize: 15, fontWeight: '700' },
});
