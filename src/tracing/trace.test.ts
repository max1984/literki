import { describe, expect, it } from 'vitest'
import { addStroke, createTrace, evaluate, missingPixels, type Mask } from './trace'

/** Litera „i” 100×100: kreska x 45–55, y 40–90, i kropka x 45–55, y 15–25. */
function letterI(): Mask {
  const data = new Uint8Array(100 * 100)
  for (let y = 0; y < 100; y++)
    for (let x = 45; x <= 55; x++) if ((y >= 40 && y <= 90) || (y >= 15 && y <= 25)) data[y * 100 + x] = 1
  return { width: 100, height: 100, data }
}
const start = () => createTrace(letterI(), 7, 5)

describe('pisanie po śladzie', () => {
  it('rozpoznaje kropkę i kreskę jako osobne części', () => {
    expect(start().partSizes).toEqual([11 * 11, 11 * 51])
  })

  it('kreska bez kropki to jeszcze nie „i”, a dotknięcie kropki kończy literę', () => {
    const t = start()
    addStroke(t, 50, 40, 50, 90)
    expect(evaluate(t)).toBe('unfinished')
    addStroke(t, 50, 20, 50, 20)
    expect(evaluate(t)).toBe('done')
  })

  it('pokazuje, czego brakuje: bez kropki tylko kropkę, a po skończeniu nic', () => {
    const t = start()
    addStroke(t, 50, 40, 50, 90)
    const rows = missingPixels(t).map((p) => Math.floor(p / 100))
    expect(rows.length).toBeGreaterThan(50)
    expect(Math.max(...rows)).toBeLessThanOrEqual(25)
    addStroke(t, 50, 20, 50, 20)
    expect(missingPixels(t)).toEqual([])
  })

  it('kierunek i liczba pociągnięć nie mają znaczenia', () => {
    const t = start()
    addStroke(t, 50, 20, 50, 20)
    addStroke(t, 50, 90, 50, 65)
    addStroke(t, 50, 40, 50, 66)
    expect(evaluate(t)).toBe('done')
  })

  it('wybacza dziecięcą, nierówną linię', () => {
    const t = start()
    let [px, py] = [50, 40]
    for (let i = 1; i <= 10; i++) {
      const [x, y] = [50 + (i % 2 ? 4 : -4), 40 + i * 5]
      addStroke(t, px, py, x, y)
      ;[px, py] = [x, y]
    }
    // Kropka stuknięta niecelnie, przy brzegu.
    addStroke(t, 54, 17, 54, 17)
    expect(evaluate(t)).toBe('done')
  })

  it('mały znak złączony z literą (kreska „ł”) też trzeba napisać', () => {
    const data = new Uint8Array(100 * 100)
    for (let y = 10; y <= 90; y++) for (let x = 45; x <= 55; x++) data[y * 100 + x] = 1
    for (let y = 40; y <= 48; y++) for (let x = 56; x <= 68; x++) data[y * 100 + x] = 1
    const t = createTrace({ width: 100, height: 100, data }, 7, 5)
    addStroke(t, 50, 10, 50, 90)
    expect(evaluate(t)).toBe('unfinished')
    addStroke(t, 50, 44, 66, 44)
    expect(evaluate(t)).toBe('done')
  })

  it('zamalowanie całego pola nie zalicza litery', () => {
    const t = start()
    for (let y = 5; y < 100; y += 8) addStroke(t, 2, y, 98, y)
    expect(evaluate(t)).toBe('scribble')
  })

  it('krótkie pudło nie przekreśla próby', () => {
    const t = start()
    addStroke(t, 80, 50, 90, 50)
    expect(evaluate(t)).toBe('unfinished')
  })

  it('pusta maska (brak fontu) nigdy nie jest ukończona', () => {
    const t = createTrace({ width: 10, height: 10, data: new Uint8Array(100) }, 2, 2)
    addStroke(t, 1, 1, 9, 9)
    expect(evaluate(t)).toBe('unfinished')
  })
})
