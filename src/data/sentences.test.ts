import { describe, expect, it } from 'vitest'
import { emojiCount } from './emoji'
import { SENTENCES, sentenceOptions } from './sentences'

describe('SENTENCES', () => {
  it('jest ponad 100 różnych zdań z różnymi obrazkami', () => {
    expect(SENTENCES.length).toBeGreaterThan(100)
    expect(new Set(SENTENCES.map((s) => s.text)).size).toBe(SENTENCES.length)
  })

  it('każde zaczyna się wielką literą, kończy kropką i ma dwa obrazki', () => {
    for (const s of SENTENCES) {
      expect(s.text).toMatch(/^[A-ZŁŻŚ][a-ząćęłńóśźż ]+\.$/)
      expect(emojiCount(s.emoji), s.text).toBe(2)
    }
  })

  it('w pytaniu są cztery różne obrazki, w tym poprawny', () => {
    for (const s of SENTENCES) {
      const options = sentenceOptions(s)
      expect(new Set(options.map((o) => o.emoji)).size, s.text).toBe(4)
      expect(options).toContain(s)
    }
  })

  it('sam początek ani sam koniec zdania nie wystarcza do odpowiedzi', () => {
    for (const s of SENTENCES) {
      const others = sentenceOptions(s).filter((o) => o !== s)
      const [who, ...rest] = s.text.split(' ')
      const what = rest.at(-1)
      expect(others.some((o) => o.text.startsWith(`${who} `)), s.text).toBe(true)
      expect(others.some((o) => o.text.endsWith(` ${what}`)), s.text).toBe(true)
    }
  })

  it('sąsiednie zdania są z różnych grup', () => {
    SENTENCES.slice(1).forEach((s, i) => expect(s.group, s.text).not.toBe(SENTENCES[i].group))
  })
})
