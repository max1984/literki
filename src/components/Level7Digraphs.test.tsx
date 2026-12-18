import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { DIGRAPH_WORDS } from '../data/digraphs'

const speak = vi.fn()
vi.mock('../audio/useSpeech', () => ({ useSpeech: () => ({ speak }) }))

const { Level7Digraphs } = await import('./Level7Digraphs')

describe('Level7Digraphs', () => {
  // Math.random() -> 0: pierwszy wyraz z listy („chleb”).
  const current = DIGRAPH_WORDS[0]

  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.useFakeTimers()
    speak.mockClear()
    useProgress.setState({ learnedDigraphWords: [] })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('pokazuje wyraz z luką zamiast dwuznaku, a „Posłuchaj” czyta cały wyraz', () => {
    render(<Level7Digraphs onBack={() => {}} />)
    expect(screen.getByLabelText('luka leb')).toBeTruthy()
    fireEvent.click(screen.getByText('🔊 Posłuchaj'))
    expect(speak).toHaveBeenCalledWith('digraph-chleb', 'chleb')
  })

  it('błędny dwuznak niczego nie zalicza', () => {
    render(<Level7Digraphs onBack={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'sz' }))
    expect(useProgress.getState().learnedDigraphWords).toEqual([])
    expect(screen.queryByText(/Super!/)).toBeNull()
  })

  it('poprawny dwuznak wypełnia lukę, czyta wyraz i zapisuje postęp', () => {
    render(<Level7Digraphs onBack={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: current.digraph }))
    expect(screen.getByLabelText('chleb')).toBeTruthy()
    expect(screen.getByText(/Super!/)).toBeTruthy()
    expect(useProgress.getState().learnedDigraphWords).toEqual(['chleb'])
    expect(speak).toHaveBeenCalledWith('digraph-chleb', 'chleb')
  })
})
