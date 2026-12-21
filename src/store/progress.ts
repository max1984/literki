import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import type { MascotAccessory } from '../components/Mascot'

interface ProgressState {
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
  markLetter: (char: string) => void
  markSyllable: (syllable: string) => void
  markWord: (word: string) => void
  markEnglishWord: (word: string) => void
  markReadingWord: (word: string) => void
  markEnglishLetter: (letter: string) => void
  markDigraphWord: (word: string) => void
  markForeignWord: (lang: string, word: string) => void
  markForeignLetter: (lang: string, char: string) => void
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

/** Wylicza dodatki sówki odblokowane przez dotychczasowe postępy dziecka. */
export function useEarnedAccessories(): MascotAccessory[] {
  const letters = useProgress((s) => s.learnedLetters.length)
  const syllables = useProgress((s) => s.learnedSyllables.length)
  const words = useProgress((s) => s.learnedWords.length)
  const english = useProgress((s) => s.learnedEnglishWords.length)

  const list: MascotAccessory[] = []
  if (letters >= 10) list.push('glasses')
  if (syllables >= 10) list.push('scarf')
  if (words >= 8) list.push('hat')
  if (english >= 10) list.push('crown')
  return list
}
