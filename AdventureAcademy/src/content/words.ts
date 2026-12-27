/**
 * Words to unscramble must not have a common anagram (such as "ocean" and "canoe"),
 * because only the listed word is accepted.
 */
export const pictureWords: readonly { word: string; emoji: string }[] = [
  { word: 'fish', emoji: '🐟' },
  { word: 'boat', emoji: '⛵' },
  { word: 'wave', emoji: '🌊' },
  { word: 'duck', emoji: '🦆' },
  { word: 'shell', emoji: '🐚' },
  { word: 'squid', emoji: '🦑' },
  { word: 'whale', emoji: '🐳' },
  { word: 'shark', emoji: '🦈' },
  { word: 'turtle', emoji: '🐢' },
  { word: 'anchor', emoji: '⚓' },
  { word: 'shrimp', emoji: '🦐' },
  { word: 'camera', emoji: '📷' },
];

export const clueWords: readonly { word: string; clue: string }[] = [
  { word: 'dolphin', clue: 'A clever sea animal that leaps out of the water' },
  { word: 'lantern', clue: 'A light you can carry in the dark' },
  { word: 'compass', clue: 'A tool that shows you which way is north' },
  { word: 'volcano', clue: 'A mountain that can erupt' },
  { word: 'captain', clue: 'The person in charge of a ship' },
  { word: 'diamond', clue: 'A very hard, sparkling jewel' },
  { word: 'octopus', clue: 'A sea animal with eight arms' },
  { word: 'weather', clue: 'Sunshine, rain, wind, or snow' },
  { word: 'journey', clue: 'A trip from one place to another' },
  { word: 'library', clue: 'A place where you can borrow books' },
  { word: 'penguin', clue: 'A bird that swims but cannot fly' },
  { word: 'blanket', clue: 'Something that keeps you warm in bed' },
];

/** `___` marks the gap. Only `answer` may make sense there. */
export const sentences: readonly { sentence: string; answer: string; wrong: readonly [string, string, string]; meaning: string }[] = [
  { sentence: 'The captain used a map to ___ the ship safely around the rocks.', answer: 'navigate', wrong: ['evaporate', 'celebrate', 'imitate'], meaning: 'to find the way' },
  { sentence: 'When the sun heated the puddle, the water began to ___.', answer: 'evaporate', wrong: ['navigate', 'hesitate', 'decorate'], meaning: 'to turn from liquid into gas' },
  { sentence: 'The old bridge looked ___, so we crossed it one at a time.', answer: 'fragile', wrong: ['delicious', 'punctual', 'talkative'], meaning: 'easily broken' },
  { sentence: 'Our footprints ___ when the waves washed over them.', answer: 'vanished', wrong: ['whispered', 'borrowed', 'applauded'], meaning: 'disappeared' },
  { sentence: 'Dolphins are ___, so they must come up to breathe air.', answer: 'mammals', wrong: ['insects', 'minerals', 'vegetables'], meaning: 'animals that breathe air and feed milk to their babies' },
  { sentence: 'The lost explorers were ___ when they finally saw the village lights.', answer: 'relieved', wrong: ['ancient', 'transparent', 'identical'], meaning: 'happy that a worry is over' },
  { sentence: 'The water was so ___ that we could see the fish far below.', answer: 'transparent', wrong: ['stubborn', 'generous', 'musical'], meaning: 'clear enough to see through' },
  { sentence: 'We wrote a ___ before the trip so that we would not forget anything.', answer: 'checklist', wrong: ['sandcastle', 'earthquake', 'rainbow'], meaning: 'a list of things to do or bring' },
  { sentence: 'The two shells were ___; nobody could tell them apart.', answer: 'identical', wrong: ['different', 'distant', 'hungry'], meaning: 'exactly the same' },
  { sentence: 'She was ___ to jump at first, but then she took a deep breath and leapt.', answer: 'reluctant', wrong: ['eager', 'delighted', 'thrilled'], meaning: 'not sure that you want to do something' },
  { sentence: 'Plants need sunlight, water, and air to ___.', answer: 'survive', wrong: ['whistle', 'argue', 'apologise'], meaning: 'to stay alive' },
  { sentence: 'The lighthouse ___ sailors that rocks are near.', answer: 'warns', wrong: ['forgets', 'paints', 'swallows'], meaning: 'tells someone about danger' },
];
