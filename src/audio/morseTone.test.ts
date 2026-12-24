import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MORSE_UNIT_MS, morseDurationMs, onMorsePlay, playMorse, resumeMorseContext } from './morseTone'

describe('morseDurationMs', () => {
  it('kropka to jedna jednostka, kreska trzy, plus odstęp po każdym symbolu oprócz ostatniego', () => {
    expect(morseDurationMs('.')).toBe(MORSE_UNIT_MS)
    expect(morseDurationMs('-')).toBe(MORSE_UNIT_MS * 3)
    // ".-": kropka + odstęp + kreska = 1 + 1 + 3 jednostki
    expect(morseDurationMs('.-')).toBe(MORSE_UNIT_MS * 5)
  })
})

describe('playMorse bez Web Audio (np. jsdom w testach)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('mimo braku AudioContext woła onDone po czasie trwania kodu, nie od razu', () => {
    const onDone = vi.fn()
    playMorse('.-', onDone)
    expect(onDone).not.toHaveBeenCalled()
    vi.advanceTimersByTime(morseDurationMs('.-') - 1)
    expect(onDone).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('przerwanie (funkcja zwrócona przez playMorse) nie woła onDone', () => {
    const onDone = vi.fn()
    const stop = playMorse('-.-.', onDone)
    stop()
    vi.runAllTimers()
    expect(onDone).not.toHaveBeenCalled()
  })

  it('resumeMorseContext bez kontekstu nic nie psuje', () => {
    expect(() => resumeMorseContext()).not.toThrow()
  })

  it('powiadamia słuchaczy, który kod zaczyna grać, dopóki się nie wypiszą', () => {
    const heard: string[] = []
    const unsubscribe = onMorsePlay((code) => heard.push(code))
    playMorse('.-', () => {})
    expect(heard).toEqual(['.-'])
    unsubscribe()
    playMorse('-', () => {})
    expect(heard).toEqual(['.-'])
  })
})

describe('playMorse z podstawioną AudioContext', () => {
  let started: number[]
  let stopped: unknown[]
  let gains: FakeGain[]
  class FakeOscillator {
    frequency = { value: 0 }
    connect() {}
    start(t: number) {
      started.push(t)
    }
    stop(t?: number) {
      stopped.push(t)
    }
  }
  class FakeGain {
    gain = { value: 0 }
    connect = vi.fn()
    disconnect = vi.fn()
  }
  class FakeAudioContext {
    currentTime = 10
    state = 'running'
    destination = {}
    createOscillator() {
      return new FakeOscillator()
    }
    createGain() {
      const gain = new FakeGain()
      gains.push(gain)
      return gain
    }
    resume = vi.fn()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    started = []
    stopped = []
    gains = []
    vi.stubGlobal('AudioContext', FakeAudioContext)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('zaczyna tyle oscylatorów, ile jest kropek i kresek w kodzie, wszystkie przez jeden wspólny gain', () => {
    const onDone = vi.fn()
    playMorse('.-.', onDone)
    expect(started).toHaveLength(3)
    expect(stopped).toHaveLength(3)
    expect(gains).toHaveLength(1)
    // Kreska (środkowy symbol) trwa trzy razy dłużej niż kropka.
    const dotLength = (stopped[0] as number) - started[0]
    const dashLength = (stopped[1] as number) - started[1]
    expect(dashLength).toBeCloseTo(dotLength * 3, 5)
  })

  it('woła onDone po stałym czasie, niezależnie od tego, że dźwięk realnie zagrał', () => {
    const onDone = vi.fn()
    playMorse('..', onDone)
    vi.advanceTimersByTime(morseDurationMs('..'))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('przerwanie odłącza wspólny gain od razu, więc żaden zaplanowany dźwięk nie zabrzmi później', () => {
    const onDone = vi.fn()
    const stop = playMorse('-.-.', onDone)
    stop()
    expect(gains).toHaveLength(1)
    expect(gains[0].disconnect).toHaveBeenCalledTimes(1)
  })
})
