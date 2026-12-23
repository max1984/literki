import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import type { SpeechPart } from '../audio/useSpeech'
import { PROMPT_DELAY } from '../quiz/useQuiz'

/** Tyle pokaz zostaje na ekranie po ostatnim słowie. */
export const DEMO_REST = 900
/** Pominięcie nie jest natychmiastowe, żeby drugie z szybkich tapnięć nie trafiło w odpowiedź. */
export const SKIP_DELAY = 350

/**
 * Pokaz nowej rzeczy przed pierwszym pytaniem o nią. Lektor mówi `first`, potem obraz
 * się zmienia (`joined`) i lektor mówi `then`. Tapnięcie pomija pokaz.
 */
export function Demo({
  first,
  then = [],
  say,
  onDone,
  children,
}: {
  first: SpeechPart[]
  then?: SpeechPart[]
  say: (parts: SpeechPart[], onEnd: () => void) => void
  onDone: () => void
  children: (joined: boolean) => ReactNode
}) {
  const [joined, setJoined] = useState(false)
  const speak = useEffectEvent((onEnd: () => void) => say(joined ? then : first, onEnd))
  const done = useEffectEvent(onDone)
  const [skipped, setSkipped] = useState(false)

  useEffect(() => {
    let rest: ReturnType<typeof setTimeout> | undefined
    let gone = false
    const start = setTimeout(
      () =>
        speak(() => {
          if (gone) return
          if (joined) rest = setTimeout(() => done(), DEMO_REST)
          else setJoined(true)
        }),
      PROMPT_DELAY
    )
    return () => {
      gone = true
      clearTimeout(start)
      clearTimeout(rest)
    }
  }, [joined])

  useEffect(() => {
    if (!skipped) return
    const timer = setTimeout(() => done(), SKIP_DELAY)
    return () => clearTimeout(timer)
  }, [skipped])

  return (
    <button
      type="button"
      onClick={() => setSkipped(true)}
      aria-label="Pokaz. Tapnij, żeby przejść do pytania"
      className="w-full min-h-[22rem] short:min-h-[18rem] tall:min-h-[42rem] tall:gap-10 flex flex-col items-center justify-center gap-6 cursor-pointer"
    >
      {children(joined)}
    </button>
  )
}
