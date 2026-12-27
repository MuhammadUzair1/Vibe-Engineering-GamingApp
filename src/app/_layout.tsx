import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { JungleMusic } from '@/components/JungleMusic';
import { ProgressProvider, useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

function Island() {
  const { ready, progress } = useProgress();
  if (!ready) {
    return (
      <View style={styles.loading}>
        <Text style={text.title}>Adventure Academy</Text>
        <Text style={text.body}>Getting your island ready…</Text>
      </View>
    );
  }
  return (
    <>
      <JungleMusic enabled={progress.musicEnabled} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.sky } }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ProgressProvider>
      <StatusBar style="dark" />
      <Island />
    </ProgressProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.sky, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
