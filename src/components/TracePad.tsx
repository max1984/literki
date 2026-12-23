import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react'
import { FIELD, fillGlyph, layoutGlyph, rasterize, type Glyph } from '../tracing/glyph'
import { demoAt, nextStroke, strokesOf, strokeUpTo, type Point, type Stroke } from '../tracing/strokes'
import { addStroke, createTrace, evaluate, missingPixels, type Trace, type TraceResult } from '../tracing/trace'

/** Dotknięcie, które przesunie się o tyle, pisze. Oparta dłoń stoi w miejscu. */
const PEN_MOVE = FIELD * 0.03
/** Po tylu ms bez pisania niedokończona litera pokazuje, czego brakuje. */
export const UNFINISHED_HINT = 3000
/** Pokaz pisania rusza, gdy dziecko zdąży zobaczyć literę. */
const DEMO_DELAY = 700
const GUIDE = '#16a34a'

/**
 * Pole z bladą literą, po której dziecko pisze palcem. Najpierw pokazuje, jak się ją pisze (dotknięcie
 * przerywa pokaz), potem zielona kropka ze strzałką wskazuje początek następnej kreski. Po każdym oderwaniu palca
 * ocenia całość i zgłasza `done` albo `scribble` (najwyżej raz; nowa próba to nowy `key`).
 */
