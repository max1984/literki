import { useId } from 'react'
import { motion } from 'framer-motion'

export type MascotMood = 'idle' | 'happy' | 'excited'
export type MascotAccessory = 'glasses' | 'scarf' | 'hat' | 'crown' | 'pencil' | 'book'
  | 'cape' | 'balloon' | 'boots' | 'medal' | 'teddy' | 'rainbow'

const ACCESSORY_NAMES: Record<MascotAccessory, string> = {
  glasses: 'okulary',
  scarf: 'szalik',
  hat: 'czapkę',
  crown: 'koronę',
  pencil: 'ołówek',
  book: 'książkę',
  cape: 'pelerynę',
  balloon: 'balonik',
  boots: 'kalosze',
  medal: 'medal',
  teddy: 'pluszowego misia',
  rainbow: 'tęczę',
}

// oxlint-disable-next-line react/only-export-components
export const giftText = (accessory: MascotAccessory) => `Sówka dostała ${ACCESSORY_NAMES[accessory]}!`

const BOUNCE = {
  idle: { y: 0, rotate: 0 },
  happy: { y: [0, -14, 0], rotate: [0, -5, 5, 0] },
  excited: { y: [0, -22, 0, -12, 0], rotate: [0, -7, 7, -4, 0] },
}

const TOES = [-9, 0, 9]

const RAINBOW = ['#fb7185', '#fb923c', '#fcd34d', '#4ade80', '#38bdf8', '#a78bfa']

/**
 * Sówka-przewodnik: ilustracja SVG z dodatkami za postępy. Oddycha i mruga sama, przy radości podskakuje
 * i trzepocze skrzydłami, a z `wave` macha na powitanie (animacje: `.owl-*` w index.css).
 */
