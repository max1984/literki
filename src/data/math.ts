import { shuffle } from './quiz'

/** Poziomy matematyki; id jest też kluczem zapisanego postępu. */
export type MathOp = 'liczenie' | 'dodawanie' | 'odejmowanie' | 'mnozenie' | 'dzielenie'

export interface MathFact {
  /** Stały klucz postępu, np. „2+3”. */
  key: string
  op: MathOp
  a: number
  b: number
  answer: number
}

const SIGNS: Record<MathOp, string> = { liczenie: '', dodawanie: '+', odejmowanie: '−', mnozenie: '·', dzielenie: ':' }
const RESULT: Record<MathOp, (a: number, b: number) => number> = {
  liczenie: (a) => a,
  dodawanie: (a, b) => a + b,
  odejmowanie: (a, b) => a - b,
  mnozenie: (a, b) => a * b,
  dzielenie: (a, b) => a / b,
}

const fact = (op: MathOp, a: number, b = 0): MathFact => ({
  key: op === 'liczenie' ? `${a}` : `${a}${SIGNS[op]}${b}`,
  op,
  a,
  b,
  answer: RESULT[op](a, b),
})

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const pairs = (as: number[], bs: number[]) => as.flatMap((a) => bs.map((b) => [a, b] as const))

/** Mnożenie do 30: ile grup po ile. Najwyżej 6 grup, żeby obrazek dało się policzyć. */
const TIMES = pairs(range(2, 6), range(2, 10))
  .filter(([a, b]) => a * b <= 30)
  .sort(([a, b], [c, d]) => a * b - c * d || a - c)

/** Wszystkie działania, na każdym poziomie od najłatwiejszych. */
export const MATH_FACTS: Record<MathOp, MathFact[]> = {
  // Zero dopiero po dziesiątce: „nic tu nie ma” jest trudniejsze niż trzy jabłka.
  liczenie: [...range(1, 10), 0, ...range(11, 20)].map((n) => fact('liczenie', n)),
  dodawanie: pairs(range(1, 10), range(1, 10))
    .sort(([a, b], [c, d]) => a + b - c - d || b - d)
    .map(([a, b]) => fact('dodawanie', a, b)),
  // Do 20, ale zawsze z wynikiem do 10; odejmuje się najwyżej jedną dziesiątkę.
  odejmowanie: pairs(range(2, 20), range(1, 10))
    .filter(([a, b]) => a - b >= 0 && a - b <= 10)
    .sort(([a, b], [c, d]) => a - c || b - d)
    .map(([a, b]) => fact('odejmowanie', a, b)),
  mnozenie: TIMES.map(([a, b]) => fact('mnozenie', a, b)),
  dzielenie: TIMES.map(([groups, each]) => fact('dzielenie', groups * each, groups)),
}

/** Działanie do pokazania, bez wyniku: „2 + 3”. */
export const expression = ({ op, a, b }: MathFact) => (op === 'liczenie' ? '' : `${a} ${SIGNS[op]} ${b}`)

const UNITS = [
  'zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć',
  'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście',
  'osiemnaście', 'dziewiętnaście',
]
const TENS = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści']

/** Liczba słowem (0–49): syntezator nie zgaduje wtedy, jak przeczytać cyfry i znaki. */
export function numberWord(n: number): string {
  if (n < 20) return UNITS[n]
  return n % 10 === 0 ? TENS[n / 10] : `${TENS[Math.floor(n / 10)]} ${UNITS[n % 10]}`
}

const VERBS: Record<MathOp, string> = {
  liczenie: '',
  dodawanie: 'dodać',
  odejmowanie: 'odjąć',
  mnozenie: 'razy',
  dzielenie: 'podzielić przez',
}

/** Pytanie słowami, bez wyniku: „dwa dodać trzy”. */
export const question = ({ op, a, b }: MathFact) =>
  op === 'liczenie' ? 'Ile tu jest?' : `${numberWord(a)} ${VERBS[op]} ${numberWord(b)}`

/** Całe działanie słowami: „dwa dodać trzy to pięć”. */
export const solution = (f: MathFact) =>
  f.op === 'liczenie' ? numberWord(f.answer) : `${question(f)} to ${numberWord(f.answer)}`

/** Co się dzieje na obrazku w pokazie, zanim padnie działanie. */
export function story({ op, a, b }: MathFact): string {
  const [first, second] = [numberWord(a), numberWord(b)]
  return {
    liczenie: a === 0 ? 'Nic tu nie ma.' : 'Liczymy!',
    dodawanie: `Mamy ${first}. Dokładamy ${second}.`,
    odejmowanie: `Mamy ${first}. Zabieramy ${second}.`,
    mnozenie: `${first} razy po ${second}.`,
    dzielenie: `Mamy ${first}. Dzielimy po równo na ${second}.`,
  }[op]
}

/** Liczenie na głos: „jeden, dwa, trzy”. */
export const countAloud = (n: number) => (n === 0 ? 'zero' : range(1, n).map(numberWord).join(', '))

/** Bliskie pomyłki: o jeden, dwa, trzy, a przy mnożeniu także o grupę albo dodanie zamiast mnożenia. */
function likelyMistakes({ op, a, b, answer }: MathFact): number[] {
  const near = [1, 2, 3].flatMap((d) => [answer - d, answer + d])
  return op === 'mnozenie' ? [...near, a + b, answer - b, answer + b, answer - a, answer + a] : near
}

/**
 * Cztery różne liczby w losowej kolejności. Najpierw losuje się, ile z nich ma być mniejszych
 * od wyniku: inaczej wynik stałby zawsze w środku i dałoby się go zgadnąć bez liczenia.
 */
export function answerOptions(f: MathFact, rng: () => number = Math.random): number[] {
  // Zero jako odpowiedź tylko tam, gdzie bywa wynikiem.
  const min = f.op === 'odejmowanie' || f.answer === 0 ? 0 : 1
  const wrong = shuffle([...new Set(likelyMistakes(f))].filter((n) => n >= min && n !== f.answer), rng)
  const smaller = wrong.filter((n) => n < f.answer).slice(0, Math.floor(rng() * 4))
  const larger = wrong.filter((n) => n > f.answer).slice(0, 3 - smaller.length)
  return shuffle([f.answer, ...smaller, ...larger], rng)
}

/** Rzeczy do liczenia, każda wyraźna także w małym rozmiarze. */
export const COUNTABLES = ['🍎', '⚽', '⭐', '🐟', '🚗', '🌸', '🦋', '🍪', '🍓', '🐥']

/** Grupy na obrazku. Liczenie i odejmowanie: pełne dziesiątki i reszta. */
export function pictureGroups({ op, a, b, answer }: MathFact): number[] {
  if (op === 'dodawanie') return [a, b]
  if (op === 'mnozenie') return Array<number>(a).fill(b)
  if (op === 'dzielenie') return Array<number>(b).fill(answer)
  return a > 10 ? [10, a - 10] : [a]
}
