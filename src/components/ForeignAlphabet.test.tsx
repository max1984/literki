import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { finishSpeech, say } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { ForeignAlphabet } = await import('./ForeignAlphabet')

describe('ForeignAlphabet', () => {
  beforeEach(() => {
    say.mockClear()
    useProgress.setState({ learnedForeignLetters: {} })
  })
  afterEach(() => cleanup())

  it('hiragana: zaczyna od あ, czyta po japońsku i zapisuje postęp osobno dla języka', async () => {
    render(<ForeignAlphabet code="ja" onBack={() => {}} />)
    expect(screen.getByText('あ、ありの あ')).toBeTruthy()
    expect(screen.getByText('あ = a · ari — mrówka')).toBeTruthy()
    fireEvent.click(screen.getByText('🔊 きいて'))
    expect(say).toHaveBeenCalledWith({ key: 'ja-abc-あ', text: 'あ、ありの あ', lang: 'ja-JP' }, expect.any(Function))
    act(() => finishSpeech())
    fireEvent.click(screen.getByLabelText('Następna litera'))
    expect(await screen.findByText('い、いぬの い')).toBeTruthy()
    act(() => finishSpeech())
    expect(useProgress.getState().learnedForeignLetters).toEqual({ ja: ['あ', 'い'] })
  })

  it('hangul: pasek liter przeskakuje do wybranej i czyta ją po koreańsku', async () => {
    useProgress.setState({ learnedForeignLetters: { ko: ['ㄱ'] } })
    render(<ForeignAlphabet code="ko" onBack={() => {}} />)
    expect(await screen.findByText('니은, 나비')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Litera ㅎ'))
    expect(await screen.findByText('히읗, 하마')).toBeTruthy()
    expect(say).toHaveBeenLastCalledWith({ key: 'ko-abc-ㅎ', text: '히읗, 하마', lang: 'ko-KR' }, expect.any(Function))
  })
})
