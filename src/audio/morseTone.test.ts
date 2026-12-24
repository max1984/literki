import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MORSE_UNIT_MS, morseDurationMs, playMorse, resumeMorseContext } from './morseTone'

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
})

describe('playMorse z podstawioną AudioContext', () => {
  let started: number[]
  let stopped: number[]
  class FakeOscillator {
    frequency = { value: 0 }
    connect() {}
    start(t: number) {
      started.push(t)
    }
    stop(t: number) {
      stopped.push(t)
    }
  }
  class FakeGain {
    gain = { setValueAtTime: vi.fn() }
    connect() {}
  }
  class FakeAudioContext {
    currentTime = 10
    state = 'running'
    destination = {}
    createOscillator() {
      return new FakeOscillator()
    }
    createGain() {
      return new FakeGain()
    }
    resume = vi.fn()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    started = []
    stopped = []
    vi.stubGlobal('AudioContext', FakeAudioContext)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('zaczyna tyle oscylatorów, ile jest kropek i kresek w kodzie', () => {
    const onDone = vi.fn()
    playMorse('.-.', onDone)
    expect(started).toHaveLength(3)
    expect(stopped).toHaveLength(3)
    // Kreska (środkowy symbol) trwa trzy razy dłużej niż kropka.
    const dotLength = stopped[0] - started[0]
    const dashLength = stopped[1] - started[1]
    expect(dashLength).toBeCloseTo(dotLength * 3, 5)
  })

  it('woła onDone po stałym czasie, niezależnie od tego, że dźwięk realnie zagrał', () => {
    const onDone = vi.fn()
    playMorse('..', onDone)
    vi.advanceTimersByTime(morseDurationMs('..'))
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
