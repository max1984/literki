import { describe, expect, it } from 'vitest'
import { ALPHABET } from './alphabet'
import {
  LOOKALIKES, READING_WINDOW, READING_WORDS, areLookalikes, isHardToRead, pickReadingDistractors,
} from './reading'
import { pickNextEntry } from './quiz'
import { WORDS } from './words'

const words = READING_WORDS.map((w) => w.word)

describe('READING_WORDS', () => {
  it('ma od 200 do 500 wyrazów i zawiera wszystkie z poziomu 3 (zapisany postęp dalej się liczy)', () => {
    expect(words.length).toBeGreaterThanOrEqual(200)
    expect(words.length).toBeLessThanOrEqual(500)
    expect(words.slice(0, WORDS.length)).toEqual(WORDS.map((w) => w.word))
  })

  it('nie powtarza wyrazów i używa tylko małych polskich liter', () => {
    expect(new Set(words).size).toBe(words.length)
    const letters = new Set(ALPHABET.map((l) => l.char))
    for (const word of words) for (const ch of word) expect(letters.has(ch), `${ch} w ${word}`).toBe(true)
  })

  it('każdy obrazek jest kolorowym emoji, a nie czarno-białym znakiem', () => {
    for (const { word, emoji } of READING_WORDS) {
      for (const { segment } of new Intl.Segmenter().segment(emoji)) {
        expect(/^\p{Emoji_Presentation}/u.test(segment) || segment.includes('\uFE0F'), `${word} ${segment}`).toBe(true)
      }
    }
  })

  it('łatwa pisownia jest przed trudną, a krótsze wyrazy przed dłuższymi', () => {
    const extra = words.slice(WORDS.length)
    const firstHard = extra.findIndex(isHardToRead)
    expect(extra.slice(firstHard).every(isHardToRead)).toBe(true)
    for (const part of [extra.slice(0, firstHard), extra.slice(firstHard)]) {
      const lengths = part.map((w) => w.length)
      expect(lengths).toEqual([...lengths].sort((a, b) => a - b))
    }
  })

  it('LOOKALIKES wymienia tylko istniejące wyrazy', () => {
    expect(LOOKALIKES.flat().filter((w) => !words.includes(w))).toEqual([])
  })
})

describe('pickReadingDistractors', () => {
  it('daje 3 obrazki, z których żaden nie pasuje do wyrazu ani do pozostałych', () => {
    for (const entry of READING_WORDS) {
      for (let i = 0; i < 20; i++) {
        const picked = pickReadingDistractors(entry, 3)
        expect(picked, entry.word).toHaveLength(3)
        const all = [entry, ...picked]
        for (const a of all) for (const b of all) if (a !== b) expect(areLookalikes(a, b), `${a.word}/${b.word}`).toBe(false)
        expect(picked.some((p) => p.word[0] === entry.word[0]), entry.word).toBe(true)
      }
    }
  })

  it('nie wystarczą dwie pierwsze litery, gdy na liście jest inny wyraz z takim samym początkiem', () => {
    const koza = READING_WORDS.find((w) => w.word === 'koza')!
    for (let i = 0; i < 100; i++) {
      expect(pickReadingDistractors(koza, 3).some((p) => p.word.startsWith('ko'))).toBe(true)
    }
  })

  it('kot i koty to ten sam obrazek, sowa to też ptak, zamek to nie tylko budowla', () => {
    const w = (word: string) => READING_WORDS.find((x) => x.word === word)!
    expect(areLookalikes(w('kot'), w('koty'))).toBe(true)
    expect(areLookalikes(w('ptak'), w('sowa'))).toBe(true)
    expect(areLookalikes(w('zamek'), w('kłódka'))).toBe(true)
    expect(areLookalikes(w('kot'), w('dom'))).toBe(false)
  })
})

// Tak samo wybiera poziom „Czytam sam!”.
const pickNextReadingWord = (learned: string[], current?: string) =>
  pickNextEntry(READING_WORDS, learned, (w) => w.word, current, Math.random, READING_WINDOW)

describe('kolejne wyrazy do czytania', () => {
  it('na początku daje tylko najłatwiejsze wyrazy', () => {
    const first = words.slice(0, READING_WINDOW)
    for (let i = 0; i < 200; i++) expect(first).toContain(pickNextReadingWord([]).word)
  })

  it('po opanowaniu prostych przechodzi do kolejnych, nie skacząc na koniec listy', () => {
    const learned = WORDS.map((w) => w.word)
    const inPlay = words.slice(0, WORDS.length + READING_WINDOW)
    const seen = new Set<string>()
    for (let i = 0; i < 400; i++) seen.add(pickNextReadingWord(learned, 'mama').word)
    expect([...seen].every((w) => inPlay.includes(w))).toBe(true)
    expect([...seen].some((w) => !learned.includes(w))).toBe(true)
    expect(seen.has('mama')).toBe(false)
  })

  it('działa dalej, gdy wszystkie wyrazy są już przeczytane', () => {
    expect(words).toContain(pickNextReadingWord(words, 'mama').word)
  })
})
