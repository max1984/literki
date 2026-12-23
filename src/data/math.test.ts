import { describe, expect, it } from 'vitest'
import { MATH_FACTS, answerOptions, countAloud, expression, numberWord, pictureGroups, question, solution, story, type MathOp } from './math'

const OPS = Object.keys(MATH_FACTS) as MathOp[]
const all = OPS.flatMap((op) => MATH_FACTS[op])
const find = (op: MathOp, key: string) => MATH_FACTS[op].find((f) => f.key === key)!

describe('działania', () => {
  it('klucze są różne, a wyniki całkowite i nieujemne', () => {
    for (const op of OPS) expect(new Set(MATH_FACTS[op].map((f) => f.key)).size, op).toBe(MATH_FACTS[op].length)
    for (const f of all) expect(Number.isInteger(f.answer) && f.answer >= 0, f.key).toBe(true)
  })

  it('zaczynają się od najłatwiejszych', () => {
    expect(OPS.map((op) => MATH_FACTS[op][0].key)).toEqual(['1', '1+1', '2−1', '2·2', '4:2'])
    const sums = MATH_FACTS.dodawanie.map((f) => f.answer)
    expect(sums).toEqual([...sums].sort((a, b) => a - b))
  })

  it('mieszczą się w zakresie: do 20, a mnożenie i dzielenie do 30', () => {
    for (const f of [...MATH_FACTS.dodawanie, ...MATH_FACTS.odejmowanie]) expect(Math.max(f.a, f.answer)).toBeLessThanOrEqual(20)
    for (const f of [...MATH_FACTS.mnozenie, ...MATH_FACTS.dzielenie]) expect(Math.max(f.a, f.answer)).toBeLessThanOrEqual(30)
  })

  it('obrazek pokazuje dokładnie tyle rzeczy, ile trzeba', () => {
    const count = (f: (typeof all)[number]) => pictureGroups(f).reduce((s, n) => s + n, 0)
    for (const f of all) expect(count(f), f.key).toBe(f.op === 'odejmowanie' || f.op === 'dzielenie' ? f.a : f.answer)
    expect(pictureGroups(find('mnozenie', '3·2'))).toEqual([2, 2, 2])
    expect(pictureGroups(find('dzielenie', '6:2'))).toEqual([3, 3])
  })
})

describe('odpowiedzi', () => {
  it('cztery różne liczby, bez ujemnych, z wynikiem', () => {
    for (const f of all)
      for (let i = 0; i < 20; i++) {
        const options = answerOptions(f)
        expect(new Set(options).size, f.key).toBe(4)
        expect(options, f.key).toContain(f.answer)
        expect(Math.min(...options), f.key).toBeGreaterThanOrEqual(0)
      }
  })

  it('wyniku nie da się zgadnąć po wielkości: bywa najmniejszy, środkowy i największy', () => {
    for (const op of OPS) {
      const places = [0, 0, 0, 0]
      for (const f of MATH_FACTS[op])
        for (let i = 0; i < 20; i++) places[answerOptions(f).filter((n) => n < f.answer).length]++
      const rounds = MATH_FACTS[op].length * 20
      for (const n of places) expect(n / rounds, op).toBeLessThan(0.6)
      expect(places.every((n) => n > 0), op).toBe(true)
    }
  })
})

describe('słowa lektora', () => {
  it('liczby', () => {
    expect([0, 5, 12, 19, 20, 21, 30, 36].map(numberWord)).toEqual([
      'zero', 'pięć', 'dwanaście', 'dziewiętnaście', 'dwadzieścia', 'dwadzieścia jeden', 'trzydzieści', 'trzydzieści sześć',
    ])
    expect(countAloud(3)).toBe('jeden, dwa, trzy')
  })

  it('działania', () => {
    expect(solution(find('dodawanie', '2+3'))).toBe('dwa dodać trzy to pięć')
    expect(solution(find('odejmowanie', '5−2'))).toBe('pięć odjąć dwa to trzy')
    expect(solution(find('mnozenie', '3·4'))).toBe('trzy razy cztery to dwanaście')
    expect(solution(find('dzielenie', '12:3'))).toBe('dwanaście podzielić przez trzy to cztery')
    expect(expression(find('dzielenie', '12:3'))).toBe('12 : 3')
  })

  it('każda liczba, którą trzeba powiedzieć, ma swoje słowo, a pytanie nie zdradza wyniku liczenia', () => {
    for (const f of all) {
      for (const text of [question(f), solution(f), story(f), ...answerOptions(f).map(numberWord)]) expect(text, f.key).not.toMatch(/undefined|\d/)
    }
    for (const f of MATH_FACTS.liczenie) expect(question(f)).toBe('Ile tu jest?')
  })
})
