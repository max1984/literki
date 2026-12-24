import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { MORSE_UNIT_MS, onMorsePlay } from '../audio/morseTone'

interface Props {
  code: string
  color: string
}

const SYMBOL_MS: Record<'.' | '-', number> = { '.': MORSE_UNIT_MS, '-': MORSE_UNIT_MS * 3 }

// Rozmiar w rem, nie em: ten komponent bywa osadzony w miejscu z bardzo dużym
// font-size (duży znak wprowadzenia), gdzie `em` rozdąłby kreskę poza ekran.
// Bazowy rozmiar jest mniejszy niż poprzednio: na wąskim telefonie najdłuższe kody
// (3 kreski + kropka, np. J/Q/Y) ledwo mieściły się obok paddingu pudełka w quizie.
const DOT = 'w-6 h-6 sm:w-8 sm:h-8 md:w-9 md:h-9 tall:w-11 tall:h-11'
const DASH = 'w-[4.5rem] h-6 sm:w-24 sm:h-8 md:w-28 md:h-9 tall:w-36 tall:h-11'

/**
 * Kropki i kreski jako kształty (kółko/pigułka), nie znaki unicode — rysowane, bo to one
 * odczytuje się jak kod. Zamiast animować się same przy montowaniu, nasłuchują
 * `onMorsePlay`: podskakują dopiero wtedy, gdy naprawdę zaczyna grać ich własny ton
 * (`playMorse` w `morseTone.ts`), więc animacja jest zsynchronizowana z dźwiękiem,
 * także przy powtórce (przycisk „Posłuchaj”), nie tylko przy pierwszym montowaniu.
 */
export function MorsePattern({ code, color }: Props) {
  const [playId, setPlayId] = useState(0)
  useEffect(() => onMorsePlay((played) => played === code && setPlayId((id) => id + 1)), [code])

  const symbols = [...code].filter((s): s is '.' | '-' => s === '.' || s === '-')
  let delay = 0
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      {symbols.map((s, i) => {
        const seconds = SYMBOL_MS[s] / 1000
        const start = delay
        delay += seconds + MORSE_UNIT_MS / 1000
        return (
          <motion.span
            // Zmiana klucza przy każdym odtworzeniu zaczyna animację od nowa (initial -> animate).
            key={`${i}-${playId}`}
            initial={{ scale: 1 }}
            // Bez odtworzenia (playId === 0) kształt stoi w miejscu, nie podskakuje przy samym montowaniu.
            animate={playId > 0 ? { scale: [1, 1.15, 1] } : undefined}
            transition={playId > 0 ? { duration: seconds, delay: start, times: [0, 0.5, 1] } : undefined}
            className={`rounded-full flex-none ${s === '.' ? DOT : DASH}`}
            style={{ backgroundColor: color }}
          />
        )
      })}
    </div>
  )
}
