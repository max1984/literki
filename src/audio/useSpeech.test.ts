// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { pickVoiceForLang, useSpeech } from './useSpeech'

function voice(lang: string, localService: boolean, name = lang): SpeechSynthesisVoice {
  return { lang, localService, name, default: false, voiceURI: name } as SpeechSynthesisVoice
}

describe('pickVoiceForLang', () => {
  it('wybiera głos z dokładnym dopasowaniem języka', () => {
    const voices = [voice('pl-PL', true), voice('en-GB', true), voice('en-US', true)]
    expect(pickVoiceForLang(voices, 'en-GB')?.lang).toBe('en-GB')
  })

  it('bez dokładnego dopasowania wraca do głosu z tym samym językiem bazowym', () => {
    const voices = [voice('pl-PL', true), voice('en-US', true)]
    expect(pickVoiceForLang(voices, 'en-GB')?.lang).toBe('en-US')
  })

  it('woli głos lokalny od sieciowego, nawet gdy sieciowy jest pierwszy na liście', () => {
    const network = voice('en-GB', false, 'network-en-GB')
    const local = voice('en-GB', true, 'local-en-GB')
    expect(pickVoiceForLang([network, local], 'en-GB')?.name).toBe('local-en-GB')
  })

  it('bez żadnego głosu lokalnego zwraca sieciowy, zamiast nic nie wybrać', () => {
    const network = voice('en-GB', false, 'network-en-GB')
    expect(pickVoiceForLang([network], 'en-GB')?.name).toBe('network-en-GB')
  })

  it('bez żadnego dopasowania zwraca undefined (silnik sam dobierze głos z .lang)', () => {
    const voices = [voice('pl-PL', true)]
    expect(pickVoiceForLang(voices, 'en-GB')).toBeUndefined()
  })
})

describe('useSpeech', () => {
  type Synth = {
    speaking: boolean
    pending: boolean
    spoken: SpeechSynthesisUtterance[]
    cancel: ReturnType<typeof vi.fn>
    speak: (u: SpeechSynthesisUtterance) => void
    getVoices: () => SpeechSynthesisVoice[]
    addEventListener: () => void
    removeEventListener: () => void
  }
  let synth: Synth

  beforeEach(() => {
    vi.useFakeTimers()
    synth = {
      speaking: false,
      pending: false,
      spoken: [],
      cancel: vi.fn(),
      speak(u) {
        this.spoken.push(u)
      },
      getVoices: () => [voice('pl-PL', true), voice('en-GB', true)],
      addEventListener: () => {},
      removeEventListener: () => {},
    }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        text: string
        lang = ''
        rate = 1
        voice: SpeechSynthesisVoice | null = null
        onend: (() => void) | null = null
        onerror: (() => void) | null = null
        constructor(text: string) {
          this.text = text
        }
      }
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('speaks right away (inside the tap) when nothing is playing', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('en-word-cat', 'cat', 'en-GB'))
    expect(synth.spoken).toHaveLength(1)
    expect(synth.cancel).not.toHaveBeenCalled()
  })

  it('picks the voice from getVoices() when the voices list was still empty', () => {
    synth.getVoices = vi.fn().mockReturnValueOnce([]).mockReturnValue([voice('pl-PL', true), voice('en-GB', true, 'local-en')])
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('en-word-dog', 'dog', 'en-GB'))
    expect(synth.spoken[0].voice?.name).toBe('local-en')
  })

  it('after cancelling speech it starts the next word on the following tick, with the right voice', () => {
    const { result } = renderHook(() => useSpeech())
    synth.speaking = true
    act(() => result.current.speak('en-word-sun', 'sun', 'en-GB'))
    expect(synth.cancel).toHaveBeenCalledTimes(1)
    expect(synth.spoken).toHaveLength(0)
    act(() => vi.runAllTimers())
    expect(synth.spoken).toHaveLength(1)
    expect(synth.spoken[0].voice?.lang).toBe('en-GB')
  })

  it('a quick second tap replaces the pending word instead of speaking both', () => {
    const { result } = renderHook(() => useSpeech())
    synth.speaking = true
    act(() => result.current.speak('en-word-sun', 'sun', 'en-GB'))
    act(() => result.current.speak('en-word-moon', 'moon', 'en-GB'))
    act(() => vi.runAllTimers())
    expect(synth.spoken.map((u) => (u as unknown as { text: string }).text)).toEqual(['moon'])
  })

  it('stops speech when the screen unmounts', () => {
    const { result, unmount } = renderHook(() => useSpeech())
    act(() => result.current.speak('word-mama', 'mama'))
    unmount()
    expect(synth.cancel).toHaveBeenCalled()
  })
})
