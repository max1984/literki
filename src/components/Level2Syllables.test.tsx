import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { SYLLABLE_PARTS } from '../data/words'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level2Syllables } = await import('./Level2Syllables')

describe('Level2Syllables', () => {
  // Math.random() -> 0: pickNextEntry wybiera pierwszą sylabę z listy.
  const first = SYLLABLE_PARTS[0]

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

  it('łączy sylabę dopiero po wybraniu obu klocków, czyta ją i zapisuje postęp', () => {
    render(<Level2Syllables onBack={() => {}} />)
    const combine = screen.getByText('Złóż sylabę →').closest('button')!
    expect(combine.disabled).toBe(true)

    fireEvent.click(screen.getByText(first.consonant))
    expect(combine.disabled).toBe(true)
    fireEvent.click(screen.getByText(first.vowel))
    expect(combine.disabled).toBe(false)
    expect(speak).not.toHaveBeenCalled()

    fireEvent.click(combine)
    expect(speak).toHaveBeenCalledWith(`syllable-${first.syllable}`, first.syllable)
    expect(useProgress.getState().learnedSyllables).toEqual([first.syllable])
  })
})
