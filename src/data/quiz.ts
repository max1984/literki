import { ALPHABET, homophoneGroupOf } from './alphabet'

/**
 * Błędne odpowiedzi dla pytania "usłysz głoskę, wybierz literę".
 * Nigdy nie zawierają poprawnej litery ani żadnej z jej grupy homofonów
 * (np. przy poprawnym "u" nigdy nie zaproponuje "ó" — brzmią identycznie,
 * dziecko nie miałoby szans zgadnąć która). `extraExcluded` pozwala dodatkowo
 * wykluczyć literę widoczną na obrazku pytania (np. przy "ryba" dla litery
 * "y" trzeba wykluczyć "r" — inaczej obrazek podpowiada złą odpowiedź).
 */
export function pickDistractors(
  correctChar: string,
  count: number,
  rng: () => number = Math.random,
  extraExcluded: string[] = []
): string[] {
  const excluded = new Set([...homophoneGroupOf(correctChar), ...extraExcluded])
  const available = ALPHABET.map((l) => l.char).filter((c) => !excluded.has(c))
  const picked: string[] = []
  while (picked.length < count && available.length > 0) {
    const idx = Math.floor(rng() * available.length)
    picked.push(available.splice(idx, 1)[0])
  }
  return picked
}

/**
 * Wybiera kolejny element quizu: nigdy nie powtarza `currentKey` pod rząd
 * (gdy jest więcej niż jeden element do wyboru) i w 75% przypadków
 * priorytetyzuje element spoza `learnedKeys`, żeby dziecko naturalnie
 * kończyło poziom, zamiast losować po równo wśród już opanowanych rzeczy.
 *
 * Pula "nieopanowanych" jest liczona PO wykluczeniu `currentKey` — dzięki
 * temu, gdy jedyny nieopanowany element to właśnie ten, na który dziecko
 * odpowiedziało przed chwilą, funkcja poprawnie spada na pulę opanowanych,
 * a nie zwraca currentKey.
 */
export function pickNextEntry<T>(
  items: T[],
  learnedKeys: string[],
  keyOf: (item: T) => string,
  currentKey?: string,
  rng: () => number = Math.random
): T {
  const pool = items.length > 1 && currentKey !== undefined ? items.filter((item) => keyOf(item) !== currentKey) : items
  const learned = new Set(learnedKeys)
  const unlearned = pool.filter((item) => !learned.has(keyOf(item)))
  const candidates = unlearned.length > 0 && rng() < 0.75 ? unlearned : pool
  const idx = Math.min(Math.floor(rng() * candidates.length), candidates.length - 1)
  return candidates[idx]
}
