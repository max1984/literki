import { beforeEach, describe, expect, it } from 'vitest'
import type { Level } from '../data/levels'
import { levelCounts, nextLevel, onPath, starCount } from './counts'
import { useProgress } from './progress'

const initial = useProgress.getInitialState()
const state = () => useProgress.getState()
beforeEach(() => useProgress.setState(initial, true))

describe('levelCounts', () => {
  it('nie liczy rzeczy wycofanych z apki, choć zostają w zapisie', () => {
    useProgress.setState({ learnedReadingWords: ['kot', 'syrenka'], learnedForeignWords: { it: ['gatto'] } })
    const counts = levelCounts(state())
    expect(counts[5].learned).toBe(1)
    expect(counts.it.learned).toBe(1)
    expect(state().learnedReadingWords).toContain('syrenka')
  })

  it('ciekawostki nie są na drodze „Graj” — to tylko oglądane, jak alfabety „po kolei”', () => {
    expect(onPath('zwierzeta')).toBe(false)
    expect(onPath('kosmos')).toBe(false)
    expect(onPath('cialo')).toBe(false)
  })

  it('każdy poziom ma się czego uczyć', () => {
    // Ciekawostki to niewielka, ręcznie zweryfikowana lista (nie słownik słówek), stąd niższy próg.
    const FACT_TOPICS: Level[] = ['zwierzeta', 'kosmos', 'cialo']
    for (const [level, { total }] of Object.entries(levelCounts(state()))) {
      expect(total).toBeGreaterThan(FACT_TOPICS.includes(level as Level) ? 5 : 20)
    }
  })
})

describe('starCount', () => {
  it('rośnie przy pierwszym trafieniu i drugi raz przy nauczeniu', () => {
    expect(starCount(state())).toBe(0)
    state().markFirstHit('letters', 'a')
    expect(starCount(state())).toBe(1)
    state().markLetter('a')
    expect(starCount(state())).toBe(2)
  })
})

describe('nextLevel („Graj”)', () => {
  const total = levelCounts(initial)
  const counts = (learned: Partial<Record<Level, number>>) =>
    Object.fromEntries(Object.entries(total).map(([l, c]) => [l, { ...c, learned: learned[l as Level] ?? 0 }])) as typeof total

  it('zaczyna od liter, a zaraz po nich daje pisanie', () => {
    expect(nextLevel(counts({}))).toBe(1)
    expect(nextLevel(counts({ 1: 2 }), 1)).toBe('pisanie')
    expect(nextLevel(counts({ 1: 2 }), 'pisanie')).toBe(1)
  })

  it('do sylab prowadzi po kilku literach, a nie po całym alfabecie', () => {
    expect(nextLevel(counts({ 1: 6, pisanie: 4 }))).toBe(2)
  })

  it('dla urozmaicenia nie wybiega przed to, co dziecko umie', () => {
    // Napisane 4 litery i runda „Liter”, z której nic nie jest jeszcze nauczone.
    expect(nextLevel(counts({ pisanie: 4 }), 1)).toBe('pisanie')
    // Po rundzie sylab wracają litery albo pisanie, a nie wyrazy.
    expect([1, 'pisanie']).toContain(nextLevel(counts({ 1: 6, pisanie: 4 }), 2))
    // Gdy pisanie jest skończone, lepiej powtórzyć to samo niż dać za trudne.
    expect(nextLevel(counts({ pisanie: 64 }), 1)).toBe(1)
  })

  it('prowadzi przez wszystkie polskie quizy do końca, bez powtórek pod rząd, póki zostało pisanie', () => {
    const done: Partial<Record<Level, number>> = {}
    let last: Level | undefined
    const visited = new Set<Level>()
    for (let i = 0; i < 400; i++) {
      const level = nextLevel(counts(done), last)
      if (level === last) expect(done.pisanie, `${i}: ${level}`).toBe(total.pisanie.total)
      visited.add(level)
      done[level] = Math.min(total[level].total, (done[level] ?? 0) + 4)
      last = level
    }
    expect(visited).toEqual(new Set([1, 2, 3, 5, 7, 'zdania', 'pisanie']))
    for (const l of [1, 2, 3, 7, 'zdania', 'pisanie'] as Level[]) expect(done[l], String(l)).toBe(total[l].total)
  })
})
