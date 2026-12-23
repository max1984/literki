import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { finishSpeech, say, spoken } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { AFTER_PRAISE, MISS_DELAY, PRAISE_MIN, PROMPT_DELAY, RETRY_AFTER, ROUND_LENGTH, useQuiz } = await import('./useQuiz')

const ITEMS = Array.from({ length: 30 }, (_, i) => `w${i}`)

describe('useQuiz', () => {
  const mark = vi.fn()
  const start = (demo?: (x: string) => string) =>
    renderHook(() =>
      useQuiz<string, null>({
        items: ITEMS,
        keyOf: (x) => x,
        learned: () => mark.mock.calls.map(([key]) => key as string),
        mark,
        quizKey: 'test',
        demo,
        window: 8,
        build: () => null,
        intro: 'Polecenie.',
        prompt: (x) => [{ key: x, text: `pytanie ${x}` }],
        praise: (x) => [{ key: x, text: `brawo ${x}` }],
      })
    )
  type Hook = ReturnType<typeof start>['result']
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  const answer = (quiz: Hook, misses = 0) => {
    for (let i = 0; i < misses; i++) act(() => quiz.current.miss(`zła${i}`))
    act(() => quiz.current.solve())
    act(() => finishSpeech())
    wait(PRAISE_MIN)
  }

  beforeEach(() => {
    vi.useFakeTimers()
    say.mockClear()
    mark.mockClear()
    useProgress.setState({ learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [], firstHits: {} })
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('sam czyta polecenie i pytanie, a kolejne pytania już bez polecenia', () => {
    const { result } = start()
    expect(say).not.toHaveBeenCalled()
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual(['Polecenie.', `pytanie ${result.current.item}`])
    answer(result)
    say.mockClear()
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual([`pytanie ${result.current.item}`])
  })

  it('nauczone jest tylko to, co dziecko trafiło za pierwszym razem i już kiedyś wcześniej', () => {
    useProgress.setState({ firstHits: { test: ITEMS } })
    const { result } = start()
    const missed = result.current.item
    answer(result, 1)
    expect(mark).not.toHaveBeenCalled()
    const next = result.current.item
    answer(result)
    expect(mark.mock.calls).toEqual([[next]])
    expect(next).not.toBe(missed)
    expect(result.current.results).toEqual([false, true])
  })

  it('pierwsze trafienie jest zapisane osobno, a powtórka w tej samej rundzie jeszcze nie uczy', () => {
    const { result } = start()
    const first = result.current.item
    for (let i = 0; i < ROUND_LENGTH; i++) answer(result)
    expect(result.current.phase).toBe('summary')
    expect(mark).not.toHaveBeenCalled()
    expect(useProgress.getState().firstHits.test).toContain(first)

    act(() => result.current.restart())
    for (let i = 0; i < ROUND_LENGTH; i++) answer(result)
    expect(mark).toHaveBeenCalled()
    for (const [key] of mark.mock.calls) expect(useProgress.getState().firstHits.test).toContain(key)
  })

  it('nową rzecz najpierw pokazuje, bez pytania i odpowiedzi, i tylko raz', () => {
    const topic = (x: string) => (Number(x.slice(1)) % 2 ? 'nieparzyste' : 'parzyste')
    const { result } = start(topic)
    const seen: string[] = []
    for (let i = 0; i < ROUND_LENGTH; i++) {
      if (result.current.phase === 'demo') {
        seen.push(topic(result.current.item))
        act(() => result.current.solve())
        act(() => result.current.miss('x'))
        act(() => result.current.repeat())
        wait(PROMPT_DELAY * 2)
        expect(result.current.phase).toBe('demo')
        expect(result.current.misses).toEqual([])
        act(() => result.current.finishDemo())
      }
      expect(result.current.phase).toBe('question')
      answer(result)
    }
    expect(seen.length).toBeGreaterThan(0)
    expect(new Set(seen).size).toBe(seen.length)
  })

  it('nie pokazuje tego, co dziecko już kiedyś trafiło', () => {
    useProgress.setState({ firstHits: { test: ['w29'] } })
    expect(start(() => 'temat').result.current.phase).toBe('question')
  })

  it('pytanie z pomyłką wraca po dwóch innych i można za nie dostać gwiazdkę', () => {
    useProgress.setState({ firstHits: { test: ITEMS } })
    const { result } = start()
    const missed = result.current.item
    answer(result, 1)
    for (let i = 0; i < RETRY_AFTER; i++) {
      expect(result.current.item).not.toBe(missed)
      answer(result)
    }
    expect(result.current.item).toBe(missed)
    answer(result)
    expect(mark).toHaveBeenCalledWith(missed)
  })

  it('po pomyłce powtarza pytanie, a po drugiej włącza podpowiedź', () => {
    const { result } = start()
    wait(PROMPT_DELAY)
    say.mockClear()
    act(() => result.current.miss('x'))
    expect(result.current.shaking).toBe('x')
    wait(MISS_DELAY)
    expect(result.current.shaking).toBeNull()
    expect(spoken()).toEqual([`pytanie ${result.current.item}`])
    expect(result.current.hint).toBe(false)
    act(() => result.current.miss('y'))
    expect(result.current.hint).toBe(true)
    act(() => result.current.progress())
    expect(result.current.hint).toBe(false)
  })

  it('dobry ruch zaraz po pomyłce odwołuje powtórkę pytania', () => {
    const { result } = start()
    wait(PROMPT_DELAY)
    say.mockClear()
    act(() => result.current.miss('x'))
    act(() => result.current.progress())
    wait(MISS_DELAY * 2)
    expect(say).not.toHaveBeenCalled()
  })

  it('czeka z następnym pytaniem, aż lektor skończy', () => {
    const { result } = start()
    act(() => result.current.solve())
    wait(10_000)
    expect(result.current.phase).toBe('solved')
    act(() => finishSpeech())
    wait(AFTER_PRAISE - 1)
    expect(result.current.phase).toBe('solved')
    wait(1)
    expect(result.current.phase).toBe('question')
  })

  it('drugie tapnięcie w dobrą odpowiedź niczego nie podwaja', () => {
    useProgress.setState({ firstHits: { test: ITEMS } })
    const { result } = start()
    act(() => result.current.solve())
    act(() => result.current.solve())
    act(() => result.current.miss('x'))
    expect(result.current.results).toEqual([true])
    expect(mark).toHaveBeenCalledTimes(1)
  })

  it('po 10 pytaniach pokazuje podsumowanie z nowym dodatkiem sówki, a „Jeszcze!” zaczyna nową rundę', () => {
    useProgress.setState({ learnedLetters: ITEMS.slice(0, 9) })
    const { result } = start()
    for (let i = 0; i < ROUND_LENGTH; i++) {
      expect(result.current.phase).toBe('question')
      if (i === 4) act(() => useProgress.getState().markLetter('nowa'))
      answer(result)
    }
    expect(result.current.phase).toBe('summary')
    expect(result.current.results).toHaveLength(ROUND_LENGTH)
    expect(result.current.newAccessories).toEqual(['glasses'])
    expect(spoken().slice(-2)).toEqual(['Brawo! Koniec rundy. Sówka dostała okulary!', 'Naciśnij zielony przycisk, gramy dalej!'])

    act(() => result.current.restart())
    expect(result.current.phase).toBe('question')
    expect(result.current.results).toEqual([])
    expect(result.current.newAccessories).toEqual([])
  })

  it('zamknięty ekran nie zadaje już pytań ani nie mówi', () => {
    const { result, unmount } = start()
    act(() => result.current.solve())
    const calls = say.mock.calls.length
    act(() => finishSpeech())
    unmount()
    wait(10_000)
    expect(say).toHaveBeenCalledTimes(calls)
    expect(vi.getTimerCount()).toBe(0)
  })
})
