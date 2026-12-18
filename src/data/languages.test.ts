import { describe, it, expect } from 'vitest'
import { ENGLISH_WORDS } from './english'
import { CATEGORY_EMOJI, FOREIGN_LANGUAGES, pickVocabDistractors, vocabFor } from './languages'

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

describe('pytania bez dwóch poprawnych obrazków', () => {
  const english = ENGLISH_WORDS
  const emojiOf = (w: string) => english.find((e) => e.word === w)!.emoji

  it('przy „bird” nigdy nie ma innego ptaka, przy „penguin” nigdy ogólnego ptaka', () => {
    const birds = CATEGORY_EMOJI['🐦']
    for (let i = 0; i < 200; i++) {
      expect(pickVocabDistractors(english, 'bird', 3).some((d) => birds.includes(d.emoji))).toBe(false)
      expect(pickVocabDistractors(english, 'penguin', 3).some((d) => d.emoji === '🐦')).toBe(false)
    }
  })

  it('działa też w innych językach (po obrazkach)', () => {
    const ja = vocabFor(FOREIGN_LANGUAGES.find((l) => l.code === 'ja')!)
    for (let i = 0; i < 200; i++) {
      expect(pickVocabDistractors(ja, 'とり', 3).some((d) => d.emoji === '🐧')).toBe(false)
    }
  })

  it('każdy obrazek z kategorii istnieje na liście angielskiej', () => {
    const all = new Set(english.map((e) => e.emoji))
    for (const [general, members] of Object.entries(CATEGORY_EMOJI)) {
      expect(all.has(general), general).toBe(true)
      for (const m of members) expect(all.has(m), m).toBe(true)
    }
    expect(emojiOf('bird')).toBe('🐦')
  })
})