export function TracePad({
  char,
  finished,
  onResult,
  onUnfinished,
}: {
  char: string
  finished: boolean
  onResult: (result: Exclude<TraceResult, 'unfinished'>) => void
  /** Dziecko przestało pisać, a litera jest niedokończona. */
  onUnfinished: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glyphRef = useRef<Glyph | null>(null)
  const traceRef = useRef<Trace | null>(null)
  const strokes = useRef<Point[][]>([])
  /** Wszystkie dotknięcia na polu. `resting`: było na ekranie, gdy pisał kto inny, więc to dłoń. */
  const touches = useRef(new Map<number, { start: Point; resting: boolean }>())
  /** Dotknięcie, które pisze: pierwsze, które się ruszyło. */
  const pen = useRef<number | null>(null)
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hinting = useRef(false)
  const reported = useRef(false)
  const touched = useRef(false)
  const guide = useRef<Stroke[]>([])
  /** Ile sekund trwa pokaz pisania; `null`, gdy go nie ma. */
  const demo = useRef<number | null>(null)

  const draw = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const glyph = glyphRef.current
    if (!canvas || !ctx || !glyph) return
    const size = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1))
    if (canvas.width !== size) canvas.width = canvas.height = size
    ctx.setTransform(size / FIELD, 0, 0, size / FIELD, 0, 0)
    ctx.clearRect(0, 0, FIELD, FIELD)
    fillGlyph(ctx, glyph, '#cbd5e1')
    const trace = traceRef.current
    if (hinting.current && trace) {
      ctx.fillStyle = '#f59e0b'
      const { width } = trace.mask
      for (const p of missingPixels(trace)) ctx.fillRect(p % width, Math.floor(p / width), 1.1, 1.1)
    }
    const radius = trace?.radius ?? 8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const line = ([first, ...rest]: Stroke) => {
      ctx.beginPath()
      ctx.moveTo(...first)
      // Samo dotknięcie też ma zostawić ślad (kropka nad „i”).
      if (rest.length === 0) ctx.lineTo(first[0] + 0.01, first[1])
      for (const p of rest) ctx.lineTo(...p)
      ctx.stroke()
    }
    const dot = ([x, y]: Point, r: number) => {
      ctx.fillStyle = GUIDE
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 2 * Math.PI)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    const shown = demo.current === null ? null : demoAt(guide.current, demo.current)
    if (shown) {
      ctx.strokeStyle = '#86efac'
      ctx.lineWidth = radius
      shown.drawn.forEach(line)
      dot(shown.tip, radius)
    }
    ctx.strokeStyle = finished ? GUIDE : '#0284c7'
    ctx.lineWidth = radius * 2
    strokes.current.forEach(line)
    // Gdzie zacząć następną kreskę i w którą stronę.
    const next = trace && !shown && !finished && pen.current === null && nextStroke(trace, guide.current)
    if (next) {
      ctx.strokeStyle = GUIDE
      ctx.lineWidth = radius * 0.4
      const lead = strokeUpTo(next, radius * 2.6)
      if (lead.length > 1) {
        line(lead)
        const [x, y] = lead.at(-1)!
        const [fx, fy] = strokeUpTo(next, radius * 1.8).at(-1)!
        const angle = Math.atan2(y - fy, x - fx)
        const wing = (turn: number): Point => [x - Math.cos(angle + turn) * radius * 0.8, y - Math.sin(angle + turn) * radius * 0.8]
        line([wing(0.6), [x, y], wing(-0.6)])
      }
      dot(next[0], radius * 0.7)
    }
  }
  const redraw = useEffectEvent(draw)

  useEffect(() => {
    let cancelled = false
    let frame = 0
    let delay: ReturnType<typeof setTimeout> | undefined
    const prepare = () => {
      const ctx = canvasRef.current?.getContext('2d')
      if (cancelled || !ctx) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      const glyph = layoutGlyph(ctx, char)
      glyphRef.current = glyph
      traceRef.current = createTrace(rasterize(glyph), glyph.fontSize * 0.075, glyph.fontSize * 0.07)
      guide.current = strokesOf(glyph)
      redraw()
      if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) delay = setTimeout(startDemo, DEMO_DELAY)
    }
    const startDemo = () => {
      if (touched.current) return
      const start = performance.now()
      const step = () => {
        // Dotknięcie kończy pokaz (`down`).
        if (demo.current === null) return
        const seconds = Math.max(0, performance.now() - start) / 1000
        demo.current = demoAt(guide.current, seconds) ? seconds : null
        redraw()
        frame = requestAnimationFrame(step)
      }
      demo.current = 0
      step()
    }
    // Maska musi powstać z Andiki, a nie z fontu zastępczego, więc najpierw font.
    const fonts = document.fonts
    if (fonts) fonts.load('700 100px Andika', char).then(prepare, prepare)
    else prepare()
    const onResize = () => redraw()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      clearTimeout(delay)
      cancelAnimationFrame(frame)
      demo.current = null
      window.removeEventListener('resize', onResize)
    }
  }, [char])

  useEffect(() => redraw(), [finished])
  useEffect(() => () => clearTimeout(hintTimer.current), [])

  const at = (e: { clientX: number; clientY: number }): Point => {
    const box = canvasRef.current!.getBoundingClientRect()
    return [((e.clientX - box.left) * FIELD) / box.width, ((e.clientY - box.top) * FIELD) / box.height]
  }

  const begin = (start: Point) => {
    clearTimeout(hintTimer.current)
    hinting.current = false
    strokes.current.push([start])
    addStroke(traceRef.current!, ...start, ...start)
  }

  const judge = () => {
    const result = evaluate(traceRef.current!)
    if (result !== 'unfinished') {
      reported.current = true
      onResult(result)
      return
    }
    draw()
    hintTimer.current = setTimeout(() => {
      hinting.current = true
      draw()
      onUnfinished()
    }, UNFINISHED_HINT)
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (finished || reported.current || !traceRef.current) return
    touched.current = true
    if (demo.current !== null) {
      demo.current = null
      draw()
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    touches.current.set(e.pointerId, { start: at(e), resting: pen.current !== null })
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const trace = traceRef.current
    const touch = touches.current.get(e.pointerId)
    if (!trace || !touch || touch.resting || reported.current) return
    const p = at(e)
    if (pen.current === null) {
      if (Math.hypot(p[0] - touch.start[0], p[1] - touch.start[1]) < PEN_MOVE) return
      pen.current = e.pointerId
      for (const [id, other] of touches.current) if (id !== e.pointerId) other.resting = true
      begin(touch.start)
    }
    if (pen.current !== e.pointerId) return
    const stroke = strokes.current.at(-1)!
    addStroke(trace, ...stroke.at(-1)!, ...p)
    stroke.push(p)
    draw()
  }

  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const touch = touches.current.get(e.pointerId)
    touches.current.delete(e.pointerId)
    if (!touch || reported.current || !traceRef.current) return
    if (pen.current === e.pointerId) {
      pen.current = null
      judge()
    } else if (!touch.resting && pen.current === null && e.type !== 'pointercancel') {
      // Samo stuknięcie: kropka albo kreska nad literą.
      for (const other of touches.current.values()) other.resting = true
      begin(touch.start)
      judge()
    }
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label={`Pole do pisania litery ${char}`}
      className="w-[min(100%,54dvh)] tall:w-[min(100%,62dvh)] aspect-square rounded-3xl bg-white border-4 border-orange-300 touch-none select-none"
    />
  )
}
