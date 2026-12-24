// Krótki/długi sygnał Morse'a jako ton Web Audio — syntezator mowy nie umie zagrać "bip".
// Jedna współdzielona AudioContext (iOS wymaga, by powstała w geście dotyku i potem jest
// tylko wznawiana — stąd `ensureMorseContext`/`resumeMorseContext` wołane też z App.tsx).
export const MORSE_UNIT_MS = 150
const FREQUENCY_HZ = 600
const GAP_MS = MORSE_UNIT_MS

type Ctor = typeof AudioContext

function ctor(): Ctor | undefined {
  if (typeof window === 'undefined') return undefined
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext
}

let context: AudioContext | undefined

/** Tworzy współdzielony kontekst przy pierwszym użyciu; bez Web Audio (test w jsdom) zwraca undefined. */
export function ensureMorseContext(): AudioContext | undefined {
  const Ctor = ctor()
  if (!Ctor) return undefined
  if (!context) context = new Ctor()
  return context
}

/** Wznawia kontekst zawieszony przez przeglądarkę (reguła autoplay) — wołać w geście dotyku. */
export function resumeMorseContext(): void {
  if (context?.state === 'suspended') void context.resume()
}

const symbols = (code: string) => [...code].filter((s) => s === '.' || s === '-') as ('.' | '-')[]

/** Długość symbolu w ms: kropka to jedna jednostka, kreska trzy (konwencja Morse'a). */
const symbolMs = (s: '.' | '-') => (s === '.' ? MORSE_UNIT_MS : MORSE_UNIT_MS * 3)

/** Cały czas odtwarzania `code` w ms, odstępy między symbolami wliczone. */
export function morseDurationMs(code: string): number {
  const syms = symbols(code)
  return syms.reduce((sum, s) => sum + symbolMs(s), 0) + Math.max(0, syms.length - 1) * GAP_MS
}

/**
 * Gra `code` jako ciąg krótkich/długich tonów. `onDone` przychodzi po stałym czasie
 * (`morseDurationMs`), niezależnie od tego, czy dźwięk naprawdę zagrał — zawieszony
 * kontekst (bez gestu) albo brak Web Audio (test) nie mogą zawiesić quizu. Zwraca
 * funkcję przerywającą (czyszczy timer; oscylatory i tak wygasną same).
 */
export function playMorse(code: string, onDone: () => void): () => void {
  const ctx = ensureMorseContext()
  if (ctx) {
    resumeMorseContext()
    let t = ctx.currentTime + 0.05
    for (const s of symbols(code)) {
      const length = symbolMs(s) / 1000
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = FREQUENCY_HZ
      osc.connect(gain)
      gain.connect(ctx.destination)
      gain.gain.setValueAtTime(0.2, t)
      osc.start(t)
      osc.stop(t + length)
      t += length + GAP_MS / 1000
    }
  }
  const timer = setTimeout(onDone, morseDurationMs(code))
  return () => clearTimeout(timer)
}
