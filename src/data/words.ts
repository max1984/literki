import { LETTERS_BY_DIFFICULTY } from './alphabet'

export interface WordEntry {
  word: string
  /** Sylaby, w kolejności — muszą się złączyć z powrotem w `word`. */
  syllables: string[]
  emoji: string
}

// Poziom 3: tylko proste, dwusylabowe słowa typu spółgłoska+samogłoska
// (CV-CV) — bez grup spółgłoskowych, żeby dziecko po poziomie 2 (głoska →
// sylaba) mogło je od razu składać. Lista jest też źródłem sylab do
// poziomu 2 (wyprowadzone z tych słów, nie odwrotnie).
// Kolejność w pliku jest dowolna: WORDS układa się samo według liter, które dziecko już zna.
// Słowa w liczbie mnogiej mają podwójny obrazek (🐱🐱 przy „koty”), żeby dziecko
// nie widziało jednej rzeczy przy wyrazie oznaczającym kilka.
const WORD_LIST: WordEntry[] = [
  { word: 'mama', syllables: ['ma', 'ma'], emoji: '👩' },
  { word: 'tata', syllables: ['ta', 'ta'], emoji: '👨' },
  { word: 'sowa', syllables: ['so', 'wa'], emoji: '🦉' },
  { word: 'koza', syllables: ['ko', 'za'], emoji: '🐐' },
  { word: 'lody', syllables: ['lo', 'dy'], emoji: '🍦' },
  { word: 'buty', syllables: ['bu', 'ty'], emoji: '👞👞' },
  { word: 'ryba', syllables: ['ry', 'ba'], emoji: '🐟' },
  { word: 'kura', syllables: ['ku', 'ra'], emoji: '🐔' },
  { word: 'noga', syllables: ['no', 'ga'], emoji: '🦵' },
  { word: 'mapa', syllables: ['ma', 'pa'], emoji: '🗺️' },
  { word: 'żaba', syllables: ['ża', 'ba'], emoji: '🐸' },
  { word: 'zupa', syllables: ['zu', 'pa'], emoji: '🍲' },
  { word: 'kino', syllables: ['ki', 'no'], emoji: '🎬' },
  { word: 'foka', syllables: ['fo', 'ka'], emoji: '🦭' },
  { word: 'koty', syllables: ['ko', 'ty'], emoji: '🐱🐱' },
  { word: 'lupa', syllables: ['lu', 'pa'], emoji: '🔍' },
  { word: 'lama', syllables: ['la', 'ma'], emoji: '🦙' },
  { word: 'nuta', syllables: ['nu', 'ta'], emoji: '🎵' },
  { word: 'kawa', syllables: ['ka', 'wa'], emoji: '☕' },
  { word: 'woda', syllables: ['wo', 'da'], emoji: '💧' },
  { word: 'lato', syllables: ['la', 'to'], emoji: '☀️' },
  { word: 'mewa', syllables: ['me', 'wa'], emoji: '🐦' },
  { word: 'lisy', syllables: ['li', 'sy'], emoji: '🦊🦊' },
  { word: 'kasa', syllables: ['ka', 'sa'], emoji: '💰' },
  { word: 'fala', syllables: ['fa', 'la'], emoji: '🌊' },
  { word: 'domy', syllables: ['do', 'my'], emoji: '🏘️' },
  { word: 'żuki', syllables: ['żu', 'ki'], emoji: '🪲🪲' },
  { word: 'jajo', syllables: ['ja', 'jo'], emoji: '🥚' },
  { word: 'sery', syllables: ['se', 'ry'], emoji: '🧀🧀' },
  { word: 'lina', syllables: ['li', 'na'], emoji: '🪢' },
  { word: 'łapa', syllables: ['ła', 'pa'], emoji: '🐾' },
  { word: 'kiwi', syllables: ['ki', 'wi'], emoji: '🥝' },
  { word: 'piła', syllables: ['pi', 'ła'], emoji: '🪚' },
  { word: 'koło', syllables: ['ko', 'ło'], emoji: '🛞' },
  { word: 'waga', syllables: ['wa', 'ga'], emoji: '⚖️' },
  { word: 'meta', syllables: ['me', 'ta'], emoji: '🏁' },
  { word: 'rafa', syllables: ['ra', 'fa'], emoji: '🪸' },
  { word: 'jeże', syllables: ['je', 'że'], emoji: '🦔🦔' },
  { word: 'sofa', syllables: ['so', 'fa'], emoji: '🛋️' },
  { word: 'zero', syllables: ['ze', 'ro'], emoji: '0️⃣' },
  { word: 'tory', syllables: ['to', 'ry'], emoji: '🛤️' },
  { word: 'lawa', syllables: ['la', 'wa'], emoji: '🌋' },
  { word: 'raki', syllables: ['ra', 'ki'], emoji: '🦞🦞' },
]

