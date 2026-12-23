function Cloud({ className }: { className: string }) {
  return (
    <svg className={`absolute ${className}`} viewBox="0 0 140 70">
      <path d="M30 60h78a20 20 0 0 0 4-39.6 28 28 0 0 0-52-8A22 22 0 0 0 27 27.5 16.5 16.5 0 0 0 30 60Z" fill="#fff" />
      <path d="M30 60h78a20 20 0 0 0 19.6-24C120 47 96 50 74 48 52 53 28 52 14.5 46A16.5 16.5 0 0 0 30 60Z" fill="#d5ecfb" />
    </svg>
  )
}

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0L-4 -44H4L6 0Z" fill="#a16b3f" />
    <circle cx="-16" cy="-52" r="22" fill="#5cb667" />
    <circle cx="17" cy="-54" r="21" fill="#4ea85b" />
    <circle cx="0" cy="-74" r="27" fill="#6cc474" />
    <circle cx="-8" cy="-82" r="12" fill="#8ad68e" />
  </g>
)

const Pine = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 0V-18H5V0Z" fill="#8f5a31" />
    <path d="M-30 -14L0 -56L30 -14Z" fill="#3f9d6b" />
    <path d="M-25 -40L0 -80L25 -40Z" fill="#4bae78" />
    <path d="M-18 -66L0 -100L18 -66Z" fill="#5fc08a" />
  </g>
)

const Flower = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0V-16" stroke="#3f9d52" strokeWidth="3" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((turn) => (
      <circle key={turn} cx="0" cy="-26" r="5" fill={color} transform={`rotate(${turn} 0 -20)`} />
    ))}
    <circle cx="0" cy="-20" r="4" fill="#fde047" />
  </g>
)

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30)

/** Łąka w tle wszystkich ekranów. W ćwiczeniach (`calm`) blada i nieruchoma, żeby nie odciągała uwagi. */
export function Scenery({ calm }: { calm: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className={`absolute inset-0 transition-opacity duration-500 ${calm ? 'scenery-calm opacity-45' : ''}`}>
        <svg className="absolute -top-12 -left-12 w-36 sm:-top-14 sm:-left-14 sm:w-72" viewBox="0 0 200 200">
          <g className="sun-rays" stroke="#fcd34d" strokeWidth="9" strokeLinecap="round">
            {RAYS.map((turn) => (
              <path key={turn} d="M100 22V8" transform={`rotate(${turn} 100 100)`} />
            ))}
          </g>
          <circle cx="100" cy="100" r="62" fill="#fde68a" />
          <circle cx="100" cy="100" r="52" fill="#fcd34d" />
        </svg>
        <Cloud className="cloud-slow top-[7%] left-[34%] w-24 sm:w-36 opacity-90" />
        <Cloud className="cloud-fast top-[14%] right-[6%] w-28 sm:w-48" />
        <Cloud className="cloud-slow top-[30%] left-[4%] w-20 sm:w-32 opacity-80 hidden sm:block" />

        <svg className="absolute bottom-0 inset-x-0 w-full h-[34%] max-h-96 overflow-visible" viewBox="0 0 1200 360" preserveAspectRatio="xMidYMax slice">
          <path d="M0 150C160 60 330 70 480 130C640 60 860 40 1200 140V360H0Z" fill="#cdeec0" />
          <Pine x={250} y={96} s={0.7} />
          <Pine x={300} y={98} s={0.9} />
          <Pine x={905} y={92} s={0.9} />
          <Pine x={960} y={100} s={0.7} />
          <Pine x={735} y={94} s={0.6} />
          <path d="M0 230C190 130 420 170 600 220C800 150 1010 140 1200 210V360H0Z" fill="#a9df9b" />
          <Tree x={130} y={186} s={1.1} />
          <Tree x={420} y={182} s={0.95} />
          <Tree x={790} y={176} s={1.05} />
          <Tree x={1080} y={176} s={1.15} />
          <path d="M0 290C240 230 460 300 640 278C840 250 1010 240 1200 290V360H0Z" fill="#85cf7e" />
          <Flower x={90} y={300} color="#fb7185" />
          <Flower x={350} y={304} color="#fff" />
          <Flower x={470} y={322} color="#c4b5fd" />
          <Flower x={560} y={304} color="#fb7185" />
          <Flower x={700} y={308} color="#fff" />
          <Flower x={770} y={288} color="#c4b5fd" />
          <Flower x={1000} y={290} color="#fb7185" />
          <Flower x={1130} y={302} color="#fff" />
        </svg>
      </div>
    </div>
  )
}
