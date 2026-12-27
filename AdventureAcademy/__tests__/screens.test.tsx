import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { pictureWords, sentences } from '@/content/words';
import { PROGRESS_KEY } from '@/state/progress';


/** Lets pending writes finish, then reads what is stored on the device. */
async function saved() {
  await act(async () => {});
  return JSON.parse((await AsyncStorage.getItem(PROGRESS_KEY)) ?? 'null');
}
const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

beforeEach(() => AsyncStorage.clear());

function correctAnswer(): number {
  const prompt = screen.getByText(/How many mangoes/).props.children as string;
  const [groups, size] = prompt.match(/\d+/g)!.map(Number);
  return groups * size;
}

test('home opens Number Jungle, and a wrong answer gives a hint before the round is won and saved', async () => {
  await open('/');
  await fireEvent.press(await screen.findByText('Explore the jungle'));
  expect(screen).toHavePathname('/number-jungle');

  const answer = correctAnswer();
  const wrong = screen.getAllByLabelText(/^Answer \d+$/).find(node => node.props.accessibilityLabel !== `Answer ${answer}`)!;
  await fireEvent.press(wrong);
  screen.getByText(/Here’s a hint/);
  await fireEvent.press(screen.getByLabelText(`Answer ${answer}`));

  screen.getByText(/You earned 2 stars/);
  expect(screen.queryByLabelText(`Answer ${answer}`)).toBeNull();
  expect(await saved()).toMatchObject({ stars: 2, roundsPlayed: 1, games: { numberJungle: { rounds: 1 } } });

  await fireEvent.press(screen.getByText('Next puzzle'));
  screen.getByText('Take your time and pick an answer.');
});

test('Memory Garden can be played to the end', async () => {
  await open('/memory-garden');
  await screen.findByText('Pick any card to begin.');
  const total = screen.getAllByLabelText(/^Card/).length;
  const seen = new Map<string, number>();
  const nameOf = (n: number) => (screen.getByLabelText(new RegExp(`^Card ${n},`)).props.accessibilityLabel as string).split(', ')[1];
  const flip = async (n: number) => { await fireEvent.press(screen.getByLabelText(new RegExp(`^Card ${n},`))); };

  // Look at every card two at a time, then pair up whatever is still unmatched.
  const names: string[] = [''];
  for (let n = 1; n <= total; n++) {
    await flip(n);
    names[n] = nameOf(n);
  }
  for (let n = 1; n <= total; n++) {
    const first = seen.get(names[n]);
    if (first === undefined) { seen.set(names[n], n); continue; }
    if (screen.getByLabelText(new RegExp(`^Card ${n},`)).props.accessibilityLabel.includes('matched')) continue;
    await flip(first);
    await flip(n);
  }
  screen.getByText(/You found every pair/);
  expect(await saved()).toMatchObject({ roundsPlayed: 1, games: { memoryGarden: { rounds: 1 } } });
});

test('the parent area needs a long press even when opened directly, and reset needs confirming', async () => {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify({ stars: 9, roundsPlayed: 3, stickers: ['jungle-leaf'], musicEnabled: false }));
  await open('/parent');
  const gate = await screen.findByText('Press and hold');
  await fireEvent.press(gate);
  expect(screen.queryByText('Reset on-device progress')).toBeNull();
  await fireEvent(gate, 'longPress');

  await fireEvent.press(screen.getByText('Reset on-device progress'));
  expect(await saved()).toMatchObject({ stars: 9 });
  await fireEvent.press(screen.getByText('Yes, reset everything'));
  expect(await saved()).toBeNull();
  screen.getByText('Progress has been reset.');
});

test('the treehouse shows stickers from an older save', async () => {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify({ stars: 9, roundsPlayed: 3, stickers: ['jungle-leaf'], musicEnabled: false }));
  await open('/treehouse');
  await screen.findByText('Jungle Leaf found!');
  screen.getByText('Finish 3 Memory Garden rounds');
});

test('Word Beach unscrambles a word from its picture', async () => {
  await open('/word-beach');
  const picture = await screen.findByLabelText('Picture clue');
  const { word } = pictureWords.find(item => item.emoji === picture.props.children)!;
  for (const letter of word.toUpperCase()) await fireEvent.press(screen.getAllByLabelText(`Letter ${letter}`)[0]);
  screen.getByText(/You earned 3 stars/);
  expect(await saved()).toMatchObject({ stars: 3, games: { wordBeach: { rounds: 1, recent: ['strong'] } } });
  await fireEvent.press(screen.getByText('Next word'));
  screen.getByText('Tap the letters in order.');
});

test('Word Beach level 3 gives the meaning as a hint after a wrong word', async () => {
  const games = { wordBeach: { rounds: 4, level: 3, recent: [] } };
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify({ stars: 0, roundsPlayed: 4, stickers: [], musicEnabled: false, games }));
  await open('/word-beach');
  await screen.findByText('Finish the sentence');
  const shown = screen.getByText(/_____/).props.children as string;
  const { answer, wrong, meaning } = sentences.find(item => item.sentence.replace('___', '_____') === shown)!;
  await fireEvent.press(screen.getByLabelText(`Answer ${wrong[0]}`));
  screen.getByText(new RegExp(`hint: the word means “${meaning}”`));
  await fireEvent.press(screen.getByLabelText(`Answer ${answer}`));
  screen.getByText(/You earned 2 stars/);
});