const TAUGHT = LETTERS_BY_DIFFICULTY.map((l) => l.char)
/** Miejsce najpóźniej poznawanej litery wyrazu. */
const lastTaught = (word: string) => Math.max(...[...word].map((l) => TAUGHT.indexOf(l)))

/**
 * Wyrazy CV-CV w kolejności, w jakiej poziom „Litery” uczy ich liter: najpierw te z
 * a, o, m, e, t, i, l, k. Z niej wynika też kolejność sylab i pierwszych wyrazów do czytania.
 */
export const WORDS: WordEntry[] = [...WORD_LIST].sort((a, b) => lastTaught(a.word) - lastTaught(b.word))

// Dłuższe wyrazy poziomu 3: trzy i cztery sylaby CV, dalej bez grup spółgłoskowych.
// Przychodzą po WORDS. Ich sylaby nie trafiają na poziom 2.
export const LONG_WORDS: WordEntry[] = [
  { word: 'gitara', syllables: ['gi', 'ta', 'ra'], emoji: '🎸' },
  { word: 'papuga', syllables: ['pa', 'pu', 'ga'], emoji: '🦜' },
  { word: 'korona', syllables: ['ko', 'ro', 'na'], emoji: '👑' },
  { word: 'cebula', syllables: ['ce', 'bu', 'la'], emoji: '🧅' },
  { word: 'balony', syllables: ['ba', 'lo', 'ny'], emoji: '🎈🎈' },
  { word: 'banany', syllables: ['ba', 'na', 'ny'], emoji: '🍌🍌' },
  { word: 'jagody', syllables: ['ja', 'go', 'dy'], emoji: '🫐' },
  { word: 'sałata', syllables: ['sa', 'ła', 'ta'], emoji: '🥬' },
  { word: 'kamera', syllables: ['ka', 'me', 'ra'], emoji: '🎥' },
  { word: 'moneta', syllables: ['mo', 'ne', 'ta'], emoji: '🪙' },
  { word: 'kometa', syllables: ['ko', 'me', 'ta'], emoji: '☄️' },
  { word: 'rowery', syllables: ['ro', 'we', 'ry'], emoji: '🚲🚲' },
  { word: 'roboty', syllables: ['ro', 'bo', 'ty'], emoji: '🤖🤖' },
  { word: 'motyle', syllables: ['mo', 'ty', 'le'], emoji: '🦋🦋' },
  { word: 'lizaki', syllables: ['li', 'za', 'ki'], emoji: '🍭🍭' },
  { word: 'kokosy', syllables: ['ko', 'ko', 'sy'], emoji: '🥥🥥' },
  { word: 'bizony', syllables: ['bi', 'zo', 'ny'], emoji: '🦬🦬' },
  { word: 'wagony', syllables: ['wa', 'go', 'ny'], emoji: '🚃🚃' },
  { word: 'pomidory', syllables: ['po', 'mi', 'do', 'ry'], emoji: '🍅🍅' },
  { word: 'tulipany', syllables: ['tu', 'li', 'pa', 'ny'], emoji: '🌷🌷' },
]

/** Zbiór unikalnych sylab użytych w WORDS — ćwiczone na poziomie 2, w kolejności
 * wyrazów (ma, ta, so…), więc dziecko zna je, zanim spotka te wyrazy na poziomie 3. */
export const SYLLABLES: string[] = Array.from(new Set(WORDS.flatMap((w) => w.syllables)))

/** Spółgłoski i samogłoski potrzebne do złożenia sylab z SYLLABLES na
 * poziomie 2 ("głoska + głoska = sylaba"). */
export const SYLLABLE_PARTS: { consonant: string; vowel: string; syllable: string }[] = SYLLABLES.map(
  (syllable) => ({
    consonant: syllable[0],
    vowel: syllable[1],
    syllable,
  })
)

// Głoski, które dziecko (i syntezator) łatwo myli ze słuchu: nie mogą być razem
// odpowiedziami w pytaniu o usłyszaną sylabę.
const SIMILAR_SOUNDS = ['bp', 'dt', 'gk', 'wfł', 'zsż', 'mn', 'lłrj', 'iye', 'ou']

/** Spółgłoska, którą „i” zmiękcza: „si” to ś, nie s, więc taka para nie jest złożeniem dwóch liter. */
export function softens(consonant: string, vowel: string): boolean {
  return vowel === 'i' && 'cnsz'.includes(consonant)
}

/** Głoski podobne do `letter`, razem z nią samą. */
export function similarSounds(letter: string): string[] {
  return [letter, ...SIMILAR_SOUNDS.filter((group) => group.includes(letter)).flatMap((group) => [...group])]
}
