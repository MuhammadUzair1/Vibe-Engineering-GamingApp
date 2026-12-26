import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { answerIsCorrect, createQuestion, Question, starsForRound } from './src/features/numberJungle/gameLogic';
import { initialProgress, loadProgress, Progress, resetProgress, saveProgress } from './src/state/progress';
import { colors } from './src/theme/colors';

type Screen = 'home' | 'game' | 'treehouse' | 'parent';
function Button({ label, onPress, color = colors.leaf }: { label: string; onPress: () => void; color?: string }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.button, { backgroundColor: color, opacity: pressed ? 0.82 : 1 }]}><Text style={s.buttonText}>{label}</Text></Pressable>;
}

function JungleMusic({ enabled }: { enabled: boolean }) {
  const player = useAudioPlayer(require('./assets/audio/jungle-jingle.mp3'));
  useEffect(() => {
    player.loop = true;
    player.volume = 0.12;
    if (enabled) player.play(); else player.pause();
  }, [enabled, player]);
  return null;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [ready, setReady] = useState(false);
  const [question, setQuestion] = useState<Question>(() => createQuestion(1));
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('Count each animal slowly. You can do it!');
  useEffect(() => { loadProgress().then(saved => { setProgress(saved); setReady(true); }); }, []);

  function beginRound() { setQuestion(createQuestion(progress.roundsPlayed >= 4 ? 2 : 1)); setAttempts(0); setMessage('Count each animal slowly. You can do it!'); setScreen('game'); }
  async function chooseAnswer(choice: number) {
    if (message.startsWith('Wonderful')) return;
    const nextAttempts = attempts + 1; setAttempts(nextAttempts);
    if (!answerIsCorrect(choice, question)) { setMessage('Nice try! Let’s point to each friend and count again.'); return; }
    const earned = starsForRound(true, nextAttempts);
    const hasSticker = progress.roundsPlayed + 1 >= 3 && !progress.stickers.includes('jungle-leaf');
    const next = { ...progress, stars: progress.stars + earned, roundsPlayed: progress.roundsPlayed + 1, stickers: hasSticker ? [...progress.stickers, 'jungle-leaf'] : progress.stickers };
    setProgress(next); await saveProgress(next); setMessage(`Wonderful counting! You earned ${earned} stars.`);
  }
  async function clearProgress() { await resetProgress(); setProgress(initialProgress); setScreen('home'); }
  async function toggleMusic() {
    const next = { ...progress, musicEnabled: !progress.musicEnabled };
    setProgress(next);
    await saveProgress(next);
  }
  if (!ready) return <SafeAreaView style={s.loading}><Text style={s.title}>Adventure Academy</Text><Text style={s.body}>Getting your island ready…</Text></SafeAreaView>;

  const level = Math.floor(progress.roundsPlayed / 3) + 1;
  const questRounds = progress.roundsPlayed % 3;
  return <SafeAreaView style={s.safe}><StatusBar style="dark" /><JungleMusic enabled={progress.musicEnabled} />
    {screen !== 'home' && <Pressable accessibilityRole="button" accessibilityLabel="Back to home" onPress={() => setScreen('home')} style={s.back}><Text style={s.backText}>← Home</Text></Pressable>}
    {screen === 'home' && <ScrollView contentContainerStyle={s.content}><Text style={s.eyebrow}>YOUR MAGICAL ISLAND</Text><Text style={s.title}>Adventure Academy</Text><Text style={s.body}>Hello, explorer! The jungle is waiting for your next discovery.</Text><View style={s.stats}><Text style={s.stat}>⭐ {progress.stars} stars</Text><Text style={s.stat}>🏅 Explorer level {level}</Text></View><View style={s.quest}><View><Text style={s.questTitle}>Today’s jungle quest</Text><Text style={s.questText}>Finish {3 - questRounds} more round{3 - questRounds === 1 ? '' : 's'} to grow your explorer badge.</Text></View><Text style={s.questEmoji}>{questRounds === 0 ? '🧭' : questRounds === 1 ? '🗺️' : '🏆'}</Text></View><View style={s.map}><Text style={s.mapTitle}>Island trail</Text><View style={s.mapPath}><Text style={s.mapNode}>🏠</Text><Text style={s.mapLine}>···</Text><Text style={s.mapNode}>🌴</Text><Text style={s.mapLine}>···</Text><Text style={s.mapNode}>🏖️</Text><Text style={s.mapLine}>···</Text><Text style={s.mapNode}>⛰️</Text></View><Text style={s.mapCaption}>Home · Number Jungle · Word Beach · Shape Mountain</Text></View><View style={s.hero}><Text style={s.heroEmoji}>🌴 🦜 🐒</Text><Text style={s.heroTitle}>Number Jungle</Text><Text style={s.body}>Count the animal friends and find the number.</Text><Button label="Start jungle adventure" onPress={beginRound} /></View><Pressable accessibilityRole="switch" accessibilityState={{ checked: progress.musicEnabled }} onPress={toggleMusic} style={s.musicToggle}><Text style={s.musicIcon}>{progress.musicEnabled ? '🎵' : '🔇'}</Text><View><Text style={s.musicTitle}>Jungle music</Text><Text style={s.musicSub}>{progress.musicEnabled ? 'Playing softly · tap to pause' : 'Off · tap to play'}</Text></View></Pressable><View style={s.locked}><Text style={s.lockedTitle}>🔒 New islands are growing</Text><Text style={s.body}>Word Beach · Shape Mountain · Memory Garden</Text></View><Button label="Visit my treehouse" color={colors.coral} onPress={() => setScreen('treehouse')} /><Pressable accessibilityRole="button" accessibilityHint="Press and hold for grown-up settings" delayLongPress={1500} onLongPress={() => setScreen('parent')} style={s.parentLink}><Text style={s.parentText}>Grown-ups: press and hold</Text></Pressable></ScrollView>}
    {screen === 'game' && <ScrollView contentContainerStyle={s.content}><Text style={s.eyebrow}>NUMBER JUNGLE · ADVENTURE {progress.roundsPlayed + 1}</Text><Text style={s.title}>Let’s count!</Text><Text style={s.body}>{question.prompt}</Text><View accessibilityLabel={`${question.answer} animals to count`} style={s.animals}>{question.animals.map((animal, index) => <Text key={index} style={s.animal}>{animal}</Text>)}</View><Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text><View style={s.answers}>{Array.from({ length: question.answer > 5 ? 10 : 5 }, (_, index) => index + 1).map(number => <Pressable key={number} accessibilityRole="button" accessibilityLabel={`Choose ${number}`} onPress={() => chooseAnswer(number)} style={s.answer}><Text style={s.answerText}>{number}</Text></Pressable>)}</View>{message.startsWith('Wonderful') && <View style={s.celebration}><Text style={s.confetti}>✨ 🎉 ✨</Text><Text style={s.celebrationText}>A jungle friend is cheering for you!</Text><Button label="Find another adventure" onPress={beginRound} /></View>}</ScrollView>}
    {screen === 'treehouse' && <View style={s.content}><Text style={s.eyebrow}>MY TREEHOUSE</Text><Text style={s.title}>Your explorer hideout</Text><Text style={s.tree}>🌳</Text><View style={s.collection}><Text style={s.collectionTitle}>Sticker shelf</Text><Text style={s.sticker}>{progress.stickers.includes('jungle-leaf') ? '🍃' : '❔'}</Text><Text style={s.body}>{progress.stickers.includes('jungle-leaf') ? 'Jungle Leaf found!' : 'Play 3 Number Jungle rounds to find your first sticker.'}</Text></View><Text style={s.body}>Every island adds new decorations for your treehouse.</Text></View>}
    {screen === 'parent' && <View style={s.content}><Text style={s.eyebrow}>GROWN-UP AREA</Text><Text style={s.title}>A safe place to play</Text><Text style={s.body}>Adventure Academy stores only stars, completed rounds, stickers, and the music preference on this device. It has no ads, accounts, links, purchases, or tracking.</Text><Text style={s.credit}>Music: “Jungle Jingle Song (60 Second)” by Tom Parkin / MusicCatRF.com, licensed CC BY 3.0.</Text><Button label="Reset on-device progress" color={colors.coral} onPress={() => Alert.alert('Reset progress?', 'This removes the stars, stickers, and music preference saved on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: clearProgress }])} /></View>}
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.sky }, loading: { flex: 1, backgroundColor: colors.sky, justifyContent: 'center', alignItems: 'center', padding: 24 }, content: { flexGrow: 1, padding: 24, alignItems: 'center', gap: 16 }, eyebrow: { color: colors.leafDark, fontWeight: '800', letterSpacing: 1.2, fontSize: 12, marginTop: 12 }, title: { color: colors.navy, fontSize: 32, lineHeight: 40, fontWeight: '800', textAlign: 'center' }, body: { color: colors.navy, fontSize: 17, lineHeight: 25, textAlign: 'center' }, stats: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }, stat: { backgroundColor: colors.cream, borderRadius: 18, color: colors.navy, fontSize: 16, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 8 }, quest: { width: '100%', backgroundColor: '#FFF1BA', borderRadius: 22, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, questTitle: { color: colors.navy, fontSize: 18, fontWeight: '800' }, questText: { color: colors.navy, fontSize: 14, maxWidth: '84%', marginTop: 4 }, questEmoji: { fontSize: 36 }, map: { width: '100%', backgroundColor: '#DDF3D5', borderRadius: 22, padding: 18, alignItems: 'center', gap: 8 }, mapTitle: { color: colors.leafDark, fontSize: 17, fontWeight: '800' }, mapPath: { flexDirection: 'row', alignItems: 'center' }, mapNode: { fontSize: 24 }, mapLine: { color: colors.leafDark, fontSize: 18, letterSpacing: 1 }, mapCaption: { color: colors.navy, fontSize: 11, textAlign: 'center' }, hero: { width: '100%', backgroundColor: colors.cream, borderRadius: 28, padding: 22, alignItems: 'center', gap: 12 }, heroEmoji: { fontSize: 42 }, heroTitle: { color: colors.navy, fontSize: 24, fontWeight: '800' }, musicToggle: { width: '100%', backgroundColor: colors.white, borderRadius: 20, borderWidth: 2, borderColor: '#B9D6C5', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }, musicIcon: { fontSize: 28 }, musicTitle: { color: colors.navy, fontSize: 17, fontWeight: '800' }, musicSub: { color: colors.leafDark, fontSize: 13, marginTop: 2 }, button: { minHeight: 52, minWidth: 220, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: colors.white, fontSize: 17, fontWeight: '800' }, locked: { width: '100%', backgroundColor: colors.mist, borderRadius: 22, padding: 18, gap: 6, alignItems: 'center' }, lockedTitle: { color: colors.navy, fontSize: 17, fontWeight: '800' }, parentLink: { padding: 16 }, parentText: { color: colors.leafDark, textDecorationLine: 'underline', fontSize: 15, fontWeight: '700' }, back: { paddingHorizontal: 20, paddingTop: 14 }, backText: { color: colors.leafDark, fontSize: 16, fontWeight: '800' }, animals: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, backgroundColor: colors.cream, borderRadius: 28, padding: 22, width: '100%' }, animal: { fontSize: 42 }, message: { minHeight: 50, color: colors.navy, fontSize: 17, fontWeight: '700', lineHeight: 24, textAlign: 'center' }, answers: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }, answer: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.sunshine, borderWidth: 3, borderColor: '#E4AF25', alignItems: 'center', justifyContent: 'center' }, answerText: { color: colors.navy, fontSize: 28, fontWeight: '800' }, celebration: { alignItems: 'center', gap: 8 }, confetti: { fontSize: 30 }, celebrationText: { color: colors.leafDark, fontSize: 16, fontWeight: '800' }, tree: { fontSize: 110, marginVertical: 12 }, collection: { width: '100%', backgroundColor: colors.cream, padding: 18, borderRadius: 22, alignItems: 'center', gap: 8 }, collectionTitle: { color: colors.navy, fontWeight: '800', fontSize: 18 }, sticker: { fontSize: 48 }, credit: { color: colors.navy, fontSize: 12, lineHeight: 18, textAlign: 'center', paddingHorizontal: 8 },
});
