import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import type { MascotAccessory } from '../components/Mascot'

export interface ProgressState {
  learnedLetters: string[]
  learnedSyllables: string[]
  learnedWords: string[]
  learnedEnglishWords: string[]
  /** Poziom 5 „Czytam sam!”: wyrazy przeczytane samodzielnie (dopasowany obrazek). */
  learnedReadingWords: string[]
  /** Poziom 6 „ABC po angielsku”: obejrzane litery alfabetu angielskiego. */
  learnedEnglishLetters: string[]
  /** Poziom 7 „Dwuznaki”: wyrazy, w których dziecko trafiło brakujący dwuznak. */
  learnedDigraphWords: string[]
  /** Słówka w kolejnych językach, osobno dla każdego (klucz: 'it', 'ja', 'ko'). */
  learnedForeignWords: Record<string, string[]>
  /** Obejrzane znaki alfabetów obcych (klucz: 'ja' hiragana, 'ko' hangul). */
  learnedForeignLetters: Record<string, string[]>
  /** „Alfabet”: obejrzane polskie litery. */
  learnedAlphabet: string[]
  /** „Alfabet Morse'a”: obejrzane litery (kod + ton), tylko oglądane, jak pozostałe alfabety „po kolei”. */
  learnedMorseLetters: string[]
  /** „Alfabet Morse'a · Quiz”: litery opanowane w quizie (usłysz kod, wybierz literę). */
  learnedMorseQuiz: string[]
  /** „Zdania”: zdania przeczytane za pierwszym razem. */
  learnedSentences: string[]
  /** Matematyka: działania z każdego poziomu osobno (klucz: „dodawanie”…, wartości: „2+3”). */
  learnedMath: Record<string, string[]>
  /** „Pisanie”: litery napisane palcem, małe i wielkie osobno. */
  tracedLetters: string[]
  /** „Ciekawostki”: ciekawostki wysłuchane do końca, tylko oglądane, jak alfabety „po kolei”. */
  learnedFacts: string[]
  /**
   * Pierwsze trafienia w quizach, osobno dla każdego poziomu. Nauczone jest dopiero to,
   * co dziecko trafi jeszcze raz w innej rundzie: jeden traf z czterech bywa przypadkiem.
   */
  firstHits: Record<string, string[]>
  markLetter: (char: string) => void
  markSyllable: (syllable: string) => void
  markWord: (word: string) => void
  markEnglishWord: (word: string) => void
  markReadingWord: (word: string) => void
  markEnglishLetter: (letter: string) => void
  markDigraphWord: (word: string) => void
  markForeignWord: (lang: string, word: string) => void
  markForeignLetter: (lang: string, char: string) => void
  markAlphabet: (char: string) => void
  markMorseLetter: (letter: string) => void
  markMorseQuiz: (letter: string) => void
  markSentence: (text: string) => void
  markMath: (op: string, key: string) => void
  markTraced: (letter: string) => void
  markFact: (id: string) => void
  markFirstHit: (quiz: string, key: string) => void
}

function addUnique(list: string[], value: string): string[] {
  return list.includes(value) ? list : [...list, value]
}

