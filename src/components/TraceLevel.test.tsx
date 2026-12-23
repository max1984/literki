import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { finishSpeech, say, spoken, stop } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())
// jsdom nie rysuje: samo pole zastępują dwa przyciski, a ocenę pisania sprawdza trace.test.ts.
vi.mock('./TracePad', () => ({
  TracePad: ({ char, onResult }: { char: string; onResult: (r: 'done' | 'scribble') => void }) => (
    <>
      <button onClick={() => onResult('done')}>napisz {char}</button>
      <button onClick={() => onResult('scribble')}>bazgroł</button>
    </>
  ),
}))

const { TraceLevel } = await import('./TraceLevel')

describe('Pisanie', () => {
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  beforeEach(() => {
    vi.useFakeTimers()
    say.mockClear()
    useProgress.setState({ tracedLetters: [] })
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('napisana litera daje gwiazdkę i po pochwale sama ustępuje następnej', () => {
    render(<TraceLevel onBack={() => {}} />)
    wait(500)
    expect(spoken()).toEqual(['Napisz literę palcem.', 'a jak auto'])
    fireEvent.click(screen.getByText('napisz a'))
    expect(useProgress.getState().tracedLetters).toEqual(['a'])
    expect(spoken().slice(-2)).toEqual(['Brawo!', 'a jak auto'])
    expect(screen.queryByText('napisz o')).toBeNull()
    act(() => finishSpeech())
    wait(500)
    expect(screen.getByText('napisz o')).toBeTruthy()
  })

  it('bazgroł nie daje gwiazdki, tylko zachętę i czyste pole z tą samą literą', () => {
    render(<TraceLevel onBack={() => {}} />)
    fireEvent.click(screen.getByText('bazgroł'))
    expect(spoken().at(-1)).toMatch(/^Spróbuj jeszcze raz/)
    act(() => finishSpeech())
    wait(500)
    expect(screen.getByText('napisz a')).toBeTruthy()
    expect(useProgress.getState().tracedLetters).toEqual([])
  })

  it('tapnięcie w głośnik podczas pochwały jej nie przerywa, więc następna litera i tak przychodzi', () => {
    render(<TraceLevel onBack={() => {}} />)
    fireEvent.click(screen.getByText('napisz a'))
    const calls = say.mock.calls.length
    fireEvent.click(screen.getByLabelText('Posłuchaj'))
    fireEvent.click(screen.getByLabelText('Sówka: powtórz'))
    expect(say).toHaveBeenCalledTimes(calls)
    act(() => finishSpeech())
    wait(500)
    expect(screen.getByText('napisz o')).toBeTruthy()
  })

  it('zmazanie w trakcie zachęty ucisza lektora, żeby nie wyczyścił pola drugi raz', () => {
    render(<TraceLevel onBack={() => {}} />)
    fireEvent.click(screen.getByText('bazgroł'))
    stop.mockClear()
    fireEvent.click(screen.getByLabelText('Zmaż'))
    expect(stop).toHaveBeenCalled()
  })

  it('dziesiąta litera daje sówce ołówek', () => {
    useProgress.setState({ tracedLetters: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] })
    render(<TraceLevel onBack={() => {}} />)
    fireEvent.click(screen.getByText('napisz a'))
    expect(spoken()).toContain('Brawo! Sówka dostała ołówek!')
  })

  it('po małych literach przychodzą wielkie', () => {
    render(<TraceLevel onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Poprzednia litera'))
    expect(screen.getByText('napisz Ź')).toBeTruthy()
  })
})
