import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { finishSpeech, say } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { MorseIntro } = await import('./MorseIntro')

describe('MorseIntro', () => {
  beforeEach(() => {
    say.mockClear()
    useProgress.setState({ learnedMorseLetters: [] })
  })
  afterEach(() => cleanup())

  it('zaczyna od najkrótszego kodu (e) i czyta frazę oraz ton', async () => {
    render(<MorseIntro onBack={() => {}} />)
    expect(screen.getByText('e, jak ełk')).toBeTruthy()
    await vi.waitFor(() => expect(say).toHaveBeenCalledTimes(1))
    expect(say).toHaveBeenCalledWith(
      [
        { key: 'morse-e', text: 'e, jak ełk', lang: 'pl-PL' },
        { key: 'e-morse', text: '', morse: '.' },
      ],
      expect.any(Function)
    )
    act(() => finishSpeech())
    expect(useProgress.getState().learnedMorseLetters).toEqual(['e'])
  })

  it('strzałka przechodzi do następnej litery i pokazuje jej frazę', async () => {
    render(<MorseIntro onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Następna litera'))
    expect(await screen.findByText('t, jak tom')).toBeTruthy()
  })

  it('pasek liter pozwala przeskoczyć do dowolnego kodu', async () => {
    render(<MorseIntro onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Kod A'))
    expect(await screen.findByText('a, jak azot')).toBeTruthy()
  })
})
