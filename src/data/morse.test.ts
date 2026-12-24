import { describe, expect, it } from 'vitest'
import { MORSE_ALPHABET, morsePhrase, morseTtsName, spokenCode } from './morse'

// Tabela ITU-R M.1677-1 (międzynarodowy alfabet Morse'a), przepisana niezależnie od `morse.ts`,
// żeby ten test naprawdę porównywał z zewnętrznym źródłem, a nie z samym sobą.
const ITU: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..',
  j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.',
  s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
}

describe('MORSE_ALPHABET', () => {
  it('ma wszystkie 26 liter łacińskich, każdą raz', () => {
    const letters = MORSE_ALPHABET.map((e) => e.letter)
    expect(new Set(letters).size).toBe(26)
    expect(letters.toSorted()).toEqual(Object.keys(ITU).toSorted())
  })

  it('kod każdej litery zgadza się z tabelą ITU-R M.1677-1', () => {
    for (const entry of MORSE_ALPHABET) expect(entry.code, entry.letter).toBe(ITU[entry.letter])
  })

  it('kody są różne — żadne dwie litery nie brzmią tak samo', () => {
    const codes = MORSE_ALPHABET.map((e) => e.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('słowo-klucz podzielone na sylaby daje ten sam kod: sylaba z „o”/„ó” to kreska, bez — kropka', () => {
    for (const entry of MORSE_ALPHABET.filter((e) => e.mnemonic)) {
      // Nazwy własne (Ełk, Sahara…) mają wielką literę w pierwszej sylabie, stąd /i.
      const fromWord = entry.mnemonic!.map((syl) => (/[oó]/i.test(syl) ? '-' : '.')).join('')
      expect(fromWord, `${entry.letter}: ${entry.mnemonic!.join('-')}`).toBe(entry.code)
    }
  })

  it('q, v, x i y (nigdy nie zaczyna polskiego słowa) nie mają słowa-klucza, tylko nazwę dla TTS', () => {
    for (const letter of ['q', 'v', 'x', 'y']) {
      const entry = MORSE_ALPHABET.find((e) => e.letter === letter)!
      expect(entry.mnemonic).toBeUndefined()
      expect(entry.ttsName).toBeTruthy()
    }
  })

  it('litery z ustaloną nazwą alfabetyczną (w, z) mają ttsName, tak jak w ALPHABET', () => {
    expect(MORSE_ALPHABET.find((e) => e.letter === 'w')!.ttsName).toBe('wu')
    expect(MORSE_ALPHABET.find((e) => e.letter === 'z')!.ttsName).toBe('zet')
  })
})

describe('morseTtsName / morsePhrase / spokenCode', () => {
  it('bez ttsName mówi samą literę', () => {
    expect(morseTtsName(MORSE_ALPHABET.find((e) => e.letter === 'a')!)).toBe('a')
  })

  it('z mnemotechniką mówi złączone sylaby', () => {
    expect(morsePhrase(MORSE_ALPHABET.find((e) => e.letter === 'b')!)).toBe('b, jak botanika')
  })

  it('bez mnemotechniki mówi kod słowami', () => {
    expect(morsePhrase(MORSE_ALPHABET.find((e) => e.letter === 'q')!)).toBe('ku, jak długo, długo, krótko, długo')
  })

  it('spokenCode zamienia kropki i kreski na słowa', () => {
    expect(spokenCode('.-')).toBe('krótko, długo')
  })
})
