import { motion } from 'framer-motion'
import { MORSE_UNIT_MS } from '../audio/morseTone'

interface Props {
  code: string
  color: string
}

const SYMBOL_MS: Record<'.' | '-', number> = { '.': MORSE_UNIT_MS, '-': MORSE_UNIT_MS * 3 }

// Rozmiar w rem, nie em: ten komponent bywa osadzony w miejscu z bardzo dużym
// font-size (duży znak wprowadzenia), gdzie `em` rozdąłby kreskę poza ekran.
const DOT = 'w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 tall:w-11 tall:h-11'
const DASH = 'w-20 h-7 sm:w-24 sm:h-8 md:w-28 md:h-9 tall:w-36 tall:h-11'

/**
 * Kropki i kreski jako kształty (kółko/pigułka), nie znaki unicode — rysowane,
 * bo to one odczytuje się jak kod, a każdy podświetla się w takt grającego tonu.
 */
export function MorsePattern({ code, color }: Props) {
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
            key={i}
            // Kształt jest zawsze w pełni widoczny (to on jest tym, co dziecko ma przeczytać);
            // tylko lekko rośnie w takt grającego tonu, nie znika.
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: seconds, delay: start, times: [0, 0.5, 1] }}
            className={`rounded-full flex-none ${s === '.' ? DOT : DASH}`}
            style={{ backgroundColor: color }}
          />
        )
      })}
    </div>
  )
}
