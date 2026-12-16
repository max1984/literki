import { describe, it, expect } from 'vitest'
import { pickDistractors, pickNextEntry, scrambleSyllables } from './quiz'
import { WORDS } from './words'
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

describe('scrambleSyllables', () => {
  const seq = (values: number[]) => {
    let i = 0
    return () => values[i++ % values.length]
  }

  it('nigdy nie zostawia słowa o różnych sylabach w poprawnej kolejności — żadne rng tego nie wymusi', () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
      expect(scrambleSyllables(['ko', 'tek'], () => r)).toEqual(['tek', 'ko'])
      expect(scrambleSyllables(['ra', 'kie', 'ta'], () => r)).not.toEqual(['ra', 'kie', 'ta'])
    }
  })

  it('dla każdego słowa z danych układ startowy różni się od docelowego (gdy sylaby nie są identyczne)', () => {
    for (const w of WORDS) {
      for (let k = 0; k < 20; k++) {
        const out = scrambleSyllables(w.syllables)
        expect([...out].sort()).toEqual([...w.syllables].sort())
        if (new Set(w.syllables).size > 1) expect(out).not.toEqual(w.syllables)
      }
    }
  })

  it('zostawia identyczne sylaby bez zmian ("mama") i nie modyfikuje wejścia', () => {
    const input = ['ma', 'ma']
    expect(scrambleSyllables(input, seq([0.3]))).toEqual(['ma', 'ma'])
    const word = ['ra', 'kie', 'ta']
    scrambleSyllables(word, seq([0.1, 0.9]))
    expect(word).toEqual(['ra', 'kie', 'ta'])
  })
})
