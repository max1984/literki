import { motion } from 'framer-motion'

export type MascotMood = 'idle' | 'happy' | 'excited'
export type MascotAccessory = 'glasses' | 'scarf' | 'hat' | 'crown' | 'pencil' | 'book'

const ACCESSORY_NAMES: Record<MascotAccessory, string> = {
  glasses: 'okulary',
  scarf: 'szalik',
  hat: 'czapkę',
  crown: 'koronę',
  pencil: 'ołówek',
  book: 'książkę',
}

// oxlint-disable-next-line react/only-export-components
export const giftText = (accessory: MascotAccessory) => `Sówka dostała ${ACCESSORY_NAMES[accessory]}!`

const BOUNCE = {
  idle: { y: [0, -6, 0] },
  happy: { y: [0, -14, 0], rotate: [0, -6, 6, 0] },
  excited: { y: [0, -22, 0], rotate: [0, -10, 10, 0] },
}

/** Sówka-przewodnik — warstwowa ilustracja SVG z dodatkami za postępy,
 * rysowana bez zależności od zewnętrznych grafik. */
export function Mascot({
  mood = 'idle',
  size = 120,
  accessories = [],
}: {
  mood?: MascotMood
  size?: number
  accessories?: MascotAccessory[]
}) {
  const has = (a: MascotAccessory) => accessories.includes(a)

  return (
    <motion.svg
      viewBox="0 0 140 140"
      width={size}
      height={size}
      animate={BOUNCE[mood]}
      transition={{ duration: mood === 'idle' ? 2.4 : 0.6, repeat: mood === 'idle' ? Infinity : 0 }}
      role="img"
      aria-label="Sówka — przewodnik"
      style={{ overflow: 'visible' }}
    >
      {/* miękki cień pod sówką */}
      <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(15, 23, 42, 0.1)" />

      {/* skrzydła (za ciałem dla głębi) */}
      <ellipse cx="26" cy="84" rx="14" ry="22" transform="rotate(10 26 84)" fill="#735935" />
      <ellipse cx="114" cy="84" rx="14" ry="22" transform="rotate(-10 114 84)" fill="#735935" />

      {/* uszy / pędzelki piór */}
      <path d="M32 30 L48 50 L24 52 Z" fill="#735935" />
      <path d="M108 30 L92 50 L116 52 Z" fill="#735935" />
      <path d="M35 35 L45 48 L30 49 Z" fill="#a6885b" />
      <path d="M105 35 L95 48 L110 49 Z" fill="#a6885b" />

      {/* ciało */}
      <ellipse cx="70" cy="76" rx="44" ry="43" fill="var(--color-owl)" />
      {/* jasny odblask na czubku głowy */}
      <ellipse cx="70" cy="48" rx="30" ry="14" fill="#9f8156" opacity="0.5" />

      {/* brzuch + piórka */}
      <ellipse cx="70" cy="87" rx="28" ry="27" fill="#f7ebd8" />
      <path d="M56 79 Q62 84 68 79 M72 79 Q78 84 84 79 M63 90 Q70 95 77 90" stroke="#dfc7a4" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* opaska / maska oczna */}
      <circle cx="51" cy="63" r="19" fill="#f7ebd8" />
      <circle cx="89" cy="63" r="19" fill="#f7ebd8" />

      {/* białka oczu */}
      <circle cx="51" cy="63" r="15" fill="white" />
      <circle cx="89" cy="63" r="15" fill="white" />

      {/* tęczówki + błysk w oku */}
      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
        style={{ transformOrigin: '70px 63px' }}
      >
        <circle cx="52" cy="63" r="7.5" fill="#1e293b" />
        <circle cx="90" cy="63" r="7.5" fill="#1e293b" />
        <circle cx="49.5" cy="60" r="2.6" fill="white" />
        <circle cx="87.5" cy="60" r="2.6" fill="white" />
      </motion.g>

      {/* rumieńce */}
      <ellipse cx="36" cy="75" rx="6" ry="3.5" fill="#fb7185" opacity="0.4" />
      <ellipse cx="104" cy="75" rx="6" ry="3.5" fill="#fb7185" opacity="0.4" />

      {/* dziób */}
      <path d="M70 70 L61 83 Q70 87 79 83 Z" fill="var(--color-sun)" stroke="#d97706" strokeWidth="1.5" strokeLinejoin="round" />

      {/* łapki */}
      <path d="M52 117 L48 124 M55 117 L55 125 M58 117 L62 124" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M82 117 L78 124 M85 117 L85 125 M88 117 L92 124" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />

      {/* dodatki za postępy */}
      {has('scarf') && (
        <g data-accessory="scarf">
          <path d="M40 93 Q70 105 100 93 Q96 104 70 109 Q44 104 40 93 Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.5" />
          <path d="M82 100 L92 118 L80 120 L74 104 Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}
      {has('glasses') && (
        <g data-accessory="glasses" fill="none" stroke="#1e293b" strokeWidth="3">
          <circle cx="51" cy="63" r="16.5" />
          <circle cx="89" cy="63" r="16.5" />
          <path d="M67.5 63 H72.5" />
        </g>
      )}
      {has('hat') && (
        <g data-accessory="hat">
          <path d="M44 37 Q70 18 96 37 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
          <rect x="40" y="34" width="60" height="8" rx="4" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="70" cy="18" r="6" fill="#fb7185" />
        </g>
      )}
      {has('pencil') && (
        <g data-accessory="pencil" transform="rotate(20 120 88)">
          <rect x="115" y="62" width="10" height="38" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
          <rect x="115" y="56" width="10" height="7" rx="2" fill="#fb7185" stroke="#e11d48" strokeWidth="1.5" />
          <path d="M115 100 L120 111 L125 100 Z" fill="#f7ebd8" stroke="#d97706" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}
      {has('book') && (
        <g data-accessory="book">
          <path d="M4 84 L20 89 L36 84 V108 L20 113 L4 108 Z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M20 89 V113 M8 92 L16 94.5 M8 98 L16 100.5 M24 94.5 L32 92 M24 100.5 L32 98" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      )}
      {has('crown') && (
        <g data-accessory="crown">
          <path d="M48 34 L45 14 L60 25 L70 10 L80 25 L95 14 L92 34 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="70" cy="25" r="2.8" fill="#fb7185" />
        </g>
      )}
    </motion.svg>
  )
}
