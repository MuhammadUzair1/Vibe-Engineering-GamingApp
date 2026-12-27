import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { ScreenFrame } from '@/components/ScreenFrame';
import { useProgress } from '@/state/ProgressContext';
import { colors } from '@/theme/colors';
import { text } from '@/theme/text';

const HOLD_MS = 1500;

/** The gate is part of this screen, so opening the route directly (a deep link or web address) can't skip it. */
export default function ParentScreen() {
  const [unlocked, setUnlocked] = useState(false);
  if (unlocked) return <ParentArea />;
  return (
    <ScreenFrame eyebrow="GROWN-UP AREA" title="Grown-ups only">
      <Text style={text.body}>Press and hold the button for two seconds to open the settings.</Text>
      <Pressable accessibilityRole="button" accessibilityHint="Press and hold to open" delayLongPress={HOLD_MS} onLongPress={() => setUnlocked(true)} style={styles.hold}>
        <Text style={styles.holdText}>Press and hold</Text>
      </Pressable>
    </ScreenFrame>
  );
}

function ParentArea() {
  const { saveFailed, reset } = useProgress();
  const [step, setStep] = useState<'idle' | 'confirming' | 'done'>('idle');
  return (
    <ScreenFrame eyebrow="GROWN-UP AREA" title="A safe place to play">
      <Text style={text.body}>
        Adventure Academy stores only stars, completed rounds, puzzle levels, stickers, and the music preference on this device. It has no ads, accounts, links, purchases, or tracking.
      </Text>
      {saveFailed && <Text style={styles.warning}>The latest change couldn’t be saved on this device. Check that it has free storage.</Text>}
      {step === 'confirming' ? (
        <View style={styles.confirm}>
          <Text style={text.body}>This removes all stars, levels, and stickers, and turns the music off. It can’t be undone.</Text>
          <AppButton label="Yes, reset everything" tone="secondary" onPress={() => { reset(); setStep('done'); }} />
          <AppButton label="Keep progress" onPress={() => setStep('idle')} />
        </View>
      ) : (
        <AppButton label="Reset on-device progress" tone="secondary" onPress={() => setStep('confirming')} />
      )}
      {step === 'done' && !saveFailed && <Text accessibilityLiveRegion="polite" style={text.body}>Progress has been reset.</Text>}
      <Text style={text.small}>Music: “Jungle Jingle Song (60 Second)” by Tom Parkin / MusicCatRF.com, licensed CC BY 3.0.</Text>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  hold: { minHeight: 72, minWidth: 240, borderRadius: 36, backgroundColor: colors.sunshine, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  holdText: { color: colors.navy, fontSize: 19, fontWeight: '800' },
  confirm: { width: '100%', backgroundColor: colors.cream, borderRadius: 22, padding: 18, alignItems: 'center', gap: 12 },
  warning: { ...text.body, fontWeight: '800' },
});
