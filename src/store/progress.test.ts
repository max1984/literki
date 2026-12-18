import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useProgress, useEarnedAccessories } from './progress'

const reset = () =>
  useProgress.setState({
    learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [],
    learnedReadingWords: [], learnedEnglishLetters: [],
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
})
