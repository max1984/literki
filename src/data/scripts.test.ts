import { describe, it, expect } from 'vitest'
import { HANGUL, HIRAGANA } from './scripts'

describe('HIRAGANA', () => {
  it('ma 46 znaków tablicy gojūon, bez powtórzeń znaków, słów ani obrazków', () => {
    expect(HIRAGANA).toHaveLength(46)
    for (const key of ['char', 'word', 'emoji'] as const) {
      expect(new Set(HIRAGANA.map((l) => l[key])).size, key).toBe(46)
    }
  })

  it('każde słowo zawiera swój znak i jest zapisane samą hiraganą', () => {
    for (const l of HIRAGANA) {
      expect(l.word.includes(l.char), l.char).toBe(true)
      expect(/^[ぁ-ゖー ]+$/.test(l.word), l.word).toBe(true)
    }
  })

  it('lektor czyta „あ、ありの あ”', () => {
    expect(HIRAGANA[0].phrase).toBe('あ、ありの あ')
    expect(HIRAGANA.find((l) => l.char === 'を')!.phrase).toBe('を、ほんを よむ')
  })
})

describe('HANGUL', () => {
  it('ma 14 spółgłosek i 10 samogłosek, bez powtórzeń', () => {
    expect(HANGUL).toHaveLength(24)
    for (const key of ['char', 'word', 'emoji'] as const) {
      expect(new Set(HANGUL.map((l) => l[key])).size, key).toBe(24)
    }
  })

  it('każde słowo ma tę literę w pierwszej sylabie', () => {
    // Rozkład sylaby hangula: (kod - 0xAC00) = (początkowa * 21 + samogłoska) * 28 + końcowa.
    const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
    const VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
    for (const l of HANGUL) {
      const code = l.word.codePointAt(0)! - 0xac00
      const initial = INITIALS[Math.floor(code / 28 / 21)]
      const vowel = VOWELS[Math.floor(code / 28) % 21]
      expect(l.char === initial || l.char === vowel, `${l.char} w ${l.word}`).toBe(true)
    }
  })

  it('lektor mówi nazwę litery i słowo', () => {
    expect(HANGUL[0].phrase).toBe('기역, 기린')
  })
})
