import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { finishSpeech, say } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { Level6EnglishABC } = await import('./Level6EnglishABC')

describe('Level6EnglishABC', () => {
  beforeEach(() => {
    say.mockClear()
    useProgress.setState({ learnedEnglishLetters: [] })
  })
  afterEach(() => cleanup())

  it('zaczyna od A i sam czyta zdanie po angielsku, a „Listen” je powtarza', async () => {
    render(<Level6EnglishABC onBack={() => {}} />)
    expect(screen.getByText('A is for apple')).toBeTruthy()
    await vi.waitFor(() => expect(say).toHaveBeenCalledTimes(1))
    fireEvent.click(screen.getByText('🔊 Listen'))
    expect(say).toHaveBeenCalledWith({ key: 'en-abc-a', text: 'A is for apple', lang: 'en-GB' }, expect.any(Function))
    act(() => finishSpeech())
    expect(useProgress.getState().learnedEnglishLetters).toEqual(['a'])
  })

  it('strzałka przechodzi do następnej litery, czyta ją i zapisuje postęp', async () => {
    render(<Level6EnglishABC onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Następna litera'))
    expect(await screen.findByText('B is for ball')).toBeTruthy()
    expect(say).toHaveBeenLastCalledWith({ key: 'en-abc-b', text: 'B is for ball', lang: 'en-GB' }, expect.any(Function))
    act(() => finishSpeech())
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
