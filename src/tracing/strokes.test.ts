import { describe, expect, it } from 'vitest'
import { ALPHABET } from '../data/alphabet'
import { demoAt, nextStroke, strokesOf, type Stroke } from './strokes'
import { addStroke, createTrace, type Trace } from './trace'

// y rośnie w dół, jak na ekranie.
const strokes = (char: string) => strokesOf({ char, font: '', x: 0, y: 100, fontSize: 100 })
const end = (stroke: Stroke) => stroke.at(-1)!
/** Dodatnie: zgodnie z ruchem wskazówek zegara. */
const turn = (stroke: Stroke) =>
  stroke.reduce((sum, [x, y], i) => {
    const [nx, ny] = stroke[(i + 1) % stroke.length]
    return sum + x * ny - nx * y
  }, 0)

const LETTERS = ALPHABET.flatMap((l) => [l.char, l.upper])

describe('kolejność i kierunek kresek', () => {
  it('każda z 64 liter ma kreski, a wszystkie punkty leżą w jej okolicy', () => {
    expect(LETTERS).toHaveLength(64)
    for (const char of LETTERS) {
      expect(strokes(char).length, char).toBeGreaterThan(0)
      for (const [x, y] of strokes(char).flat()) {
        expect(x > -15 && x < 100, `${char}: x ${x}`).toBe(true)
        expect(y > -5 && y < 130, `${char}: y ${y}`).toBe(true)
      }
    }
  })

  it('laski idą z góry na dół i są pierwsze', () => {
    for (const char of 'bfhijklłmnńprtuBDEĘFHIJKLŁMNŃPRTU') {
      const [first] = strokes(char)
      expect(Math.max(...first.map((p) => p[1])) - first[0][1], char).toBeGreaterThan(30)
    }
  })

  it('poprzeczki idą od lewej do prawej', () => {
    const bars: [string, number[]][] = [['f', [1]], ['t', [1]], ['ł', [1]], ['A', [2]], ['Ą', [2]], ['E', [1, 2, 3]], ['Ę', [1, 2, 3]], ['F', [1, 2]], ['H', [2]], ['I', [1, 2]], ['Ł', [1]], ['T', [1]]]
    for (const [char, list] of bars) for (const i of list) expect(end(strokes(char)[i])[0] - strokes(char)[i][0][0], char).toBeGreaterThan(20)
  })

  it('okrągłe litery kręcą w lewo, a brzuszki przy lasce w prawo', () => {
    for (const char of 'aącćdeęgoóCĆGOÓ') expect(turn(strokes(char)[0]), char).toBeLessThan(0)
    for (const char of 'bp') expect(turn(strokes(char)[0]), char).toBeGreaterThan(0)
    for (const char of 'BDPR') expect(turn(strokes(char)[1]), char).toBeGreaterThan(0)
  })

  it('kreska, kropka i ogonek przychodzą na końcu', () => {
    for (const char of 'ćńóśźĆŃÓŚŹ') {
      const last = strokes(char).at(-1)!
      expect(end(last)[1], char).toBeGreaterThan(last[0][1])
      expect(end(last)[0], char).toBeLessThan(last[0][0])
    }
    for (const char of 'ijżŻ') expect(strokes(char).at(-1), char).toHaveLength(1)
    for (const char of 'ąęĄĘ') expect(end(strokes(char).at(-1)!)[1], char).toBeGreaterThan(100)
  })
})

describe('która kreska teraz', () => {
  // Litera „t”: laska i krótka poprzeczka, którą laska w większości zakrywa.
  const stem: Stroke = [[50, 10], [50, 90]]
  const bar: Stroke = [[35, 40], [65, 40]]
  const letter = [stem, bar]
  const start = () => createTrace({ width: 100, height: 100, data: new Uint8Array(100 * 100).fill(1) }, 7, 5)
  const write = (t: Trace, [from, to]: Stroke) => addStroke(t, ...from, ...to)

  it('po napisanej kresce wskazuje następną, a po wszystkich żadnej', () => {
    const t = start()
    expect(nextStroke(t, letter)).toBe(stem)
    write(t, stem)
    expect(nextStroke(t, letter)).toBe(bar)
    write(t, bar)
    expect(nextStroke(t, letter)).toBeUndefined()
  })

  it('inna kolejność i pisanie na raty niczego nie psują', () => {
    const t = start()
    write(t, bar)
    expect(nextStroke(t, letter)).toBe(stem)
    write(t, [[50, 90], [50, 50]])
    expect(nextStroke(t, letter)).toBe(stem)
    write(t, [[50, 50], [50, 10]])
    expect(nextStroke(t, letter)).toBeUndefined()
  })

  it('kropka też czeka na swoją kolej', () => {
    const t = start()
    const dot: Stroke = [[50, 5]]
    const i: Stroke[] = [[[50, 40], [50, 90]], dot]
    write(t, i[0])
    expect(nextStroke(t, i)).toBe(dot)
    addStroke(t, 50, 5, 50, 5)
    expect(nextStroke(t, i)).toBeUndefined()
  })

  it('pokaz rysuje kreski po kolei i się kończy', () => {
    expect(demoAt(letter, 0)?.tip).toEqual([50, 10])
    const first = demoAt(letter, 0.4)!
    expect(first.drawn).toHaveLength(1)
    expect(first.tip[1]).toBeGreaterThan(10)
    const second = demoAt(letter, 1.4)!
    expect(second.drawn[0]).toEqual(stem)
    expect(second.tip[0]).toBeGreaterThan(35)
    expect(demoAt(letter, 10)).toBeNull()
    expect(demoAt([], 0)).toBeNull()
  })
})
