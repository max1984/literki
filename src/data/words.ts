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
// Słowa w liczbie mnogiej mają podwójny obrazek (🐱🐱 przy „koty”), żeby dziecko
// nie widziało jednej rzeczy przy wyrazie oznaczającym kilka.
export const WORDS: WordEntry[] = [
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

/** Zbiór unikalnych sylab użytych w WORDS — ćwiczone na poziomie 2. */
export const SYLLABLES: string[] = Array.from(new Set(WORDS.flatMap((w) => w.syllables))).sort()

/** Spółgłoski i samogłoski potrzebne do złożenia sylab z SYLLABLES na
 * poziomie 2 ("głoska + głoska = sylaba"). */
export const SYLLABLE_PARTS: { consonant: string; vowel: string; syllable: string }[] = SYLLABLES.map(
  (syllable) => ({
    consonant: syllable[0],
    vowel: syllable[1],
    syllable,
  })
)

/**
 * Błędne obrazki dla poziomu 5 („przeczytaj wyraz, wybierz obrazek”). Pomija
 * wyrazy zaczynające się tą samą sylabą co poprawny (np. „koza” i „koty”),
 * żeby trafienie wymagało przeczytania całego wyrazu, a nie tylko początku —
 * chyba że takich wyrazów zabraknie.
 */
export function pickReadingDistractors(
  correctWord: string,
  count: number,
  rng: () => number = Math.random
): WordEntry[] {
  const correct = WORDS.find((w) => w.word === correctWord)
  const others = WORDS.filter((w) => w.word !== correctWord)
  const firstSyllable = correct?.syllables[0]
  const preferred = others.filter((w) => w.syllables[0] !== firstSyllable)
  const pool = preferred.length >= count ? preferred : others
  const available = [...pool]
  const picked: WordEntry[] = []
  while (picked.length < count && available.length > 0) {
    const idx = Math.floor(rng() * available.length)
    picked.push(available.splice(idx, 1)[0])
  }
  return picked
}
