import { describe, it, expect } from 'vitest'
import { DIGRAPHS, DIGRAPH_WORDS, splitAtDigraph } from './digraphs'

describe('DIGRAPH_WORDS', () => {
  it('każdy dwuznak ma co najmniej 4 wyrazy', () => {
    for (const d of DIGRAPHS) {
      expect(DIGRAPH_WORDS.filter((w) => w.digraph === d).length, d).toBeGreaterThanOrEqual(4)
    }
  })

  it('każdy wyraz zawiera swój dwuznak i żadnego innego z listy', () => {
    for (const w of DIGRAPH_WORDS) {
      expect(w.word.includes(w.digraph), w.word).toBe(true)
      for (const other of DIGRAPHS.filter((d) => d !== w.digraph)) {
        expect(w.word.includes(other), `${w.word} zawiera też ${other}`).toBe(false)
      }
    }
  })

  it('„dz” nigdy nie stoi przed „i” (tam brzmi jak „dź”)', () => {
    for (const w of DIGRAPH_WORDS) expect(w.word.includes('dzi'), w.word).toBe(false)
  })

  it('nie ma powtórzonych wyrazów ani obrazków', () => {
    expect(new Set(DIGRAPH_WORDS.map((w) => w.word)).size).toBe(DIGRAPH_WORDS.length)
    expect(new Set(DIGRAPH_WORDS.map((w) => w.emoji)).size).toBe(DIGRAPH_WORDS.length)
  })

  it('„rz” nie stoi tam, gdzie słychać „sz” (po k, p, t i na końcu) ani po „d”', () => {
    for (const w of DIGRAPH_WORDS) expect(w.word, w.word).not.toMatch(/[kptd]rz|rz$/)
  })

  it('w pierwszej piętnastce są wszystkie dwuznaki po równo', () => {
    const first = DIGRAPH_WORDS.slice(0, 15)
    for (const d of DIGRAPHS) expect(first.filter((w) => w.digraph === d), d).toHaveLength(3)
  })

  it('splitAtDigraph rozcina wyraz wokół dwuznaku', () => {
    expect(splitAtDigraph({ word: 'chleb', digraph: 'ch', emoji: '' })).toEqual({ before: '', after: 'leb' })
    expect(splitAtDigraph({ word: 'kapelusz', digraph: 'sz', emoji: '' })).toEqual({ before: 'kapelu', after: '' })
    expect(splitAtDigraph({ word: 'morze', digraph: 'rz', emoji: '' })).toEqual({ before: 'mo', after: 'e' })
  })
})
