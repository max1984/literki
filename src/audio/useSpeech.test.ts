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

describe('pickVoiceForLang: głosy systemowe Apple', () => {
  const eloquence = (name: string, lang: string) =>
    ({ ...voice(lang, true, name), voiceURI: `com.apple.eloquence.${lang}.${name}` }) as SpeechSynthesisVoice

  it('głos robotyczny przegrywa z naturalnym, choć jest wcześniej na liście', () => {
    const voices = [eloquence('Eddy (Japanese (Japan))', 'ja-JP'), eloquence('Grandma (Japanese (Japan))', 'ja-JP'), voice('ja-JP', true, 'Kyoko')]
    expect(pickVoiceForLang(voices, 'ja-JP')?.name).toBe('Kyoko')
  })

  it('naturalny głos sieciowy też jest lepszy od robotycznego', () => {
    const voices = [eloquence('Flo (Italian (Italy))', 'it-IT'), voice('it-IT', false, 'Google italiano')]
    expect(pickVoiceForLang(voices, 'it-IT')?.name).toBe('Google italiano')
  })

  it('gdy są tylko robotyczne, wybiera któryś z nich zamiast ciszy', () => {
    expect(pickVoiceForLang([eloquence('Reed', 'ko-KR')], 'ko-KR')?.name).toBe('Reed')
  })

  it('wersja ulepszona wygrywa ze zwykłą', () => {
    const voices = [voice('pl-PL', true, 'Zosia'), voice('pl-PL', true, 'Zosia (Enhanced)')]
    expect(pickVoiceForLang(voices, 'pl-PL')?.name).toBe('Zosia (Enhanced)')
  })

  it('rozumie zapis języka z Androida (en_GB)', () => {
    expect(pickVoiceForLang([voice('en_US', true), voice('en_GB', true)], 'en-GB')?.lang).toBe('en_GB')
  })

  it('rozumie zapis języka z Firefoksa na Androidzie (eng-GB-f000)', () => {
    const voices = ['eng-US-f000', 'eng-GB-f000', 'pol-PL-f000', 'ita-IT-f000', 'jpn-JP-f000', 'kor-KR-f000'].map((l) => voice(l, true))
    const picked = ['pl-PL', 'en-GB', 'it-IT', 'ja-JP', 'ko-KR'].map((l) => pickVoiceForLang(voices, l)?.lang)
    expect(picked).toEqual(['pol-PL-f000', 'eng-GB-f000', 'ita-IT-f000', 'jpn-JP-f000', 'kor-KR-f000'])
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
    act(() => result.current.say({ key: 'en-word-cat', text: 'cat', lang: 'en-GB' }))
    expect(synth.spoken).toHaveLength(1)
    expect(synth.cancel).not.toHaveBeenCalled()
  })

  it('picks the voice from getVoices() when the voices list was still empty', () => {
    synth.getVoices = vi.fn().mockReturnValueOnce([]).mockReturnValue([voice('pl-PL', true), voice('en-GB', true, 'local-en')])
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.say({ key: 'en-word-dog', text: 'dog', lang: 'en-GB' }))
    expect(synth.spoken[0].voice?.name).toBe('local-en')
  })

  it('after cancelling speech it starts the next word on the following tick, with the right voice', () => {
    const { result } = renderHook(() => useSpeech())
    synth.speaking = true
    act(() => result.current.say({ key: 'en-word-sun', text: 'sun', lang: 'en-GB' }))
    expect(synth.cancel).toHaveBeenCalledTimes(1)
    expect(synth.spoken).toHaveLength(0)
    act(() => vi.runAllTimers())
    expect(synth.spoken).toHaveLength(1)
    expect(synth.spoken[0].voice?.lang).toBe('en-GB')
  })

  it('a quick second tap replaces the pending word instead of speaking both', () => {
    const { result } = renderHook(() => useSpeech())
    synth.speaking = true
    act(() => result.current.say({ key: 'en-word-sun', text: 'sun', lang: 'en-GB' }))
    act(() => result.current.say({ key: 'en-word-moon', text: 'moon', lang: 'en-GB' }))
    act(() => vi.runAllTimers())
    expect(synth.spoken.map((u) => (u as unknown as { text: string }).text)).toEqual(['moon'])
  })

  it('stops speech when the screen unmounts', () => {
    const { result, unmount } = renderHook(() => useSpeech())
    act(() => result.current.say({ key: 'word-mama', text: 'mama' }))
    unmount()
    expect(synth.cancel).toHaveBeenCalled()
  })

  const text = (u: SpeechSynthesisUtterance) => (u as unknown as { text: string }).text
  const end = (u: SpeechSynthesisUtterance) => act(() => (u.onend as unknown as () => void)())

  it('mówi kwestie po kolei, a koniec zgłasza raz, po ostatniej', () => {
    const onEnd = vi.fn()
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.say([{ key: 'intro', text: 'Posłuchaj.' }, { key: 'en-word-cat', text: 'cat', lang: 'en-GB' }], onEnd))
    expect(synth.spoken.map(text)).toEqual(['posłuchaj.'])
    end(synth.spoken[0])
    expect(synth.spoken.map(text)).toEqual(['posłuchaj.', 'cat'])
    expect(synth.spoken[1].lang).toBe('en-GB')
    expect(onEnd).not.toHaveBeenCalled()
    end(synth.spoken[1])
    act(() => vi.runAllTimers())
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('gdy przeglądarka nie zgłosi końca, robi to sam po pewnym czasie', () => {
    const onEnd = vi.fn()
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.say({ key: 'word-sowa', text: 'sowa' }, onEnd))
    act(() => vi.advanceTimersByTime(2000))
    expect(onEnd).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(3000))
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('przerwana kwestia nie zgłasza końca ani nie ciągnie reszty kolejki', () => {
    const onEnd = vi.fn()
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.say([{ key: 'a', text: 'pierwsza' }, { key: 'b', text: 'druga' }], onEnd))
    act(() => result.current.say({ key: 'c', text: 'nowa' }))
    end(synth.spoken[0])
    act(() => vi.runAllTimers())
    expect(synth.spoken.map(text)).toEqual(['pierwsza', 'nowa'])
    expect(onEnd).not.toHaveBeenCalled()
  })

  it('brak głosu zgłasza dopiero, gdy lista głosów jest znana', () => {
    const { result } = renderHook(() => useSpeech())
    expect(result.current.lacksVoice('ja-JP')).toBe(true)
    expect(result.current.lacksVoice('en-GB')).toBe(false)
    synth.getVoices = () => []
    expect(renderHook(() => useSpeech()).result.current.lacksVoice('ja-JP')).toBe(false)
  })

  it('kwestia z kodem Morse\'a gra ton zamiast mowy i po jego czasie trwania idzie dalej', () => {
    const onEnd = vi.fn()
    const { result } = renderHook(() => useSpeech())
    act(() =>
      result.current.say([{ key: 'morse-a', text: '', morse: '.-' }, { key: 'word-ala', text: 'Ala' }], onEnd)
    )
    expect(synth.spoken).toHaveLength(0)
    act(() => vi.runAllTimers())
    expect(synth.spoken.map(text)).toEqual(['ala'])
    end(synth.spoken[0])
    act(() => vi.runAllTimers())
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('stop() przerywa grający ton Morse\'a, zanim zdąży zgłosić koniec', () => {
    const onEnd = vi.fn()
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.say({ key: 'morse-t', text: '', morse: '-' }, onEnd))
    act(() => result.current.stop())
    act(() => vi.runAllTimers())
    expect(onEnd).not.toHaveBeenCalled()
  })
})
