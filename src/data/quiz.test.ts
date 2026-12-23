import { describe, it, expect } from 'vitest'
import { pickDistractors, pickNextEntry, sample, shuffle, syllableTiles } from './quiz'
import { LONG_WORDS, SYLLABLES, WORDS } from './words'
import { ALPHABET } from './alphabet'

/** rng, który zwraca kolejne wartości z kolejki (zamiast losowych) —
 * pozwala dokładnie kontrolować, przez którą ścieżkę przejdzie pickNextEntry. */
function queueRng(values: number[]): () => number {
  let i = 0
  return () => values[Math.min(i++, values.length - 1)]
}

describe('pickDistractors', () => {
  it('zwraca żądaną liczbę unikalnych liter, nigdy poprawnej odpowiedzi', () => {
    const picked = pickDistractors('k', 3)
    expect(picked.length).toBe(3)
    expect(new Set(picked).size).toBe(3)
    expect(picked).not.toContain('k')
  })

  it('nigdy nie proponuje "ó" jako dystraktora dla "u", i odwrotnie', () => {
    for (let i = 0; i < 20; i++) {
      expect(pickDistractors('u', 5)).not.toContain('ó')
      expect(pickDistractors('ó', 5)).not.toContain('u')
    }
  })

  it('każdy zwrócony znak jest realną literą alfabetu', () => {
    const chars = new Set(ALPHABET.map((l) => l.char))
    for (const c of pickDistractors('a', 10)) {
      expect(chars.has(c)).toBe(true)
    }
  })

  it('z deterministycznym rng zawsze daje ten sam wynik (powtarzalność w testach)', () => {
    const rng = () => 0
    expect(pickDistractors('a', 3, rng)).toEqual(pickDistractors('a', 3, rng))
  })

  it('z extraExcluded nigdy nie proponuje litery, którą podpowiada obrazek', () => {
    // Gdy litera nie jest pierwsza w słowie-przykładzie (np. "y" w "ryba"), obrazek
    // sam podpowiada pierwszą literę słowa — ta nie może być dystraktorem.
    for (const entry of ALPHABET) {
      for (const example of entry.examples.filter((e) => e.highlightIndex !== 0)) {
        const firstLetter = example.word[0]
        for (let i = 0; i < 20; i++) {
          expect(pickDistractors(entry.char, 5, Math.random, [firstLetter])).not.toContain(firstLetter)
        }
      }
    }
  })
})

