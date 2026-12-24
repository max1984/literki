import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { levelCounts } from './counts'
import { earnedAccessories, useProgress, useEarnedAccessories } from './progress'

const reset = () =>
  useProgress.setState({
    learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [],
    learnedReadingWords: [], learnedEnglishLetters: [], learnedSentences: [], tracedLetters: [],
  })

const range = (n: number, prefix: string) => Array.from({ length: n }, (_, i) => `${prefix}${i}`)

describe('progress store', () => {
  beforeEach(reset)

  it('records each item once, however often it is marked', () => {
    const s = useProgress.getState()
    s.markLetter('a')
    s.markLetter('a')
    s.markEnglishLetter('g')
    s.markEnglishLetter('g')
    s.markReadingWord('sowa')
    expect(useProgress.getState().learnedLetters).toEqual(['a'])
    expect(useProgress.getState().learnedEnglishLetters).toEqual(['g'])
    expect(useProgress.getState().learnedReadingWords).toEqual(['sowa'])
  })

  it('keeps the order in which things were learned', () => {
    const s = useProgress.getState()
    s.markWord('mama')
    s.markWord('tata')
    expect(useProgress.getState().learnedWords).toEqual(['mama', 'tata'])
  })
})

describe('useEarnedAccessories', () => {
  beforeEach(reset)

  it('earns nothing at the start', () => {
    const { result } = renderHook(() => useEarnedAccessories())
    expect(result.current).toEqual([])
  })

  it('unlocks each accessory exactly at its threshold', () => {
    useProgress.setState({
      learnedLetters: range(9, 'l'), learnedSyllables: range(10, 's'),
      learnedWords: range(7, 'w'), learnedEnglishWords: range(10, 'e'),
    })
    expect(renderHook(() => useEarnedAccessories()).result.current).toEqual(['scarf', 'crown'])

    useProgress.setState({ learnedLetters: range(10, 'l'), learnedWords: range(8, 'w') })
    expect(renderHook(() => useEarnedAccessories()).result.current).toEqual(['glasses', 'scarf', 'hat', 'crown'])
  })

  it('gives a pencil for writing and a book for reading words and sentences together', () => {
    useProgress.setState({ tracedLetters: range(10, 't'), learnedReadingWords: range(20, 'r'), learnedSentences: range(4, 's') })
    expect(earnedAccessories(useProgress.getState())).toEqual(['pencil'])
    useProgress.setState({ learnedSentences: range(5, 's') })
    expect(earnedAccessories(useProgress.getState())).toEqual(['pencil', 'book'])
  })

  it('goes on rewarding everything learned together, long after the single levels run out of gifts', () => {
    const milestones = () => earnedAccessories(useProgress.getState()).slice(1)
    useProgress.setState({ learnedReadingWords: range(60, 'r'), learnedForeignWords: { it: range(39, 'i') } })
    expect(milestones()).toEqual([])
    useProgress.setState({ learnedDigraphWords: ['szafa'] })
    expect(milestones()).toEqual(['cape'])
    useProgress.setState({ learnedReadingWords: range(610, 'r') })
    expect(milestones()).toEqual(['cape', 'balloon', 'boots', 'medal', 'teddy', 'rainbow'])
  })

  it('counts sums towards the shared gifts', () => {
    useProgress.setState({ learnedMath: { dodawanie: range(60, 'd'), mnozenie: range(40, 'm') } })
    expect(earnedAccessories(useProgress.getState())).toEqual(['cape'])
    useProgress.setState({ learnedMath: {} })
  })

  it('does not count letters that were only looked at', () => {
    useProgress.setState({ learnedAlphabet: range(60, 'a'), learnedForeignLetters: { ja: range(60, 'j') } })
    expect(earnedAccessories(useProgress.getState())).toEqual([])
  })

  it('does not count facts that were only listened to', () => {
    useProgress.setState({ learnedFacts: range(700, 'f') })
    expect(earnedAccessories(useProgress.getState())).toEqual([])
  })

  it('keeps the last gift within reach', () => {
    const counts = levelCounts(useProgress.getState())
    const learnable = ([1, 2, 3, 4, 5, 7, 'zdania', 'pisanie', 'it', 'ja', 'ko'] as const).reduce((n, l) => n + counts[l].total, 0)
    expect(learnable).toBeGreaterThan(650)
  })
})
