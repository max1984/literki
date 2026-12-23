import { describe, it, expect } from 'vitest'
import { LONG_WORDS, WORDS, SYLLABLES, SYLLABLE_PARTS, similarSounds } from './words'
import { ALPHABET, LETTERS_BY_DIFFICULTY } from './alphabet'

describe('WORDS', () => {
  it('sylaby każdego słowa łączą się z powrotem w to słowo', () => {
    for (const { word, syllables } of WORDS) {
      expect(syllables.join(''), word).toBe(word)
    }
  })

  it('każde słowo ma dokładnie 2 sylaby typu CV (spółgłoska+samogłoska)', () => {
    const vowels = new Set(['a', 'e', 'i', 'o', 'u', 'y'])
    for (const { word, syllables } of WORDS) {
      expect(syllables.length, word).toBe(2)
      for (const syl of syllables) {
        expect(syl.length, `${syl} w ${word}`).toBe(2)
        expect(vowels.has(syl[1]), `${syl} w ${word} — druga litera powinna być samogłoską`).toBe(true)
      }
    }
  })

  it('każdy znak użyty w słowach jest literą polskiego alfabetu', () => {
    const alphabetChars = new Set(ALPHABET.map((l) => l.char))
    for (const { word } of WORDS) {
      for (const char of word) {
        expect(alphabetChars.has(char), `"${char}" z "${word}"`).toBe(true)
      }
    }
  })

  it('sylaba nie zmiękcza spółgłoski przez "i" (zi = ź, si = ś, ci = ć, ni = ń — poziom 2 składa głoski dosłownie)', () => {
    for (const { word, syllables } of WORDS) {
      for (const syl of syllables) {
        expect(['zi', 'si', 'ci', 'ni', 'dzi'].includes(syl), `${syl} w ${word}`).toBe(false)
      }
    }
  })

  it('jest co najmniej 30 słów do ćwiczenia', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(30)
  })

  it('nie ma duplikatów słów', () => {
    const words = WORDS.map((w) => w.word)
    expect(new Set(words).size).toBe(words.length)
  })

  it('nie ma duplikatów emoji (każdy obrazek jednoznacznie wskazuje jedno słowo)', () => {
    const emoji = WORDS.map((w) => w.emoji)
    expect(new Set(emoji).size).toBe(emoji.length)
  })
})

describe('SYLLABLES / SYLLABLE_PARTS', () => {
  it('SYLLABLES to zbiór unikalnych sylab rzeczywiście użytych w WORDS', () => {
    const fromWords = new Set(WORDS.flatMap((w) => w.syllables))
    expect(new Set(SYLLABLES)).toEqual(fromWords)
  })

  it('pierwsze sylaby są z liter, które dziecko poznaje najpierw', () => {
    const first = new Set(LETTERS_BY_DIFFICULTY.slice(0, 8).map((l) => l.char))
    const later = new Set([...SYLLABLES.slice(0, 10).join('')].filter((l) => !first.has(l)))
    expect(later.size).toBeLessThanOrEqual(2)
  })

  it('każda SYLLABLE_PARTS się składa (consonant+vowel) z powrotem w syllable', () => {
    for (const { consonant, vowel, syllable } of SYLLABLE_PARTS) {
      expect(consonant + vowel).toBe(syllable)
    }
  })
})

describe('obrazki do liczby mnogiej', () => {
  it('słowa w liczbie mnogiej mają więcej niż jeden obrazek', () => {
    const plurals = ['koty', 'lisy', 'żuki', 'sery', 'jeże', 'raki', 'buty']
    for (const w of plurals) {
      const entry = WORDS.find((x) => x.word === w)!
      expect([...new Intl.Segmenter().segment(entry.emoji)].length, w).toBeGreaterThan(1)
    }
  })

  it('nie ma słowa „wazy” (mało znane dzieciom)', () => {
    expect(WORDS.some((w) => w.word === 'wazy')).toBe(false)
  })
})

describe('LONG_WORDS', () => {
  it('mają 3–4 sylaby spółgłoska+samogłoska, które składają się w wyraz', () => {
    for (const { word, syllables } of LONG_WORDS) {
      expect(syllables.join(''), word).toBe(word)
      expect([3, 4], word).toContain(syllables.length)
      for (const s of syllables) expect(s, word).toMatch(/^[bcdfgjklłmnprstwzż][aeiouy]$/)
      for (const s of syllables) expect(['zi', 'si', 'ci', 'ni'], word).not.toContain(s)
    }
  })

  it('nie powtarzają wyrazów ani obrazków z krótkich', () => {
    const all = [...WORDS, ...LONG_WORDS]
    expect(new Set(all.map((w) => w.word)).size).toBe(all.length)
    expect(new Set(all.map((w) => w.emoji)).size).toBe(all.length)
  })
})

describe('similarSounds', () => {
  it('dla każdej litery zostawia co najmniej dwie, których nie da się z nią pomylić', () => {
    for (const slot of ['consonant', 'vowel'] as const) {
      const letters = [...new Set(SYLLABLE_PARTS.map((p) => p[slot]))]
      for (const l of letters) {
        expect(similarSounds(l)).toContain(l)
        expect(letters.filter((x) => !similarSounds(l).includes(x)).length, l).toBeGreaterThanOrEqual(2)
      }
    }
  })
})
