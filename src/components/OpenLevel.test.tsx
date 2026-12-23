import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { Level } from '../data/levels'
import type { Quiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { OpenLevel } from './OpenLevel'
import { QuizScreen } from './QuizScreen'

const open = vi.fn()
const restart = vi.fn()
const summary: Quiz = { phase: 'summary', mood: 'excited', results: [true], newAccessories: [], repeat: () => {}, restart }
const show = (level: Level) =>
  render(
    <OpenLevel value={open}>
      <QuizScreen level={level} quiz={summary} onBack={() => {}}>{null}</QuizScreen>
    </OpenLevel>
  )

beforeEach(() => {
  open.mockClear()
  restart.mockClear()
  useProgress.setState(useProgress.getInitialState(), true)
})
afterEach(cleanup)

describe('zielony przycisk po rundzie', () => {
  it('na drodze „Graj” prowadzi do następnego poziomu, a powtórka to osobny przycisk', () => {
    show(1)
    fireEvent.click(screen.getByText('▶ Dalej!'))
    expect(open).toHaveBeenCalledWith('pisanie')
    fireEvent.click(screen.getByText('🔁 Jeszcze raz'))
    expect(restart).toHaveBeenCalledTimes(1)
  })

  it('w innym języku zaczyna kolejną rundę tego samego', () => {
    show('it')
    expect(screen.queryByText('🔁 Jeszcze raz')).toBeNull()
    fireEvent.click(screen.getByText('▶ Dalej!'))
    expect(restart).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })
})
