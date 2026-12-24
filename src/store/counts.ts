import { ALPHABET } from '../data/alphabet'
import { DIGRAPH_WORDS } from '../data/digraphs'
import { FACT_TOPICS, factsFor, type FactTopic } from '../data/facts'
import { ENGLISH_ALPHABET, ENGLISH_WORDS } from '../data/english'
import { FOREIGN_LANGUAGES, vocabFor } from '../data/languages'
import type { Level } from '../data/levels'
import { MATH_FACTS, type MathOp } from '../data/math'
import { MORSE_ALPHABET } from '../data/morse'
import { READING_WORDS } from '../data/reading'
import { HANGUL, HIRAGANA } from '../data/scripts'
import { SENTENCES } from '../data/sentences'
import { LONG_WORDS, SYLLABLE_PARTS, WORDS } from '../data/words'
import type { ProgressState } from './progress'

export type LevelCounts = Record<Level, { learned: number; total: number }>

const foreignWords = (code: string) =>
  vocabFor(FOREIGN_LANGUAGES.find((l) => l.code === code)!).map((w) => w.word)

const mathKeys = (op: MathOp) => new Set(MATH_FACTS[op].map((f) => f.key))

/** Wszystko, czego można się nauczyć na każdym poziomie. */
const KEYS: Record<Level, Set<string>> = {
  1: new Set(ALPHABET.map((l) => l.char)),
  2: new Set(SYLLABLE_PARTS.map((p) => p.syllable)),
  3: new Set([...WORDS, ...LONG_WORDS].map((w) => w.word)),
  4: new Set(ENGLISH_WORDS.map((w) => w.word)),
  5: new Set(READING_WORDS.map((w) => w.word)),
  6: new Set(ENGLISH_ALPHABET.map((l) => l.letter)),
  7: new Set(DIGRAPH_WORDS.map((w) => w.word)),
  it: new Set(foreignWords('it')),
  ja: new Set(foreignWords('ja')),
  ko: new Set(foreignWords('ko')),
  abc: new Set(ALPHABET.map((l) => l.char)),
  zdania: new Set(SENTENCES.map((s) => s.text)),
  pisanie: new Set(ALPHABET.flatMap((l) => [l.char, l.upper])),
  liczenie: mathKeys('liczenie'),
  dodawanie: mathKeys('dodawanie'),
  odejmowanie: mathKeys('odejmowanie'),
  mnozenie: mathKeys('mnozenie'),
  dzielenie: mathKeys('dzielenie'),
  'ja-abc': new Set(HIRAGANA.map((l) => l.char)),
  'ko-abc': new Set(HANGUL.map((l) => l.char)),
  morse: new Set(MORSE_ALPHABET.map((l) => l.letter)),
  'morse-quiz': new Set(MORSE_ALPHABET.map((l) => l.letter)),
  ...(Object.fromEntries(FACT_TOPICS.map((t) => [t, new Set(factsFor(t).map((f) => f.id))])) as Record<FactTopic, Set<string>>),
}

/**
 * Ile z każdego poziomu dziecko umie. Zapisany postęp może zawierać rzeczy, których
 * już nie ma w apce (wycofany obrazek): zostają w zapisie, ale się nie liczą.
 */
export function levelCounts(s: ProgressState): LevelCounts {
  const saved: Record<Level, string[] | undefined> = {
    1: s.learnedLetters,
    2: s.learnedSyllables,
    3: s.learnedWords,
    4: s.learnedEnglishWords,
    5: s.learnedReadingWords,
    6: s.learnedEnglishLetters,
    7: s.learnedDigraphWords,
    it: s.learnedForeignWords.it,
    ja: s.learnedForeignWords.ja,
    ko: s.learnedForeignWords.ko,
    abc: s.learnedAlphabet,
    zdania: s.learnedSentences,
    pisanie: s.tracedLetters,
    liczenie: s.learnedMath.liczenie,
    dodawanie: s.learnedMath.dodawanie,
    odejmowanie: s.learnedMath.odejmowanie,
    mnozenie: s.learnedMath.mnozenie,
    dzielenie: s.learnedMath.dzielenie,
    'ja-abc': s.learnedForeignLetters.ja,
    'ko-abc': s.learnedForeignLetters.ko,
    morse: s.learnedMorseLetters,
    'morse-quiz': s.learnedMorseQuiz,
    ...(Object.fromEntries(FACT_TOPICS.map((t) => [t, s.learnedFacts])) as Record<FactTopic, string[]>),
  }
  return Object.fromEntries(
    Object.entries(KEYS).map(([level, keys]) => [
      level,
      { learned: (saved[level as Level] ?? []).filter((k) => keys.has(k)).length, total: keys.size },
    ])
  ) as LevelCounts
}

/** Gwiazdki w menu: jedna za pierwsze trafienie i jedna za nauczenie. Nigdy nie maleją. */
export function starCount(s: ProgressState): number {
  const lists = [
    s.learnedLetters, s.learnedSyllables, s.learnedWords, s.learnedEnglishWords, s.learnedReadingWords,
    s.learnedEnglishLetters, s.learnedDigraphWords, s.learnedAlphabet, s.learnedSentences, s.tracedLetters,
    s.learnedMorseLetters, s.learnedMorseQuiz, s.learnedFacts,
    ...Object.values(s.learnedForeignWords),
    ...Object.values(s.learnedForeignLetters),
    ...Object.values(s.learnedMath),
    ...Object.values(s.firstHits),
  ]
  return lists.reduce((sum, list) => sum + list.length, 0)
}

// Droga przez polskie poziomy dla przycisku „Graj”: poziom i ile rzeczy trzeba na nim
// umieć, żeby iść dalej. Poziomy się przeplatają, bo cały alfabet to za długo na start:
// do pierwszych sylab wystarczy sześć liter.
const PATH: [Level, number][] = [
  [1, 6], ['pisanie', 4], [2, 8], [3, 6], [1, 14], ['pisanie', 10], [2, 20], [5, 10], [3, 16],
  [1, 22], ['zdania', 6], [2, 34], [5, 30], ['pisanie', 20], [7, 10], [3, 30], ['zdania', 16],
  [1, 32], [5, 70], [2, 48], [7, 30], ['pisanie', 32], [3, 63], ['zdania', 40], [5, 150], [7, 57],
  ['pisanie', 64], ['zdania', 104], [5, Infinity],
]

/** Czy przez ten poziom prowadzi „Graj”. */
export const onPath = (level: Level) => PATH.some(([l]) => l === level)

/**
 * Poziom, który otwiera „Graj”: pierwszy niezaliczony krok drogi, a jeśli dziecko
 * właśnie w to grało, to dla urozmaicenia inny, na który jest już gotowe. Pisać można
 * zawsze, a reszta wymaga wszystkiego, co na drodze przed nią (bez pisania): sylaby
 * nie przychodzą, zanim dziecko pozna pierwsze litery.
 */
export function nextLevel(counts: LevelCounts, last?: Level): Level {
  const isOpen = ([level, goal]: [Level, number]) => counts[level].learned < goal
  const open = PATH.filter(isOpen).map(([level]) => level)
  if (open[0] !== last) return open[0]
  const ready = (level: Level) =>
    level === 'pisanie' ||
    !PATH.slice(0, PATH.findIndex(([l]) => l === level)).some((step) => step[0] !== 'pisanie' && isOpen(step))
  return open.find((level) => level !== last && ready(level)) ?? open[0]
}
