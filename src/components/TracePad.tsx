import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react'
import { FIELD, fillGlyph, layoutGlyph, rasterize, type Glyph } from '../tracing/glyph'
import { addStroke, createTrace, evaluate, type Trace, type TraceResult } from '../tracing/trace'

type Point = [number, number]

/**
 * Pole z bladą literą, po której dziecko pisze palcem. Po każdym oderwaniu palca
 * ocenia całość i zgłasza `done` albo `scribble` (najwyżej raz; nowa próba to nowy `key`).
 */
export function TracePad({
  char,
  finished,
  onResult,
}: {
  char: string
  finished: boolean
  onResult: (result: Exclude<TraceResult, 'unfinished'>) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glyphRef = useRef<Glyph | null>(null)
  const traceRef = useRef<Trace | null>(null)
  const strokes = useRef<Point[][]>([])
  /** Palec, który pisze. Dłoń oparta na ekranie to inny wskaźnik i jest ignorowana. */
  const pointer = useRef<number | null>(null)
  const reported = useRef(false)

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
    ctx.strokeStyle = finished ? '#16a34a' : '#0284c7'
    ctx.lineWidth = (traceRef.current?.radius ?? 8) * 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const [first, ...rest] of strokes.current) {
      ctx.beginPath()
      ctx.moveTo(...first)
      // Samo dotknięcie też ma zostawić ślad (kropka nad „i”).
      if (rest.length === 0) ctx.lineTo(first[0] + 0.01, first[1])
      for (const p of rest) ctx.lineTo(...p)
      ctx.stroke()
    }
  }
  const redraw = useEffectEvent(draw)

  useEffect(() => {
    let cancelled = false
    const prepare = () => {
      const ctx = canvasRef.current?.getContext('2d')
      if (cancelled || !ctx) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      const glyph = layoutGlyph(ctx, char)
      glyphRef.current = glyph
      traceRef.current = createTrace(rasterize(glyph), glyph.fontSize * 0.075, glyph.fontSize * 0.07)
      redraw()
    }
    // Maska musi powstać z Andiki, a nie z fontu zastępczego, więc najpierw font.
    const fonts = document.fonts
    if (fonts) fonts.load('700 100px Andika', char).then(prepare, prepare)
    else prepare()
    const onResize = () => redraw()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
    }
  }, [char])

  useEffect(() => redraw(), [finished])

  const at = (e: { clientX: number; clientY: number }): Point => {
    const box = canvasRef.current!.getBoundingClientRect()
    return [((e.clientX - box.left) * FIELD) / box.width, ((e.clientY - box.top) * FIELD) / box.height]
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const trace = traceRef.current
    if (finished || reported.current || pointer.current !== null || !trace) return
    pointer.current = e.pointerId
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = at(e)
    strokes.current.push([p])
    addStroke(trace, ...p, ...p)
    draw()
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const trace = traceRef.current
    const stroke = strokes.current.at(-1)
    if (pointer.current !== e.pointerId || !trace || !stroke) return
    const p = at(e)
    addStroke(trace, ...stroke.at(-1)!, ...p)
    stroke.push(p)
    draw()
  }

  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    if (pointer.current !== e.pointerId || !traceRef.current) return
    pointer.current = null
    const result = evaluate(traceRef.current)
    if (result === 'unfinished') return
    reported.current = true
    onResult(result)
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
      className="w-[min(100%,54dvh)] aspect-square rounded-3xl bg-white border-4 border-orange-300 touch-none select-none"
    />
  )
}
