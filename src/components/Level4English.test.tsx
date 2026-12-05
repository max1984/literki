import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { ENGLISH_WORDS } from '../data/english'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level4English } = await import('./Level4English')

describe('Level4English', () => {
  // Math.random() -> 0: bieżące słowo to pierwsze z listy ("cat").
  const current = ENGLISH_WORDS[0]

  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.useFakeTimers()
    speak.mockClear()
    useProgress.setState({ learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [] })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('nie pokazuje słowa na ekranie, a „Posłuchaj” czyta je po angielsku', () => {
    render(<Level4English onBack={() => {}} />)
    expect(screen.queryByText(current.word)).toBeNull()
    fireEvent.click(screen.getByText('🔊 Posłuchaj'))
    expect(speak).toHaveBeenCalledWith(`en-word-${current.word}`, current.word, 'en-GB')
  })

  it('błędny obrazek nie zalicza słowa, poprawny je zalicza i czyta', () => {
    render(<Level4English onBack={() => {}} />)
    const options = screen.getAllByRole('button').filter((b) => b.classList.contains('tile'))
    expect(options).toHaveLength(4)
    expect(options.filter((b) => b.textContent === current.emoji)).toHaveLength(1)
    const wrong = options.find((b) => b.textContent !== current.emoji)!
    fireEvent.click(wrong)
    expect(useProgress.getState().learnedEnglishWords).toEqual([])
    expect(speak).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText(current.emoji))
    expect(useProgress.getState().learnedEnglishWords).toEqual([current.word])
    expect(speak).toHaveBeenCalledWith(`en-word-${current.word}`, current.word, 'en-GB')
  })
})