// Prywatne okno przeglądania / zablokowane cookies potrafią wywalić
// localStorage.setItem — wtedy trzymamy postęp tylko w pamięci na czas
// sesji, zamiast wywalać całą apkę białym ekranem.
function safeStorage(): StateStorage {
  try {
    const probeKey = '__literki_probe__'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return window.localStorage
  } catch {
    const memory = new Map<string, string>()
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
      removeItem: (key) => memory.delete(key),
    }
  }
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      learnedLetters: [],
      learnedSyllables: [],
      learnedWords: [],
      learnedEnglishWords: [],
      learnedReadingWords: [],
      learnedEnglishLetters: [],
      learnedDigraphWords: [],
      learnedForeignWords: {},
      learnedForeignLetters: {},
      learnedAlphabet: [],
      learnedMorseLetters: [],
      learnedMorseQuiz: [],
      learnedSentences: [],
      learnedMath: {},
      tracedLetters: [],
      learnedFacts: [],
      firstHits: {},
      markLetter: (char) => set((s) => ({ learnedLetters: addUnique(s.learnedLetters, char) })),
      markSyllable: (syllable) => set((s) => ({ learnedSyllables: addUnique(s.learnedSyllables, syllable) })),
      markWord: (word) => set((s) => ({ learnedWords: addUnique(s.learnedWords, word) })),
      markEnglishWord: (word) => set((s) => ({ learnedEnglishWords: addUnique(s.learnedEnglishWords, word) })),
      markReadingWord: (word) => set((s) => ({ learnedReadingWords: addUnique(s.learnedReadingWords, word) })),
      markEnglishLetter: (letter) =>
        set((s) => ({ learnedEnglishLetters: addUnique(s.learnedEnglishLetters, letter) })),
      markDigraphWord: (word) => set((s) => ({ learnedDigraphWords: addUnique(s.learnedDigraphWords, word) })),
      markForeignWord: (lang, word) =>
        set((s) => ({
          learnedForeignWords: { ...s.learnedForeignWords, [lang]: addUnique(s.learnedForeignWords[lang] ?? [], word) },
        })),
      markAlphabet: (char) => set((s) => ({ learnedAlphabet: addUnique(s.learnedAlphabet, char) })),
      markMorseLetter: (letter) => set((s) => ({ learnedMorseLetters: addUnique(s.learnedMorseLetters, letter) })),
      markMorseQuiz: (letter) => set((s) => ({ learnedMorseQuiz: addUnique(s.learnedMorseQuiz, letter) })),
      markSentence: (text) => set((s) => ({ learnedSentences: addUnique(s.learnedSentences, text) })),
      markMath: (op, key) =>
        set((s) => ({ learnedMath: { ...s.learnedMath, [op]: addUnique(s.learnedMath[op] ?? [], key) } })),
      markTraced: (letter) => set((s) => ({ tracedLetters: addUnique(s.tracedLetters, letter) })),
      markFact: (id) => set((s) => ({ learnedFacts: addUnique(s.learnedFacts, id) })),
      markFirstHit: (quiz, key) =>
        set((s) => ({ firstHits: { ...s.firstHits, [quiz]: addUnique(s.firstHits[quiz] ?? [], key) } })),
      markForeignLetter: (lang, char) =>
        set((s) => ({
          learnedForeignLetters: { ...s.learnedForeignLetters, [lang]: addUnique(s.learnedForeignLetters[lang] ?? [], char) },
        })),
    }),
    {
      name: 'literki-progress',
      storage: createJSONStorage(safeStorage),
    }
  )
)

type AccessoryProgress = Pick<
  ProgressState,
  | 'learnedLetters'
  | 'learnedSyllables'
  | 'learnedWords'
  | 'learnedEnglishWords'
  | 'learnedReadingWords'
  | 'learnedDigraphWords'
  | 'learnedForeignWords'
  | 'learnedSentences'
  | 'learnedMath'
  | 'tracedLetters'
  | 'learnedMorseQuiz'
>

/** Nagrody za wszystko razem, gdy skończą się te z pojedynczych poziomów. */
const MILESTONES: [number, MascotAccessory][] = [
  [100, 'cape'], [150, 'balloon'], [200, 'boots'], [300, 'medal'], [450, 'teddy'], [650, 'rainbow'],
]

/** Ile rzeczy dziecko umie. Bez alfabetów „po kolei”: tam litery się tylko ogląda. */
function learnedCount(s: AccessoryProgress): number {
  return [
    s.learnedLetters, s.learnedSyllables, s.learnedWords, s.learnedEnglishWords, s.learnedReadingWords,
    s.learnedDigraphWords, s.learnedSentences, s.tracedLetters, s.learnedMorseQuiz, ...Object.values(s.learnedForeignWords),
    ...Object.values(s.learnedMath),
  ].reduce((sum, list) => sum + list.length, 0)
}

/** Dodatki sówki odblokowane przez dotychczasowe postępy dziecka. */
export function earnedAccessories(s: AccessoryProgress): MascotAccessory[] {
  const list: MascotAccessory[] = []
  if (s.learnedLetters.length >= 10) list.push('glasses')
  if (s.learnedSyllables.length >= 10) list.push('scarf')
  if (s.learnedWords.length >= 8) list.push('hat')
  if (s.learnedEnglishWords.length >= 10) list.push('crown')
  if (s.tracedLetters.length >= 10) list.push('pencil')
  if (s.learnedReadingWords.length + s.learnedSentences.length >= 25) list.push('book')
  const learned = learnedCount(s)
  for (const [goal, accessory] of MILESTONES) if (learned >= goal) list.push(accessory)
  return list
}

export function useEarnedAccessories(): MascotAccessory[] {
  return useProgress(useShallow(earnedAccessories))
}
