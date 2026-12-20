import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, act } from '@testing-library/react'
import { Level1Letters } from './Level1Letters'
import { useProgress } from '../store/progress'

describe('Level1Letters', () => {
  beforeEach(() => {
    // Math.random() -> 0 sprawia, że pickNextEntry/pickDistractors/shuffle
    // są deterministyczne: bieżącą literą jest zawsze ALPHABET[0] ("a").
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.useFakeTimers()
    useProgress.setState({
      learnedLetters: [],
      learnedSyllables: [],
      learnedWords: [],
      learnedEnglishWords: [],
    })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('po odmontowaniu po poprawnej odpowiedzi czyści zaplanowany timer kolejnego pytania', () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')

    const { getByText, unmount } = render(<Level1Letters onBack={() => {}} />)

    // Z zamockowanym Math.random bieżąca litera to zawsze "a" — tapnięcie
    // w przycisk z tym znakiem to zawsze poprawna odpowiedź, która planuje
    // setTimeout(nextQuestion, 1600).
    fireEvent.click(getByText('a'))

    const nextQuestionCallIndex = setTimeoutSpy.mock.calls.findIndex(([, delay]) => delay === 1600)
    expect(nextQuestionCallIndex).toBeGreaterThanOrEqual(0)
    const nextQuestionTimerId = setTimeoutSpy.mock.results[nextQuestionCallIndex].value

    unmount()

    // Przed poprawką setTimeout zwracany przez handleAnswer nie był nigdzie
    // przechowywany, więc nic go nie czyściło przy odmontowaniu — timer
    // odpalał się 1600ms później i wołał setCurrent/setOptions na
    // odmontowanym komponencie.
    expect(clearTimeoutSpy).toHaveBeenCalledWith(nextQuestionTimerId)
  })

  it('po odmontowaniu po błędnej odpowiedzi czyści timer resetujący "wrongTap"', () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')

    const { container, unmount } = render(<Level1Letters onBack={() => {}} />)

    // Bieżąca litera to "a" (patrz wyżej) — każdy inny widoczny przycisk niż
    // "a" jest błędną odpowiedzią i planuje setTimeout(..., 500).
    const wrongButton = Array.from(container.querySelectorAll('.tile')).find(
      (el) => el.textContent !== 'a'
    ) as HTMLElement
    fireEvent.click(wrongButton)

    const wrongTapCallIndex = setTimeoutSpy.mock.calls.findIndex(([, delay]) => delay === 500)
    expect(wrongTapCallIndex).toBeGreaterThanOrEqual(0)
    const wrongTapTimerId = setTimeoutSpy.mock.results[wrongTapCallIndex].value

    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalledWith(wrongTapTimerId)
  })

  it('drugie błędne tapnięcie w ciągu 0,5 s nie jest gaszone timerem pierwszego', () => {
    const { container } = render(<Level1Letters onBack={() => {}} />)
    const wrong = Array.from(container.querySelectorAll('.tile')).filter(
      (el) => el.textContent !== 'a'
    ) as HTMLElement[]
    const marked = (el: HTMLElement) => el.style.backgroundColor === 'var(--color-berry-dark)'
    {
      fireEvent.click(wrong[0])
      act(() => vi.advanceTimersByTime(300))
      fireEvent.click(wrong[1])
      // 500 ms po pierwszym tapnięciu: jego timer już by zgasił drugie podświetlenie.
      act(() => vi.advanceTimersByTime(300))
      expect(marked(wrong[1])).toBe(true)
      act(() => vi.advanceTimersByTime(300))
      expect(marked(wrong[1])).toBe(false)
    }
  })
})
