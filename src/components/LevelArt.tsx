import type { ReactNode } from 'react'
import type { Level } from '../data/levels'

const RED = '#e11d48'
const BLUE = '#0369a1'
const GREEN = '#15803d'
const PURPLE = '#7c3aed'
const INK = '#334155'

function Glyph({ x, y, size, color = INK, children }: { x: number; y: number; size: number; color?: string; children: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight="700" textAnchor="middle" fill={color} stroke="none">
      {children}
    </text>
  )
}

/** Drewniany klocek z literą. */
function Block({ x, y, size = 40, turn = 0, color, children }: { x: number; y: number; size?: number; turn?: number; color: string; children: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 40})`}>
      <rect x="-20" y="-17" width="40" height="40" rx="8" fill="#0f172a" opacity="0.18" />
      <rect x="-20" y="-20" width="40" height="40" rx="8" fill={color} />
      <rect x="-15.5" y="-15.5" width="31" height="31" rx="5" fill="#fff8ea" />
      <Glyph x={0} y={9.5} size={27} color={color}>{children}</Glyph>
    </g>
  )
}

const Note = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fill="#fff">
    <ellipse cx="0" cy="0" rx="5.5" ry="4.2" transform="rotate(-18)" />
    <path d="M3.5 -1V-20Q10 -18 13 -10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </g>
)

const Headphones = () => (
  <>
    <Note x={26} y={52} />
    <Note x={128} y={38} />
    <path d="M52 64V54a28 28 0 0 1 56 0v10" fill="none" stroke="#fff8ea" strokeWidth="9" strokeLinecap="round" />
    <path d="M52 64V54a28 28 0 0 1 56 0v10" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    {[44, 100].map((x) => (
      <g key={x}>
        <rect x={x} y="56" width="17" height="32" rx="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
        <rect x={x === 44 ? 55 : 97} y="59" width="9" height="26" rx="4.5" fill="#fff8ea" stroke="#b45309" strokeWidth="1.5" />
      </g>
    ))}
  </>
)

/** Kolega z literą: buzia nad literą, rączki łączą go z sąsiadem. */
const Buddy = ({ x, color, children }: { x: number; color: string; children: string }) => (
  <g>
    <rect x={x - 24} y="20" width="48" height="66" rx="22" fill={color} stroke="#fff8ea" strokeWidth="3" />
    <circle cx={x - 8} cy="37" r="5.5" fill="#fff" />
    <circle cx={x + 8} cy="37" r="5.5" fill="#fff" />
    <circle cx={x - 7} cy="38" r="2.8" fill="#1e293b" />
    <circle cx={x + 7} cy="38" r="2.8" fill="#1e293b" />
    <path d={`M${x - 5} 46Q${x} 51 ${x + 5} 46`} fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
    <Glyph x={x} y={77} size={32} color="#fff">{children}</Glyph>
  </g>
)

const Wagon = ({ x, color, children }: { x: number; color: string; children: string }) => (
  <g>
    <rect x={x} y="40" width="40" height="34" rx="6" fill={color} stroke="#fff8ea" strokeWidth="2.5" />
    <Glyph x={x + 20} y={63} size={21} color="#fff">{children}</Glyph>
    {[10, 30].map((dx) => (
      <circle key={dx} cx={x + dx} cy="78" r="7" fill={INK} stroke="#fff8ea" strokeWidth="2.5" />
    ))}
  </g>
)

const Apple = ({ x, y, size = 1, faded = false }: { x: number; y: number; size?: number; faded?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} opacity={faded ? 0.5 : 1}>
    <path d="M0 -8C-6 -14 -17 -10 -17 2C-17 13 -8 19 0 15C8 19 17 13 17 2C17 -10 6 -14 0 -8Z" fill={RED} stroke="#fff8ea" strokeWidth="2.5" />
    <path d="M0 -8Q0 -14 3 -18" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
    <path d="M3 -13Q9 -20 14 -16Q10 -10 3 -13Z" fill="#4ade80" />
  </g>
)

const Plate = ({ x, children }: { x: number; children: ReactNode }) => (
  <g>
    <circle cx={x} cy="50" r="34" fill="#fff8ea" stroke="#fbcfe8" strokeWidth="4" />
    {children}
  </g>
)

const WORDS = <Headphones />

// Rysunek mówi dziecku, które jeszcze nie czyta, co się robi na poziomie.
const ART: Record<Level, ReactNode> = {
  abc: (
    <>
      <Block x={58} y={68} turn={-4} color={RED}>a</Block>
      <Block x={102} y={68} turn={3} color={BLUE}>b</Block>
      <Block x={79} y={27} turn={-2} color={GREEN}>c</Block>
    </>
  ),
  1: (
    <>
      <path d="M100 66L122 88" stroke="#fff8ea" strokeWidth="15" strokeLinecap="round" />
      <path d="M100 66L122 88" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
      <circle cx="78" cy="44" r="33" fill="#fff8ea" stroke="#b45309" strokeWidth="7" />
      <Glyph x={78} y={59} size={48} color={RED}>a</Glyph>
      <path d="M57 32Q62 22 73 19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <Glyph x={26} y={40} size={26} color="#ffffffb3">m</Glyph>
      <Glyph x={136} y={38} size={26} color="#ffffffb3">o</Glyph>
      <Glyph x={30} y={86} size={26} color="#ffffffb3">t</Glyph>
    </>
  ),
  pisanie: (
    <>
      <rect x="24" y="16" width="82" height="70" rx="8" fill="#fff8ea" transform="rotate(-4 65 51)" />
      <path d="M36 34L94 30M39 74L97 70" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 54C46 40 64 40 64 52S46 66 46 54M64 41V60Q66 68 74 62Q84 44 88 46Q80 62 92 62" fill="none" stroke={BLUE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(93 62) rotate(38)" stroke="#92400e" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 0L-8 -17H8Z" fill="#fde7c3" />
        <path d="M-8 -17H8V-58H-8Z" fill="#fbbf24" />
        <path d="M-2.5 -17V-58M2.5 -17V-58" stroke="#d97706" strokeWidth="1.5" />
        <rect x="-8" y="-70" width="16" height="12" rx="4" fill="#fb7185" />
        <path d="M0 0L-3 -6.5H3Z" fill={INK} stroke={INK} />
      </g>
    </>
  ),
  2: (
    <g stroke="#fff8ea" strokeWidth="3" strokeLinejoin="round">
      <path d="M22 28H72V42a10 10 0 1 1 0 19V78H22Z" fill={RED} />
      <path d="M90 24H140V74H90V60a10 10 0 1 0 0 -19Z" fill={BLUE} transform="rotate(5 115 50)" />
      <Glyph x={47} y={66} size={38} color="#fff">m</Glyph>
      <Glyph x={121} y={65} size={38} color="#fff">a</Glyph>
    </g>
  ),
  3: (
    <>
      <path d="M8 87H152" stroke="#fff8ea" strokeWidth="4" strokeLinecap="round" />
      <circle cx="137" cy="14" r="6" fill="#fff" opacity="0.9" />
      <circle cx="146" cy="7" r="4" fill="#fff" opacity="0.7" />
      <path d="M52 66H60M100 66H108" stroke={INK} strokeWidth="4" />
      <Wagon x={12} color={BLUE}>la</Wagon>
      <Wagon x={60} color={PURPLE}>la</Wagon>
      <path d="M108 74V34H128V48H148V74Z" fill={RED} stroke="#fff8ea" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="112" y="39" width="12" height="11" rx="2" fill="#bae6fd" />
      <path d="M134 48V28H143V48Z" fill={INK} />
      <path d="M131 28H146" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
      {[118, 139].map((x) => (
        <circle key={x} cx={x} cy="78" r="7" fill={INK} stroke="#fff8ea" strokeWidth="2.5" />
      ))}
    </>
  ),
  5: (
    <>
      <path d="M80 4l5 10.5 11.5 1.5-8.5 8 2.2 11.5L80 30l-10.2 5.5L72 24l-8.5-8L75 14.5Z" fill="#fde047" stroke="#d97706" strokeWidth="2" strokeLinejoin="round" />
      <path d="M46 26l3 3M114 26l-3 3M40 40h4M120 40h-4" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 48Q52 40 80 54Q108 40 142 48V88Q108 80 80 94Q52 80 18 88Z" fill={RED} stroke="#fff8ea" strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 44Q54 38 80 52V87Q54 74 24 81Z" fill="#fff8ea" />
      <path d="M136 44Q106 38 80 52V87Q106 74 136 81Z" fill="#ffedd0" />
      <path d="M34 54Q52 51 70 59M34 64Q52 61 70 69M126 54Q108 51 90 59M126 64Q108 61 90 69" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  7: (
    <>
      <path d="M68 62Q80 74 92 62" fill="none" stroke="#fff8ea" strokeWidth="8" strokeLinecap="round" />
      <path d="M34 60Q22 54 20 42M126 60Q138 54 140 42" fill="none" stroke="#fff8ea" strokeWidth="8" strokeLinecap="round" />
      <Buddy x={52} color={BLUE}>s</Buddy>
      <Buddy x={108} color="#b45309">z</Buddy>
    </>
  ),
  zdania: (
    <>
      <path d="M30 12H130a14 14 0 0 1 14 14V58a14 14 0 0 1 -14 14H70L48 92V72H30a14 14 0 0 1 -14 -14V26a14 14 0 0 1 14 -14Z" fill="#fff8ea" />
      <Glyph x={42} y={49} size={20}>Ola</Glyph>
      <Glyph x={81} y={49} size={20}>ma</Glyph>
      <path d="M104 28L110 34H122L128 28V46a12 11 0 0 1 -24 0Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="111.5" cy="43" r="2.2" fill={INK} />
      <circle cx="120.5" cy="43" r="2.2" fill={INK} />
      <path d="M113 49Q116 52 119 49" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  6: (
    <>
      <Block x={56} y={50} size={56} turn={-5} color={BLUE}>A</Block>
      <path d="M116 38C104 28 90 38 92 56C94 72 106 84 116 79C126 84 138 72 140 56C142 38 128 28 116 38Z" fill={RED} stroke="#fff8ea" strokeWidth="2.5" />
      <path d="M116 38Q115 28 121 20" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
      <path d="M121 28Q130 16 140 22Q134 32 121 28Z" fill="#4ade80" stroke={GREEN} strokeWidth="1.5" />
      <path d="M101 50Q102 44 107 43" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  morse: (
    <>
      <Glyph x={50} y={64} size={56} color="#b45309">A</Glyph>
      <circle cx={100} cy={50} r={8} fill="#fff8ea" />
      <rect x={118} y={42} width={30} height={16} rx={8} fill="#fff8ea" />
    </>
  ),
  'morse-quiz': (
    <>
      <circle cx={58} cy={13} r={5} fill="#fff8ea" />
      <rect x={69} y={8} width={20} height={10} rx={5} fill="#fff8ea" />
      <circle cx={100} cy={13} r={5} fill="#fff8ea" />
      <Headphones />
    </>
  ),
  zwierzeta: (
    <>
      <circle cx={80} cy={58} r={32} fill="#fff8ea" />
      <circle cx={52} cy={28} r={13} fill="#fff8ea" />
      <circle cx={108} cy={28} r={13} fill="#fff8ea" />
      <circle cx={67} cy={54} r={5.5} fill="#15803d" />
      <circle cx={93} cy={54} r={5.5} fill="#15803d" />
      <path d="M72 70Q80 78 88 70" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx={80} cy={64} rx={6} ry={4} fill="#15803d" />
    </>
  ),
  kosmos: (
    <>
      <circle cx={30} cy={20} r={3} fill="#fff8ea" />
      <circle cx={132} cy={18} r={2.3} fill="#fff8ea" />
      <circle cx={140} cy={74} r={2.8} fill="#fff8ea" />
      <circle cx={80} cy={54} r={28} fill="#fff8ea" />
      <ellipse cx={80} cy={58} rx={46} ry={11} fill="none" stroke="#fff8ea" strokeWidth="5" transform="rotate(-8 80 58)" />
      <circle cx={70} cy={46} r={5} fill="#4338ca" opacity="0.5" />
      <circle cx={92} cy={62} r={4} fill="#4338ca" opacity="0.5" />
    </>
  ),
  cialo: (
    <>
      <path
        d="M80 82C40 58 34 32 56 22C68 17 78 26 80 34C82 26 92 17 104 22C126 32 120 58 80 82Z"
        fill="#fff8ea"
      />
      <path d="M58 48Q68 36 78 48T98 48" fill="none" stroke="#be185d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  liczenie: (
    <>
      <Block x={36} y={62} turn={-4} color={RED}>1</Block>
      <Block x={80} y={46} turn={2} color={GREEN}>2</Block>
      <Block x={124} y={30} turn={-2} color={PURPLE}>3</Block>
      <path d="M16 90H146" stroke="#fff8ea" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  dodawanie: (
    <>
      <Apple x={30} y={52} size={1.25} />
      <path d="M66 52H90M78 40V64" stroke="#fff8ea" strokeWidth="8" strokeLinecap="round" />
      <Apple x={122} y={30} size={1.05} />
      <Apple x={122} y={72} size={1.05} />
    </>
  ),
  odejmowanie: (
    <>
      <Apple x={28} y={52} size={1.2} />
      <Apple x={74} y={52} size={1.2} />
      <Apple x={126} y={52} size={1.2} faded />
      <path d="M106 30L146 74M146 30L106 74" stroke="#fff8ea" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  mnozenie: (
    <>
      {[30, 80, 130].map((x) => (
        <g key={x}>
          <rect x={x - 21} y="8" width="42" height="84" rx="12" fill="#ffffff33" stroke="#fff8ea" strokeWidth="3" />
          <Apple x={x} y={31} size={0.9} />
          <Apple x={x} y={70} size={0.9} />
        </g>
      ))}
    </>
  ),
  dzielenie: (
    <>
      <Plate x={42}>
        <Apple x={42} y={34} size={0.72} />
        <Apple x={27} y={59} size={0.72} />
        <Apple x={57} y={59} size={0.72} />
      </Plate>
      <Plate x={118}>
        <Apple x={118} y={34} size={0.72} />
        <Apple x={103} y={59} size={0.72} />
        <Apple x={133} y={59} size={0.72} />
      </Plate>
    </>
  ),
  4: WORDS,
  it: WORDS,
  ja: WORDS,
  ko: WORDS,
  'ja-abc': (
    <>
      <path d="M80 4V14M80 86V96" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="80" cy="50" rx="42" ry="34" fill="#fff8ea" />
      <path d="M50 27Q80 35 110 27M50 73Q80 65 110 73" fill="none" stroke="#fca5a5" strokeWidth="2.5" />
      <rect x="62" y="11" width="36" height="8" rx="3" fill={INK} />
      <rect x="62" y="81" width="36" height="8" rx="3" fill={INK} />
      <Glyph x={80} y={65} size={42} color="#b91c1c">あ</Glyph>
    </>
  ),
  'ko-abc': (
    <>
      <path d="M22 26L52 44M138 26L108 44" stroke="#fde7c3" strokeWidth="6" strokeLinecap="round" />
      <circle cx="22" cy="26" r="7" fill={RED} />
      <circle cx="138" cy="26" r="7" fill={RED} />
      <circle cx="80" cy="52" r="39" fill={RED} stroke="#fde047" strokeWidth="4" />
      <circle cx="80" cy="52" r="30" fill="#fff8ea" />
      <Glyph x={80} y={66} size={38} color="#1e40af">가</Glyph>
    </>
  ),
}

/** Ilustracja poziomu na kafelku menu. */
export function LevelArt({ level, className }: { level: Level; className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
      {ART[level]}
    </svg>
  )
}
