import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { READING_WORDS } from '../data/reading'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level5Reading } = await import('./Level5Reading')

describe('Level5Reading', () => {
  // Math.random() -> 0: bieżący wyraz to pierwszy z listy.
  const current = READING_WORDS[0]

  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.useFakeTimers()
    speak.mockClear()
    useProgress.setState({ learnedReadingWords: [] })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('pokazuje napisany wyraz, ale przed wyborem nic nie czyta', () => {
    render(<Level5Reading onBack={() => {}} />)
    expect(screen.getByLabelText(`Wyraz do przeczytania: ${current.word}`).textContent).toBe(current.word)
    expect(speak).not.toHaveBeenCalled()
  })

  it('błędny obrazek nie zalicza wyrazu, poprawny zalicza i dopiero wtedy czyta go na głos', () => {
    render(<Level5Reading onBack={() => {}} />)
    const options = screen.getAllByRole('button').filter((b) => b.classList.contains('tile'))
    expect(options).toHaveLength(4)
    expect(options.filter((b) => b.textContent === current.emoji)).toHaveLength(1)

    fireEvent.click(options.find((b) => b.textContent !== current.emoji)!)
    expect(useProgress.getState().learnedReadingWords).toEqual([])
    expect(speak).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText(current.emoji))
    expect(useProgress.getState().learnedReadingWords).toEqual([current.word])
    expect(speak).toHaveBeenCalledWith(`word-${current.word}`, current.word)
  })
})
