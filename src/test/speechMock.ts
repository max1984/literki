import { vi } from 'vitest'
import type { SpeechPart } from '../audio/useSpeech'

/** Zapis tego, co powiedziałby lektor. W teście: vi.mock('…/useSpeech', async () => (await import('…')).speechMock()). */
export const say = vi.fn<(parts: SpeechPart | SpeechPart[], onEnd?: () => void) => void>()

export const stop = vi.fn()

/** Czy w systemie brakuje głosu; domyślnie są wszystkie. */
export const lacksVoice = vi.fn((_lang: string) => false)

export const speechMock = () => ({ useSpeech: () => ({ say, stop, lacksVoice }) })

/** Teksty kolejnych kwestii, z wszystkich wywołań. */
export const spoken = () => say.mock.calls.flatMap(([parts]) => (Array.isArray(parts) ? parts : [parts]).map((p) => p.text))

/** Lektor kończy ostatnią kwestię. */
export const finishSpeech = () => say.mock.calls.at(-1)?.[1]?.()
