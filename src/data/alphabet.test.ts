import { describe, it, expect } from 'vitest'
import { ALPHABET, homophoneGroupOf, HOMOPHONE_GROUPS, letterPhrase, pickExample, LETTERS_BY_DIFFICULTY } from './alphabet'

const allExamples = ALPHABET.flatMap((l) => l.examples.map((e) => ({ ...e, char: l.char })))

describe('ALPHABET', () => {
  it('ma dokładnie 32 litery, bez duplikatów', () => {
    const chars = ALPHABET.map((l) => l.char)
    expect(chars.length).toBe(32)
    expect(new Set(chars).size).toBe(32)
  })

  it('każda litera ma co najmniej 4 przykłady (ź trzy: więcej wyrazów z jasnym obrazkiem nie ma)', () => {
    for (const l of ALPHABET) expect(l.examples.length, l.char).toBeGreaterThanOrEqual(l.char === 'ź' ? 3 : 4)
  })

  it('ą i ę stoją tylko tam, gdzie słychać je naprawdę (ząb brzmi jak „zomp”, ręka jak „renka”)', () => {
    for (const { char, word, highlightIndex } of allExamples.filter((e) => 'ąę'.includes(e.char))) {
      expect('wfszśźż'.includes(word[highlightIndex + 1]), `${char} w ${word}`).toBe(true)
    }
  })

  it('highlightIndex zawsze wskazuje właściwą literę w słowie', () => {
    for (const { char, word, highlightIndex } of allExamples) {
      expect(word[highlightIndex], `${char} w "${word}"`).toBe(char)
    }
  })

  it('ą, ę, ń, y nigdy nie zaczynają przykładu (nie zaczynają polskich słów)', () => {
    for (const e of allExamples.filter((e) => ['ą', 'ę', 'ń', 'y'].includes(e.char))) {
      expect(e.highlightIndex, `${e.char} w "${e.word}"`).toBeGreaterThan(0)
    }
  })

  it('litera w przykładzie brzmi jak ona sama: bez dwuznaków (cz, ch, sz, rz, dz, dż, dź)', () => {
    const digraphs: Record<string, string[]> = { c: ['z', 'h'], s: ['z'], r: ['z'], d: ['z', 'ż', 'ź'] }
    for (const { char, word, highlightIndex } of allExamples) {
      const next = word[highlightIndex + 1] ?? ''
      expect(digraphs[char]?.includes(next) ?? false, `"${char}" w "${word}" tworzy dwuznak`).toBe(false)
      // "z" po "c", "s", "r", "d" też jest częścią dwuznaku
      const prev = word[highlightIndex - 1] ?? ''
      if (char === 'z' || char === 'h') {
        expect(['c', 's', 'r', 'd'].includes(prev), `"${char}" w "${word}" jest częścią dwuznaku`).toBe(false)
      }
    }
  })

  it('litera w przykładzie nie jest zmiękczona przez "i" (ni = ń, si = ś, ci = ć, zi = ź, dzi = dź)', () => {
    for (const { char, word, highlightIndex } of allExamples) {
      const next = word[highlightIndex + 1] ?? ''
      expect(['n', 's', 'c', 'z'].includes(char) && next === 'i', `"${char}" w "${word}" brzmi jak miękka głoska`).toBe(false)
    }
  })

  it('litery, które nigdy nie zaczynają słowa i mają ustaloną nazwę alfabetyczną, mają ttsName (inaczej TTS zgaduje wymowę gołej litery i potrafi np. wymówić "ń" jak "n")', () => {
    expect(ALPHABET.find((l) => l.char === 'ń')!.ttsName).toBe('eń')
    expect(ALPHABET.find((l) => l.char === 'y')!.ttsName).toBe('igrek')
  })

  it('każda litera ma niepustą wielką wersję, a każdy przykład słowo i emoji', () => {
    for (const l of ALPHABET) expect(l.upper.length).toBeGreaterThan(0)
    for (const e of allExamples) {
      expect(e.word.length).toBeGreaterThan(0)
      expect(e.emoji.length).toBeGreaterThan(0)
    }
  })

  it('nie ma duplikatów emoji (każdy obrazek jednoznacznie wskazuje jedną literę)', () => {
    const emoji = allExamples.map((e) => e.emoji)
    const dupes = emoji.filter((e, i) => emoji.indexOf(e) !== i)
    expect(dupes).toEqual([])
  })

  it('nie ma duplikatów słów w przykładach', () => {
    const words = allExamples.map((e) => e.word)
    expect(new Set(words).size).toBe(words.length)
  })
})

describe('letterPhrase', () => {
  const b = ALPHABET.find((l) => l.char === 'b')!
  const n = ALPHABET.find((l) => l.char === 'ń')!

  it('dla liter na początku słowa używa klasycznego "X jak słowo"', () => {
    expect(letterPhrase(b.examples[0], 'b')).toBe('b jak balon')
  })

  it('dla liter w środku słowa nie sugeruje, że litera jest na początku', () => {
    expect(letterPhrase(n.examples[0], 'eń')).toBe('eń jak w słowie koń')
    expect(letterPhrase(n.examples[0], 'eń')).not.toBe('eń jak koń')
  })

  it('obejmuje każdy przykład, w którym litera nie stoi na początku', () => {
    for (const l of ALPHABET) {
      for (const e of l.examples.filter((e) => e.highlightIndex !== 0)) {
        expect(letterPhrase(e, l.char)).toBe(`${l.char} jak w słowie ${e.word}`)
      }
    }
  })
})

describe('pickExample', () => {
  const b = ALPHABET.find((l) => l.char === 'b')!

  it('zwraca jeden z przykładów litery', () => {
    for (let i = 0; i < 20; i++) expect(b.examples).toContain(pickExample(b))
  })

  it('nie powtarza poprzedniego przykładu, gdy jest z czego wybierać', () => {
    for (let i = 0; i < 50; i++) expect(pickExample(b, Math.random, 'balon').word).not.toBe('balon')
  })

  it('daje różne przykłady przy różnych losowaniach', () => {
    expect(pickExample(b, () => 0).word).not.toBe(pickExample(b, () => 0.99).word)
  })
})

describe('homophoneGroupOf', () => {
  it('u i ó są w tej samej grupie (brzmią identycznie po polsku)', () => {
    expect(homophoneGroupOf('u')).toContain('ó')
    expect(homophoneGroupOf('ó')).toContain('u')
  })

  it('litera bez grupy homofonów wraca sama jako grupa jednoelementowa', () => {
    expect(homophoneGroupOf('k')).toEqual(['k'])
  })

  it('każda grupa homofonów składa się z liter faktycznie obecnych w alfabecie', () => {
    const chars = new Set(ALPHABET.map((l) => l.char))
    for (const group of HOMOPHONE_GROUPS) {
      for (const char of group) expect(chars.has(char)).toBe(true)
    }
  })
})

describe('LETTERS_BY_DIFFICULTY', () => {
  it('to te same 32 litery, tylko od najłatwiejszych', () => {
    expect(LETTERS_BY_DIFFICULTY).toHaveLength(ALPHABET.length)
    expect(new Set(LETTERS_BY_DIFFICULTY)).toEqual(new Set(ALPHABET))
    for (const l of LETTERS_BY_DIFFICULTY.slice(0, 20)) expect('ąćęłńóśźż').not.toContain(l.char)
  })
})
