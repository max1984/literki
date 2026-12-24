import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { factsFor } from '../data/facts'
import { finishSpeech, say } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { FactsLevel } = await import('./FactsLevel')

const zwierzeta = factsFor('zwierzeta')

describe('FactsLevel', () => {
  beforeEach(() => {
    say.mockClear()
    useProgress.setState({ learnedFacts: [] })
  })
  afterEach(() => cleanup())

  it('zaczyna od pierwszej ciekawostki tematu i czyta ją lektorowi', async () => {
    render(<FactsLevel topic="zwierzeta" onBack={() => {}} />)
    expect(screen.getByText(zwierzeta[0].text)).toBeTruthy()
    await vi.waitFor(() => expect(say).toHaveBeenCalledTimes(1))
    expect(say).toHaveBeenCalledWith(
      { key: `facts-${zwierzeta[0].id}`, text: zwierzeta[0].text, lang: 'pl-PL' },
      expect.any(Function)
    )
  })

  it('samo tapnięcie strzałki nie zalicza postępu — dopiero wysłuchanie do końca', async () => {
    render(<FactsLevel topic="zwierzeta" onBack={() => {}} />)
    fireEvent.click(screen.getByLabelText('Następna ciekawostka'))
    expect(await screen.findByText(zwierzeta[1].text)).toBeTruthy()
    expect(useProgress.getState().learnedFacts).toEqual([])
    act(() => finishSpeech())
    expect(useProgress.getState().learnedFacts).toEqual([zwierzeta[1].id])
  })

  it('strzałka wstecz jest zablokowana na pierwszej ciekawostce', () => {
    render(<FactsLevel topic="zwierzeta" onBack={() => {}} />)
    expect((screen.getByLabelText('Poprzednia ciekawostka') as HTMLButtonElement).disabled).toBe(true)
  })

  it('różne tematy pokazują różne ciekawostki', () => {
    render(<FactsLevel topic="kosmos" onBack={() => {}} />)
    expect(screen.getByText(factsFor('kosmos')[0].text)).toBeTruthy()
  })
})