describe('pickNextEntry', () => {
  const items = ['a', 'b', 'c', 'd'].map((key) => ({ key }))
  const keyOf = (item: { key: string }) => item.key

  it('z więcej niż jednym elementem nigdy nie zwraca currentKey', () => {
    for (let i = 0; i < 50; i++) {
      const result = pickNextEntry(items, [], keyOf, 'b', Math.random)
      expect(result.key).not.toBe('b')
    }
  })

  it('z jednym elementem zwraca go, nawet jeśli to currentKey', () => {
    const single = [{ key: 'solo' }]
    const result = pickNextEntry(single, [], keyOf, 'solo', Math.random)
    expect(result.key).toBe('solo')
  })

  it('gdy jedyny nieopanowany element to current, zamiast go zwrócić, wybiera z opanowanych', () => {
    // a, c, d są "opanowane" (learnedKeys) — nieopanowane to tylko "b",
    // ale "b" to currentKey, więc trzeba spaść na pulę opanowanych (a, c, d).
    const learnedKeys = ['a', 'c', 'd']
    for (let i = 0; i < 50; i++) {
      const result = pickNextEntry(items, learnedKeys, keyOf, 'b', Math.random)
      expect(result.key).not.toBe('b')
      expect(learnedKeys).toContain(result.key)
    }
  })

  it('priorytetyzuje nieopanowane elementy, gdy rng wybiera tę ścieżkę (< 0.75)', () => {
    // learned: a, b — nieopanowane: c, d. currentKey wyklucza "c", więc
    // pula nieopanowanych po wykluczeniu current to tylko "d".
    const rng = queueRng([0, 0]) // 0 < 0.75 -> ścieżka "nieopanowane"; idx 0
    const result = pickNextEntry(items, ['a', 'b'], keyOf, 'c', rng)
    expect(result.key).toBe('d')
  })

  it('wraca do całej puli (minus current), gdy rng nie wybiera ścieżki nieopanowanych (>= 0.75)', () => {
    const rng = queueRng([0.9, 0]) // 0.9 >= 0.75 -> pula = wszystko minus current; idx 0
    const result = pickNextEntry(items, ['a'], keyOf, 'b', rng)
    // pula (bez 'b') to a, c, d — idx 0 -> 'a'
    expect(result.key).toBe('a')
  })

  it('gdy wszystko opanowane, losuje równomiernie z elementów innych niż current', () => {
    const allLearned = ['a', 'b', 'c', 'd']
    for (let i = 0; i < 50; i++) {
      const result = pickNextEntry(items, allLearned, keyOf, 'a', Math.random)
      expect(result.key).not.toBe('a')
    }
  })

  it('nie wywala się, gdy learnedKeys zawiera klucze nieobecne w items', () => {
    const result = pickNextEntry(items, ['nieistniejący', 'inny'], keyOf, 'a', Math.random)
    expect(result.key).not.toBe('a')
    expect(items.map(keyOf)).toContain(result.key)
  })

  it('rng bliskie 1 nie wychodzi poza zakres tablicy', () => {
    const rng = queueRng([0.9999, 0.9999])
    const result = pickNextEntry(items, [], keyOf, 'a', rng)
    expect(items.map(keyOf)).toContain(result.key)
  })

  it('bez currentKey (pierwsze pytanie) może zwrócić każdy element', () => {
    const result = pickNextEntry(items, [], keyOf, undefined, Math.random)
    expect(items.map(keyOf)).toContain(result.key)
  })
})

describe('pickNextEntry: od najłatwiejszych', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f']
  const pick = (learned: string[], recent: string[] = []) =>
    new Set(Array.from({ length: 300 }, () => pickNextEntry(items, learned, (x) => x, recent, Math.random, 2)))

  it('na początku w grze są tylko pierwsze elementy okna', () => {
    expect(pick([])).toEqual(new Set(['a', 'b']))
  })

  it('opanowanie jednego wpuszcza następny, a opanowane wracają do powtórki', () => {
    expect(pick(['a'])).toEqual(new Set(['a', 'b', 'c']))
  })

  it('pomija kilka ostatnich pytań, ale nigdy nie zostaje bez pytania', () => {
    expect(pick(['a', 'b'], ['a', 'c'])).toEqual(new Set(['b', 'd']))
    expect(pick([], ['a', 'b'])).toEqual(new Set(['a', 'b']))
  })
})

describe('shuffle i sample', () => {
  it('zachowują elementy i nie zmieniają wejścia', () => {
    const input = [1, 2, 3, 4]
    expect([...shuffle(input)].sort()).toEqual([1, 2, 3, 4])
    expect(input).toEqual([1, 2, 3, 4])
    expect(new Set(sample(input, 3)).size).toBe(3)
    expect(shuffle(input, () => 0.9999)).toHaveLength(4)
  })
})

describe('syllableTiles', () => {
  it('zawsze zawiera wszystkie sylaby wyrazu i dokładnie jedną obcą', () => {
    for (const w of [...WORDS, ...LONG_WORDS]) {
      const tiles = syllableTiles(w.syllables, SYLLABLES)
      const left = [...tiles]
      for (const s of w.syllables) left.splice(left.indexOf(s), 1)
      expect(left, w.word).toHaveLength(1)
      expect(w.syllables, w.word).not.toContain(left[0])
    }
  })

  it('kolejność kafelków niczego nie zdradza: dobra sylaba bywa pierwsza i nie pierwsza', () => {
    const first = new Set(Array.from({ length: 200 }, () => syllableTiles(['ko', 'za'], SYLLABLES)[0] === 'ko'))
    expect(first).toEqual(new Set([true, false]))
  })
})
