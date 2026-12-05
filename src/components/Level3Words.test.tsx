import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup } from '@testing-library/react'
import { useProgress } from '../store/progress'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level3Words } = await import('./Level3Words')

describe('Level3Words', () => {
  beforeEach(() => {
    // Math.random() -> 0: pierwszym nieopanowanym słowem jest "sowa"
    // ("mama"/"tata" oznaczone jako opanowane), a kafelki startują jako "wa", "so".
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.useFakeTimers()
    speak.mockClear()
    useProgress.setState({
      learnedLetters: [],
      learnedSyllables: [],
      learnedWords: ['mama', 'tata'],
      learnedEnglishWords: [],
    })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('kafelki nie startują w poprawnej kolejności', () => {
    const { getAllByRole } = render(<Level3Words onBack={() => {}} />)
    const tiles = getAllByRole('button').filter((b) => ['so', 'wa'].includes(b.textContent ?? ''))
    expect(tiles.map((b) => b.textContent)).toEqual(['wa', 'so'])
  })

  it('czyta sylabę po poprawnym tapnięciu, a po ostatniej cały wyraz (bez sylaby)', () => {
    const { getByText } = render(<Level3Words onBack={() => {}} />)
    fireEvent.click(getByText('so'))
    expect(speak).toHaveBeenLastCalledWith('syllable-so', 'so')

    fireEvent.click(getByText('wa'))
    expect(speak).toHaveBeenLastCalledWith('word-sowa', 'sowa')
    expect(speak).not.toHaveBeenCalledWith('syllable-wa', 'wa')
  })

  it('nie czyta niczego po błędnym tapnięciu', () => {
    const { getByText } = render(<Level3Words onBack={() => {}} />)
    fireEvent.click(getByText('wa'))
    expect(speak).not.toHaveBeenCalled()
  })
})
