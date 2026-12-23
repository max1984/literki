import { describe, expect, it } from 'vitest'
import { ALPHABET } from './alphabet'
import { DIGRAPH_WORDS } from './digraphs'
import { emojiCount } from './emoji'
import { ENGLISH_ALPHABET, ENGLISH_WORDS } from './english'
import { CATEGORY_EMOJI } from './languages'
import { COUNTABLES } from './math'
import { SENTENCES } from './sentences'
import { READING_WORDS } from './reading'
import { LONG_WORDS, WORDS } from './words'
import { HANGUL, HIRAGANA } from './scripts'

// The build targets iOS/Safari 16.4 (Vite 8 default, also what Tailwind 4 needs), which
// draws emoji up to Emoji 14.0. Anything newer shows as an empty box on such a tablet,
// and a child cannot answer a picture question about a box. These are the single code
// points added in Emoji 15.0 and later (from unicode.org emoji-test.txt, December 2026).
const NEWER_THAN_EMOJI_14: [number, number][] = [
  [0x1f6d8, 0x1f6d9], [0x1f6dc, 0x1f6dc], [0x1fa75, 0x1fa77], [0x1fa87, 0x1fa8f],
  [0x1faad, 0x1faaf], [0x1fabb, 0x1fabf], [0x1fac6, 0x1fac6], [0x1fac8, 0x1fac8],
  [0x1facc, 0x1facf], [0x1fada, 0x1fadd], [0x1fadf, 0x1fadf], [0x1fae8, 0x1faeb],
  [0x1faef, 0x1faef], [0x1faf7, 0x1fafa],
]

const allData = JSON.stringify({ ALPHABET, DIGRAPH_WORDS, ENGLISH_ALPHABET, ENGLISH_WORDS, CATEGORY_EMOJI, WORDS, LONG_WORDS, SENTENCES, READING_WORDS, HIRAGANA, HANGUL, COUNTABLES })

describe('emoji in the data', () => {
  it('uses no emoji newer than Emoji 14.0, so every picture renders on iOS 16.4', () => {
    const tooNew = [...allData].filter((ch) => {
      const cp = ch.codePointAt(0)!
      return NEWER_THAN_EMOJI_14.some(([a, b]) => cp >= a && cp <= b)
    })
    expect(tooNew).toEqual([])
  })

  it('uses no ZWJ sequences (they fall apart into several pictures where unsupported)', () => {
    expect(allData.includes('‍')).toBe(false)
  })

  it('emojiCount counts pictures, not code points', () => {
    expect(emojiCount('🐱🐱')).toBe(2)
    expect(emojiCount('☁️')).toBe(1)
    expect(emojiCount('🏞️')).toBe(1)
  })
})
