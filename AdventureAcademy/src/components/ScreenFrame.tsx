import { router } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

type Props = PropsWithChildren<{ eyebrow: string; title: string; showBack?: boolean }>;

function goHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function ScreenFrame({ eyebrow, title, showBack = true, children }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      {showBack && (
        <Pressable accessibilityRole="button" accessibilityLabel="Back to home" onPress={goHome} style={styles.back}>
          <Text style={styles.backText}>← Home</Text>
        </Pressable>
      )}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={text.eyebrow}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={text.title}>{title}</Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.sky },
  content: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', padding: 24, alignItems: 'center', gap: 16 },
  back: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingHorizontal: 20 },
  backText: { color: colors.leafDark, fontSize: 16, fontWeight: '800' },
});
