import type { Mask } from './trace'

/** Bok pola w jednostkach maski; canvas na ekranie jest tylko przeskalowany. */
export const FIELD = 200
const FONT = (size: number) => `700 ${size}px Andika, sans-serif`

export interface Glyph {
  char: string
  font: string
  x: number
  y: number
  fontSize: number
}

/** Położenie litery: możliwie duża, na środku pola, z miejscem na palec dookoła. */
export function layoutGlyph(ctx: CanvasRenderingContext2D, char: string): Glyph {
  ctx.font = FONT(100)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const m = ctx.measureText(char)
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  // Górny limit, żeby kreska „i” albo „l” nie była grubsza niż w innych literach.
  const fontSize = Math.min((FIELD * 0.8 * 100) / width, (FIELD * 0.8 * 100) / height, FIELD * 1.05)
  const k = fontSize / 100
  return {
    char,
    font: FONT(fontSize),
    fontSize,
    x: (FIELD - width * k) / 2 + m.actualBoundingBoxLeft * k,
    y: (FIELD - height * k) / 2 + m.actualBoundingBoxAscent * k,
  }
}

export function fillGlyph(ctx: CanvasRenderingContext2D, glyph: Glyph, color: string): void {
  ctx.font = glyph.font
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.fillText(glyph.char, glyph.x, glyph.y)
}

export function rasterize(glyph: Glyph): Mask {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = FIELD
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  fillGlyph(ctx, glyph, '#000')
  const rgba = ctx.getImageData(0, 0, FIELD, FIELD).data
  return { width: FIELD, height: FIELD, data: Uint8Array.from({ length: FIELD * FIELD }, (_, i) => (rgba[i * 4 + 3] > 127 ? 1 : 0)) }
}
