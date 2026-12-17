import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level6EnglishABC } = await import('./Level6EnglishABC')

describe('Level6EnglishABC', () => {
  beforeEach(() => {
    speak.mockClear()
    useProgress.setState({ learnedEnglishLetters: [] })
  })
  afterEach(() => cleanup())

  it('zaczyna od A i czyta zdanie po angielsku dopiero po „Listen”', () => {
    render(<Level6EnglishABC onBack={() => {}} />)
    expect(screen.getByText('A is for apple')).toBeTruthy()
    expect(speak).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('🔊 Listen'))
    expect(speak).toHaveBeenCalledWith('en-abc-a', 'A is for apple', 'en-GB')
    expect(useProgress.getState().learnedEnglishLetters).toEqual(['a'])
  })

  it('strzałka przechodzi do następnej litery, czyta ją i zapisuje postęp', async () => {
    render(<Level6EnglishABC onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Następna litera'))
    expect(await screen.findByText('B is for ball')).toBeTruthy()
    expect(speak).toHaveBeenLastCalledWith('en-abc-b', 'B is for ball', 'en-GB')
    expect(useProgress.getState().learnedEnglishLetters).toEqual(['b'])
  })

  it('pasek A–Z pozwala przeskoczyć do dowolnej litery', async () => {
    render(<Level6EnglishABC onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Litera G'))
    expect(await screen.findByText('G is for green')).toBeTruthy()
  })

  it('wraca do pierwszej nieobejrzanej litery, a po Z zaczyna od A', async () => {
    useProgress.setState({ learnedEnglishLetters: ['a', 'b', 'c'] })
    render(<Level6EnglishABC onBack={() => {}} />)
    expect(await screen.findByText('D is for dog')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Litera Z'))
    await screen.findByText('Z is for zebra')
    fireEvent.click(screen.getByLabelText('Od początku'))
    expect(await screen.findByText('A is for apple')).toBeTruthy()
  })
})
