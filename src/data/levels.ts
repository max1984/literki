import type { FactTopic } from './facts'
import { FOREIGN_LANGUAGES } from './languages'
import type { MathOp } from './math'

/** Identyfikator ekranu ćwiczenia (liczby: poziomy polskie i angielskie, kody: kolejne języki). */
export type Level =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7
  | 'it' | 'ja' | 'ko' | 'ja-abc' | 'ko-abc' | 'abc' | 'zdania' | 'pisanie' | MathOp
  | 'morse' | 'morse-quiz' | FactTopic

export interface LevelCard {
  id: Level
  label: string
  subtitle: string
  color: string
  shadow: string
}

export interface Section {
  name: string
  flag: string
  levels: LevelCard[]
}

// Poziomy pogrupowane według języka (i matematyka), w kolejności nauki. Numer poziomu liczy się
// w obrębie działu; `id` to tylko stały identyfikator ekranu i zapisanego postępu.
export const SECTIONS: Section[] = [
  {
    name: 'Polski',
    flag: '🇵🇱',
    levels: [
      { id: 'abc', label: 'Alfabet', subtitle: 'Litery po kolei: a jak auto', color: '#0e7490', shadow: '#164e63' },
      { id: 1, label: 'Litery', subtitle: 'Posłuchaj i znajdź literę', color: 'var(--color-sky-dark)', shadow: '#075985' },
      { id: 'pisanie', label: 'Pisanie', subtitle: 'Napisz literę palcem', color: '#c2410c', shadow: '#7c2d12' },
      { id: 2, label: 'Głoski i sylaby', subtitle: 'Łącz litery w sylaby', color: 'var(--color-sun-dark)', shadow: '#713f12' },
      { id: 3, label: 'Sylaby i wyrazy', subtitle: 'Układaj całe słowa', color: 'var(--color-leaf-dark)', shadow: '#14532d' },
      { id: 5, label: 'Czytam sam!', subtitle: 'Przeczytaj wyraz i wybierz obrazek', color: '#7e22ce', shadow: '#581c87' },
      { id: 7, label: 'Dwuznaki', subtitle: 'ch, sz, cz, rz, dz', color: '#be185d', shadow: '#831843' },
      { id: 'zdania', label: 'Zdania', subtitle: 'Przeczytaj zdanie i wybierz obrazek', color: '#4338ca', shadow: '#312e81' },
    ],
  },
  {
    name: 'Matematyka',
    flag: '🔢',
    levels: [
      { id: 'liczenie', label: 'Liczenie', subtitle: 'Policz i wybierz liczbę, do 20', color: '#0369a1', shadow: '#0c4a6e' },
      { id: 'dodawanie', label: 'Dodawanie', subtitle: '2 + 3: dokładamy, do 20', color: '#15803d', shadow: '#14532d' },
      { id: 'odejmowanie', label: 'Odejmowanie', subtitle: '5 − 2: zabieramy, do 20', color: '#c2410c', shadow: '#7c2d12' },
      { id: 'mnozenie', label: 'Mnożenie', subtitle: '3 · 2: trzy razy po dwa, do 30', color: '#7e22ce', shadow: '#581c87' },
      { id: 'dzielenie', label: 'Dzielenie', subtitle: '6 : 2: dzielimy po równo, do 30', color: '#be185d', shadow: '#831843' },
    ],
  },
  {
    name: 'Angielski',
    flag: '🇬🇧',
    levels: [
      { id: 6, label: 'ABC', subtitle: 'Litery po kolei: A is for apple', color: '#0f766e', shadow: '#134e4a' },
      { id: 4, label: 'Słówka', subtitle: 'Posłuchaj i wybierz obrazek', color: 'var(--color-berry-dark)', shadow: '#be123c' },
    ],
  },
  {
    name: 'Alfabet Morse\'a',
    flag: '📡',
    levels: [
      { id: 'morse', label: 'Alfabet', subtitle: 'Litery po kolei: kropki i kreski', color: '#b45309', shadow: '#78350f' },
      { id: 'morse-quiz', label: 'Quiz', subtitle: 'Usłysz kod, znajdź literę', color: '#b45309', shadow: '#78350f' },
    ],
  },
  {
    name: 'Ciekawostki',
    flag: '🔬',
    levels: [
      { id: 'zwierzeta', label: 'Zwierzęta', subtitle: 'Ciekawostki o zwierzętach', color: '#15803d', shadow: '#14532d' },
      { id: 'kosmos', label: 'Kosmos', subtitle: 'Ciekawostki o kosmosie', color: '#4338ca', shadow: '#312e81' },
      { id: 'cialo', label: 'Ciało', subtitle: 'Ciekawostki o twoim ciele', color: '#be185d', shadow: '#831843' },
    ],
  },
  ...FOREIGN_LANGUAGES.map((lang) => ({
    name: lang.name,
    flag: lang.flag,
    levels: [
      // Japoński i koreański mają własne pismo, więc zaczynają od znaków, jak angielskie ABC.
      ...(lang.code === 'ja' || lang.code === 'ko'
        ? [
            {
              id: lang.code === 'ja' ? 'ja-abc' : 'ko-abc',
              label: lang.code === 'ja' ? 'Hiragana' : 'Hangul',
              subtitle: lang.code === 'ja' ? 'Znaki po kolei: あ jak あり' : 'Litery po kolei: ㄱ jak 기린',
              color: lang.code === 'ja' ? '#b91c1c' : '#1e40af',
              shadow: lang.code === 'ja' ? '#7f1d1d' : '#172554',
            } satisfies LevelCard,
          ]
        : []),
      {
        id: lang.code,
        label: 'Słówka',
        subtitle: 'Posłuchaj i wybierz obrazek',
        color: { it: '#15803d', ja: '#dc2626', ko: '#1d4ed8' }[lang.code],
        shadow: { it: '#14532d', ja: '#991b1b', ko: '#1e3a8a' }[lang.code],
      } satisfies LevelCard,
    ],
  })),
]

/** Dane poziomu razem z tytułem w nagłówku: „Poziom 3 · Wyrazy” albo „Angielski · ABC”. */
export function levelInfo(id: Level): LevelCard & { title: string } {
  for (const section of SECTIONS) {
    const index = section.levels.findIndex((l) => l.id === id)
    if (index === -1) continue
    const card = section.levels[index]
    const prefix = section === SECTIONS[0] ? `Poziom ${index + 1}` : section.name
    return { ...card, title: `${prefix} · ${card.label}` }
  }
  throw new Error(`Nieznany poziom: ${id}`)
}
