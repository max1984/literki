// Czysta logika pisania po śladzie, bez Reacta i bez canvasu: maska litery (piksele
// 0/1), pociągnięcia palcem i ocena. Dzięki temu da się ją przetestować.

export interface Mask {
  width: number
  height: number
  /** 1 = piksel litery. */
  data: Uint8Array
}

export interface Trace {
  mask: Mask
  /** Numer części litery w każdym pikselu (0 = tło). Kropka i kreska to osobne części. */
  parts: Uint8Array
  partSizes: number[]
  covered: Uint8Array
  /** Piksele, w których pobliżu był palec (szerzej niż ślad). */
  reached: Uint8Array
  /** Długość drogi palca po literze i obok niej, w pikselach maski. */
  onPath: number
  offPath: number
  /** Promień śladu i to, o ile palec może wyjść poza literę. */
  radius: number
  tolerance: number
}

/** Tyle każdej części litery trzeba zamalować. */
export const MIN_COVERAGE = 0.8
/** Kropka i kreska nad literą: dziecko robi je jednym stuknięciem, które nie zakrywa całości. */
const MARK_SHARE = 0.35
export const MIN_MARK_COVERAGE = 0.3
/** Większa część drogi obok litery oznacza bazgranie, a nie pisanie. */
export const MAX_STRAY = 0.35
/**
 * Ogonek „ą”, kreska „ł” czy nóżka „R” są złączone z literą i mają tylko 6–15% jej
 * pola, więc sama MIN_COVERAGE przepuszczała „a” zamiast „ą”. Dlatego poza zasięgiem
 * palca (REACH × promień śladu) może zostać najwyżej tyle całej litery.
 */
export const REACH = 1.6
export const MAX_MISSED = 0.04
/** Mniejsze skupiska pikseli to brzegi po rasteryzacji, a nie części litery. */
const MIN_PART = 12

export function createTrace(mask: Mask, radius: number, tolerance: number): Trace {
  const { width, height, data } = mask
  const parts = new Uint8Array(data.length)
  const partSizes: number[] = []
  for (let start = 0; start < data.length; start++) {
    if (!data[start] || parts[start]) continue
    const id = partSizes.length + 1
    const pixels = [start]
    parts[start] = id
    for (let i = 0; i < pixels.length; i++) {
      const x = pixels[i] % width
      const y = Math.floor(pixels[i] / width)
      for (let ny = Math.max(0, y - 1); ny <= Math.min(height - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(width - 1, x + 1); nx++) {
          const n = ny * width + nx
          if (data[n] && !parts[n]) {
            parts[n] = id
            pixels.push(n)
          }
        }
      }
    }
    partSizes.push(pixels.length)
  }
  return { mask, parts, partSizes, covered: new Uint8Array(data.length), reached: new Uint8Array(data.length), onPath: 0, offPath: 0, radius, tolerance }
}

/** Woła `visit` dla pikseli w kole; przerywa, gdy zwróci true. */
function inCircle({ width, height }: Mask, cx: number, cy: number, r: number, visit: (index: number) => boolean | void) {
  for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(height - 1, Math.floor(cy + r)); y++) {
    for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(width - 1, Math.floor(cx + r)); x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r && visit(y * width + x)) return
    }
  }
}

/** Dopisuje odcinek drogi palca (samo dotknięcie: oba końce w tym samym miejscu). Zmienia `trace`. */
export function addStroke(trace: Trace, x0: number, y0: number, x1: number, y1: number): void {
  const length = Math.hypot(x1 - x0, y1 - y0)
  const steps = Math.max(1, Math.ceil(length))
  for (let i = 1; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps
    const y = y0 + ((y1 - y0) * i) / steps
    inCircle(trace.mask, x, y, trace.radius, (p) => {
      trace.covered[p] = 1
    })
    inCircle(trace.mask, x, y, trace.radius * REACH, (p) => {
      trace.reached[p] = 1
    })
    let near = false
    inCircle(trace.mask, x, y, trace.tolerance, (p) => (near = trace.mask.data[p] === 1))
    if (near) trace.onPath += length / steps
    else trace.offPath += length / steps
  }
}

export type TraceResult = 'unfinished' | 'done' | 'scribble'

/** Ile pikseli części o rozmiarze `size` trzeba zamalować. */
function needed({ partSizes }: Trace, size: number): number {
  const total = partSizes.reduce((sum, s) => sum + s, 0)
  return size * (size < total * MARK_SHARE ? MIN_MARK_COVERAGE : MIN_COVERAGE)
}

/** Piksele, których brakuje do całej litery: miejsca, gdzie palca nie było, i niezamalowana reszta części. */
export function missingPixels(trace: Trace): number[] {
  const hit = trace.partSizes.map(() => 0)
  trace.parts.forEach((id, p) => {
    if (id && trace.covered[p]) hit[id - 1]++
  })
  const out: number[] = []
  trace.parts.forEach((id, p) => {
    if (!id || trace.covered[p]) return
    const size = trace.partSizes[id - 1]
    if (!trace.reached[p] || (size >= MIN_PART && hit[id - 1] < needed(trace, size))) out.push(p)
  })
  return out
}

export function evaluate(trace: Trace): TraceResult {
  const hit = trace.partSizes.map(() => 0)
  let missed = 0
  trace.parts.forEach((id, p) => {
    if (id && trace.covered[p]) hit[id - 1]++
    if (id && !trace.reached[p]) missed++
  })
  const total = trace.partSizes.reduce((sum, size) => sum + size, 0)
  const complete =
    trace.partSizes.length > 0 &&
    missed <= MAX_MISSED * total &&
    trace.partSizes.every((size, i) => size < MIN_PART || hit[i] >= needed(trace, size))
  const drawn = trace.onPath + trace.offPath
  const stray = drawn > 0 ? trace.offPath / drawn : 0
  if (complete) return stray <= MAX_STRAY ? 'done' : 'scribble'
  // Długa droga obok litery: nie ma na co czekać, lepiej zacząć od nowa.
  return trace.offPath > trace.mask.width * 1.5 && stray > MAX_STRAY ? 'scribble' : 'unfinished'
}