export function Mascot({
  mood = 'idle',
  size = 120,
  accessories = [],
  wave = false,
}: {
  mood?: MascotMood
  size?: number
  accessories?: MascotAccessory[]
  wave?: boolean
}) {
  const has = (a: MascotAccessory) => accessories.includes(a)
  // Dwie sówki bywają na ekranie naraz, więc każda ma własne gradienty.
  const id = useId()
  const fill = (name: string) => `url(#${id}${name})`
  const glad = mood !== 'idle' || wave

  return (
    <motion.svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      animate={BOUNCE[mood]}
      transition={{ duration: mood === 'excited' ? 1 : 0.6 }}
      role="img"
      aria-label="Sówka — przewodnik"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={`${id}body`} x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#dda066" />
          <stop offset="0.55" stopColor="#c07f45" />
          <stop offset="1" stopColor="#9c602f" />
        </linearGradient>
        <linearGradient id={`${id}wing`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9693a" />
          <stop offset="1" stopColor="#74451f" />
        </linearGradient>
        <linearGradient id={`${id}belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6e6" />
          <stop offset="1" stopColor="#fbdcb0" />
        </linearGradient>
        <radialGradient id={`${id}disc`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0.6" stopColor="#fff8ec" />
          <stop offset="1" stopColor="#f9d9ab" />
        </radialGradient>
        <radialGradient id={`${id}iris`} cx="0.5" cy="0.75" r="0.75">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="0.6" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </radialGradient>
        <linearGradient id={`${id}beak`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdba3b" />
          <stop offset="1" stopColor="#ea7a10" />
        </linearGradient>
        <clipPath id={`${id}eyes`}>
          <circle cx="73" cy="84" r="22" />
          <circle cx="127" cy="84" r="22" />
        </clipPath>
      </defs>

      {has('rainbow') && (
        <g data-accessory="rainbow" fill="none" strokeWidth="7.5" opacity="0.9">
          {RAINBOW.map((color, i) => {
            const r = 124 - i * 7
            return <path key={color} d={`M${100 - r} 190V126A${r} ${r} 0 0 1 ${100 + r} 126V190`} stroke={color} />
          })}
        </g>
      )}

      <ellipse cx="100" cy="190" rx="50" ry="7" fill="#0f172a" opacity="0.13" />

      {has('cape') && (
        <g data-accessory="cape" strokeLinejoin="round">
          <path d="M58 104C30 122 14 156 6 184Q20 192 34 184Q50 194 66 186Q83 194 100 186Q117 194 134 186Q150 194 166 184Q180 192 194 184C186 156 170 122 142 104Z" fill="#7c3aed" stroke="#5b21b6" strokeWidth="2" />
          <path d="M44 124C34 142 28 160 24 180M156 124C166 142 172 160 176 180" fill="none" stroke="#a78bfa" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* łapki */}
      {[78, 122].map((x) => (
        <g key={x} fill="#f59422" stroke="#c96a0c" strokeWidth="1.5">
          {TOES.map((dx) => (
            <ellipse key={dx} cx={x + dx} cy="184" rx="5.5" ry="7.5" transform={`rotate(${-dx * 2} ${x + dx} 178)`} />
          ))}
        </g>
      ))}

      {has('boots') && (
        <g data-accessory="boots" stroke="#a16207" strokeWidth="2" strokeLinejoin="round">
          {['', 'matrix(-1 0 0 1 200 0)'].map((side) => (
            <g key={side} transform={side}>
              <path d="M66 166H92V188Q92 193 87 193H62Q54 193 55 186Q57 180 66 179Z" fill="#facc15" />
              <path d="M66 172H92" stroke="#fef08a" strokeWidth="5" />
              <path d="M56 190H91" stroke="#ca8a04" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}

      {has('balloon') && (
        <g data-accessory="balloon" className="owl-balloon">
          <path d="M202 34Q194 70 186 96T170 150" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
          <path d="M198 41L202 32L207 41Z" fill="#e11d48" />
          <path d="M202 34C186 24 178 8 180 -8C182 -24 192 -32 203 -32C215 -32 225 -23 226 -8C227 9 218 25 202 34Z" fill="#fb7185" stroke="#e11d48" strokeWidth="2" />
          <path d="M189 -8Q190 -20 199 -23" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />
        </g>
      )}

      <g className="owl-breathe">
        {/* uszy z pędzelkami */}
        {['', 'matrix(-1 0 0 1 200 0)'].map((side) => (
          <g key={side} transform={side}>
            <path d="M44 78C32 62 26 46 27 33L34 37C27 26 22 16 20 5C34 10 47 15 59 20L57 14C70 20 82 28 92 42Z" fill={fill('body')} />
            <path d="M50 64C41 54 36 44 34 33C48 36 66 40 78 48Z" fill={fill('wing')} />
          </g>
        ))}

        {/* tułów */}
        <path
          d="M100 32C146 32 164 64 164 106C164 152 136 180 100 180C64 180 36 152 36 106C36 64 54 32 100 32Z"
          fill={fill('body')}
        />
        <path d="M62 50C72 40 86 36 100 36C114 36 128 40 138 50C126 45 114 44 100 44C86 44 74 45 62 50Z" fill="#fff" opacity="0.22" />

        {/* brzuszek z piórkami */}
        <path d="M100 110C132 110 146 130 143 148C139 168 120 176 100 176C80 176 61 168 57 148C54 130 68 110 100 110Z" fill={fill('belly')} />
        <path
          d="M72 134q7 8 14 0q7 8 14 0q7 8 14 0q7 8 14 0M79 147q7 8 14 0q7 8 14 0q7 8 14 0M86 160q7 8 14 0q7 8 14 0"
          fill="none"
          stroke="#e5b57c"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* szlara: jasna tarcza wokół oczu */}
        <path d="M100 66C92 50 66 46 50 62C34 80 40 108 62 114C80 119 94 110 100 98C106 110 120 119 138 114C160 108 166 80 150 62C134 46 108 50 100 66Z" fill={fill('disc')} stroke="#e8b67c" strokeWidth="2.5" />
        <path d="M93 44q3 6 7 12q4 -6 7 -12" fill="none" stroke="#8f5a31" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        <ellipse cx="53" cy="106" rx="9" ry="5.5" fill="#fb7185" opacity="0.5" />
        <ellipse cx="147" cy="106" rx="9" ry="5.5" fill="#fb7185" opacity="0.5" />

        {/* oczy */}
        {mood === 'excited' ? (
          <g fill="none" stroke="#3b2413" strokeWidth="6.5" strokeLinecap="round">
            <path d="M57 90Q73 68 89 90" />
            <path d="M111 90Q127 68 143 90" />
          </g>
        ) : (
          <>
            <circle cx="73" cy="84" r="22" fill="#fff" stroke="#8f5a31" strokeWidth="2" />
            <circle cx="127" cy="84" r="22" fill="#fff" stroke="#8f5a31" strokeWidth="2" />
            <g className="owl-look">
              {[75, 125].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="85" r="16" fill={fill('iris')} />
                  <circle cx={x} cy="85" r="10.5" fill="#23160c" />
                  <circle cx={x - 5} cy="79" r="5" fill="#fff" />
                  <circle cx={x + 5} cy="91" r="2.4" fill="#fff" opacity="0.85" />
                </g>
              ))}
            </g>
            <g clipPath={fill('eyes')}>
              <g className="owl-blink">
                <path d="M46 10H154V56Q127 70 100 56Q73 70 46 56Z" fill="#d59a61" stroke="#5b3517" strokeWidth="4.5" transform="translate(0 -6)" />
              </g>
            </g>
          </>
        )}

        {/* dziób; przy radości otwarty */}
        {glad && <path d="M88 101Q100 146 112 101Z" fill="#a3243b" stroke="#c96a0c" strokeWidth="2" strokeLinejoin="round" />}
        <path d="M100 91C108 91 112 97 110 102C108 108 104 112 100 115C96 112 92 108 90 102C88 97 92 91 100 91Z" fill={fill('beak')} stroke="#c96a0c" strokeWidth="1.5" />
        <path d="M96 96Q98 94 101 94" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.75" />

        {has('medal') && (
          <g data-accessory="medal" strokeLinejoin="round">
            <path d="M84 118L95 146H105L116 118Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
            <path d="M96 118L99 144H101L104 118Z" fill="#fff" />
            <circle cx="100" cy="156" r="14" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
            <path d="M100 146.5L102.9 152.4L109.4 153.3L104.7 157.9L105.8 164.4L100 161.3L94.2 164.4L95.3 157.9L90.6 153.3L97.1 152.4Z" fill="#fff7d6" />
          </g>
        )}
        {has('scarf') && (
          <g data-accessory="scarf" stroke="#be123c" strokeWidth="2" strokeLinejoin="round">
            <path d="M66 130L56 168L78 172L84 134Z" fill="#fb7185" />
            <path d="M61 150L82 153M58 160L80 163" stroke="#fff" strokeWidth="4" />
            <path d="M42 112Q100 146 158 112Q164 122 158 130Q100 164 42 130Q36 122 42 112Z" fill="#fb7185" />
            <path d="M64 125L61 139M88 132L87 147M112 132L113 147M136 125L139 139" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}
        {has('glasses') && (
          <g data-accessory="glasses" fill="#dbeafe" fillOpacity="0.12" stroke="#2563eb" strokeWidth="5" strokeLinecap="round">
            <circle cx="73" cy="84" r="25.5" />
            <circle cx="127" cy="84" r="25.5" />
            <path d="M98 80Q100 78 102 80M47.5 80L38 74M152.5 80L162 74" fill="none" />
          </g>
        )}
        {has('hat') && (
          <g data-accessory="hat" stroke="#0369a1" strokeWidth="2" strokeLinejoin="round">
            <path d="M60 46C62 12 84 0 100 0C116 0 138 12 140 46Z" fill="#38bdf8" />
            <path d="M80 42C82 20 90 8 98 1M120 42C118 20 110 8 102 1" fill="none" stroke="#7dd3fc" strokeWidth="5" />
            <rect x="53" y="38" width="94" height="15" rx="7.5" fill="#fbbf24" stroke="#b45309" />
            {!has('crown') && <circle cx="100" cy="-3" r="10" fill="#fb7185" stroke="#be123c" />}
          </g>
        )}
        {has('crown') && (
          <g data-accessory="crown" transform={has('hat') ? 'translate(0 -38)' : undefined} stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M66 46L60 12L82 28L100 4L118 28L140 12L134 46Q100 54 66 46Z" fill="#fbbf24" />
            <path d="M67 38Q100 46 133 38" fill="none" stroke="#fde68a" strokeWidth="4" />
            <circle cx="60" cy="11" r="4.5" fill="#fb7185" />
            <circle cx="100" cy="4" r="5.5" fill="#38bdf8" />
            <circle cx="140" cy="11" r="4.5" fill="#fb7185" />
          </g>
        )}

        {/* skrzydła; obrót wokół barku */}
        <g className={wave ? 'owl-wave' : mood === 'excited' ? 'owl-flap-left' : undefined}>
          <path d="M50 98C32 100 18 124 22 152C23 160 30 161 33 155C34 163 43 163 45 155C48 161 56 158 57 150C62 130 62 108 50 98Z" fill={fill('wing')} />
          <path d="M33 128Q38 134 44 128M31 141Q38 148 47 141" fill="none" stroke="#c98a55" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className={mood === 'excited' ? 'owl-flap-right' : undefined}>
          {has('pencil') && (
            <g data-accessory="pencil" transform="rotate(16 166 130)" stroke="#92400e" strokeWidth="2" strokeLinejoin="round">
              <path d="M158 84H176V148L167 166L158 148Z" fill="#fde7c3" />
              <path d="M158 84H176V146Q171.5 150 167 146Q162.5 150 158 146Z" fill="#fbbf24" />
              <path d="M164 84V147M170 84V147" stroke="#d97706" strokeWidth="1.5" />
              <rect x="158" y="70" width="18" height="14" rx="4" fill="#fb7185" />
              <path d="M163.5 159L167 166L170.5 159Z" fill="#334155" stroke="#334155" />
            </g>
          )}
          <path d="M150 98C168 100 182 124 178 152C177 160 170 161 167 155C166 163 157 163 155 155C152 161 144 158 143 150C138 130 138 108 150 98Z" fill={fill('wing')} />
          <path d="M167 128Q162 134 156 128M169 141Q162 148 153 141" fill="none" stroke="#c98a55" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      {has('book') && (
        <g data-accessory="book" stroke="#5b21b6" strokeWidth="2" strokeLinejoin="round">
          <path d="M-4 154Q18 148 36 160Q54 148 76 154V190Q54 185 36 196Q18 185 -4 190Z" fill="#8b5cf6" />
          <path d="M2 153Q20 148 36 159V190Q20 180 2 184Z" fill="#fffaf0" />
          <path d="M70 153Q52 148 36 159V190Q52 180 70 184Z" fill="#fffaf0" />
          <path d="M9 162Q20 160 29 165M9 171Q20 169 29 174M63 162Q52 160 43 165M63 171Q52 169 43 174" fill="none" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {has('teddy') && (
        <g data-accessory="teddy" stroke="#9a5b2a" strokeWidth="2">
          <ellipse cx="162" cy="193" rx="8" ry="6" fill="#d9975f" />
          <ellipse cx="186" cy="193" rx="8" ry="6" fill="#d9975f" />
          <ellipse cx="174" cy="183" rx="15" ry="14" fill="#d9975f" />
          <ellipse cx="174" cy="185" rx="8.5" ry="8.5" fill="#fbe3c2" stroke="none" />
          <circle cx="160" cy="149" r="6.5" fill="#d9975f" />
          <circle cx="188" cy="149" r="6.5" fill="#d9975f" />
          <circle cx="174" cy="159" r="16" fill="#d9975f" />
          <ellipse cx="174" cy="165" rx="8" ry="6" fill="#fbe3c2" stroke="none" />
          <g fill="#3b2413" stroke="none">
            <circle cx="167.5" cy="157" r="2.2" />
            <circle cx="180.5" cy="157" r="2.2" />
            <ellipse cx="174" cy="162.5" rx="2.8" ry="2" />
          </g>
          <path d="M165 174L174 177L183 174V183L174 179L165 183Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}
    </motion.svg>
  )
}
