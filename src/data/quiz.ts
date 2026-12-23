import { ALPHABET, homophoneGroupOf } from './alphabet'

/**
 * Błędne odpowiedzi dla pytania "usłysz głoskę, wybierz literę".
 * Nigdy nie zawierają poprawnej litery ani żadnej z jej grupy homofonów
 * (np. przy poprawnym "u" nigdy nie zaproponuje "ó" — brzmią identycznie,
 * dziecko nie miałoby szans zgadnąć która). `extraExcluded` pozwala dodatkowo
 * wykluczyć literę widoczną na obrazku pytania (np. przy "ryba" dla litery
 * "y" trzeba wykluczyć "r" — inaczej obrazek podpowiada złą odpowiedź).
 * `from` zawęża wybór, np. do liter, które dziecko już spotyka.
 */
export function pickDistractors(
  correctChar: string,
  count: number,
  rng: () => number = Math.random,
  extraExcluded: string[] = [],
  from: string[] = ALPHABET.map((l) => l.char)
): string[] {
  const excluded = new Set([...homophoneGroupOf(correctChar), ...extraExcluded])
  const available = from.filter((c) => !excluded.has(c))
  const picked: string[] = []
  while (picked.length < count && available.length > 0) {
    const idx = Math.floor(rng() * available.length)
    picked.push(available.splice(idx, 1)[0])
  }
  return picked
}

/** Losowa kolejność (Fisher-Yates), bez zmiany wejścia. */
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.min(Math.floor(rng() * (i + 1)), i)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** `count` różnych losowych elementów. */
export function sample<T>(items: T[], count: number, rng: () => number = Math.random): T[] {
  return shuffle(items, rng).slice(0, count)
}

/**
 * Wybiera kolejny element quizu: nie powtarza niczego z `recent` (chyba że nic
 * innego nie ma) i w 75% przypadków priorytetyzuje element spoza `learnedKeys`,
 * żeby dziecko naturalnie kończyło poziom, zamiast losować po równo wśród już
 * opanowanych rzeczy.
 *
 * `items` są ułożone od najłatwiejszych, a w grze jest naraz tylko `window`
 * pierwszych nieopanowanych: trudne przychodzą, gdy łatwiejsze są opanowane.
 */
export function pickNextEntry<T>(
  items: T[],
  learnedKeys: string[],
  keyOf: (item: T) => string,
  recent: string | string[] = [],
  rng: () => number = Math.random,
  window: number = Infinity
): T {
  const learned = new Set(learnedKeys)
  let upcoming = 0
  const inPlay = items.filter((item) => learned.has(keyOf(item)) || upcoming++ < window)
  const avoid = new Set(typeof recent === 'string' ? [recent] : recent)
  const fresh = inPlay.filter((item) => !avoid.has(keyOf(item)))
  const pool = fresh.length > 0 ? fresh : inPlay
  const unlearned = pool.filter((item) => !learned.has(keyOf(item)))
  const candidates = unlearned.length > 0 && rng() < 0.75 ? unlearned : pool
  const idx = Math.min(Math.floor(rng() * candidates.length), candidates.length - 1)
  return candidates[idx]
}

/**
 * Kafelki do ułożenia wyrazu: jego sylaby i jedna obca, w losowej kolejności.
 * Bez obcej wyraz z dwóch sylab dałoby się ułożyć bez czytania, bo kafelki
 * zawsze stałyby odwrotnie (albo zawsze dobrze).
 */
export function syllableTiles(syllables: string[], all: string[], rng: () => number = Math.random): string[] {
  return shuffle([...syllables, ...sample(all.filter((s) => !syllables.includes(s)), 1, rng)], rng)
}
