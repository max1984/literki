import { describe, it, expect } from 'vitest'
import { ENGLISH_WORDS } from './english'
import { FOREIGN_LANGUAGES, pickVocabDistractors, vocabFor } from './languages'

describe('FOREIGN_LANGUAGES', () => {
  for (const lang of FOREIGN_LANGUAGES) {
    describe(lang.name, () => {
      it('każdy klucz istnieje w ENGLISH_WORDS, więc ma obrazek', () => {
        for (const key of Object.keys(lang.words)) {
          expect(ENGLISH_WORDS.some((w) => w.word === key), key).toBe(true)
        }
        expect(vocabFor(lang).every((v) => v.emoji.length > 0)).toBe(true)
      })

      it('ma co najmniej 40 słów, bez powtórzeń słów ani obrazków', () => {
        const vocab = vocabFor(lang)
        expect(vocab.length).toBeGreaterThanOrEqual(40)
        expect(new Set(vocab.map((v) => v.word)).size).toBe(vocab.length)
        expect(new Set(vocab.map((v) => v.emoji)).size).toBe(vocab.length)
      })
    })
  }

  it('japoński jest zapisany wyłącznie kaną (lektor czyta dokładnie to słowo)', () => {
    const ja = FOREIGN_LANGUAGES.find((l) => l.code === 'ja')!
    for (const word of Object.values(ja.words)) {
      expect(/^[぀-ヿー]+$/.test(word), word).toBe(true)
    }
  })

  it('pickVocabDistractors nigdy nie zwraca poprawnego słowa', () => {
    const vocab = vocabFor(FOREIGN_LANGUAGES[0])
    for (let i = 0; i < 20; i++) {
      const picked = pickVocabDistractors(vocab, 'gatto', 3)
      expect(picked).toHaveLength(3)
      expect(picked.some((p) => p.word === 'gatto')).toBe(false)
    }
  })
})
