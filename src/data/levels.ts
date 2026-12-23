import { FOREIGN_LANGUAGES } from './languages'

/** Identyfikator ekranu ćwiczenia (liczby: poziomy polskie i angielskie, kody: kolejne języki). */
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 'it' | 'ja' | 'ko' | 'ja-abc' | 'ko-abc' | 'abc' | 'zdania' | 'pisanie'

export interface LevelCard {
  id: Level
  label: string
  subtitle: string
  emoji: string
  color: string
  shadow: string
}

export interface Section {
  name: string
  flag: string
  levels: LevelCard[]
}

// Poziomy pogrupowane według języka, w kolejności nauki. Numer poziomu liczy się
// w obrębie języka; `id` to tylko stały identyfikator ekranu i zapisanego postępu.
export const SECTIONS: Section[] = [
  {
    name: 'Polski',
    flag: '🇵🇱',
    levels: [
      { id: 'abc', label: 'Alfabet', subtitle: 'Litery po kolei: a jak auto', emoji: '🔤', color: '#0e7490', shadow: '#164e63' },
      { id: 1, label: 'Litery', subtitle: 'Posłuchaj i znajdź literę', emoji: '👂', color: 'var(--color-sky-dark)', shadow: '#0369a1' },
      { id: 'pisanie', label: 'Pisanie', subtitle: 'Napisz literę palcem', emoji: '✍️', color: '#c2410c', shadow: '#7c2d12' },
      { id: 2, label: 'Głoski i sylaby', subtitle: 'Łącz litery w sylaby', emoji: '🧩', color: 'var(--color-sun-dark)', shadow: '#b45309' },
      { id: 3, label: 'Sylaby i wyrazy', subtitle: 'Układaj całe słowa', emoji: '📖', color: 'var(--color-leaf-dark)', shadow: '#15803d' },
      { id: 5, label: 'Czytam sam!', subtitle: 'Przeczytaj wyraz i wybierz obrazek', emoji: '👀', color: '#7e22ce', shadow: '#581c87' },
      { id: 7, label: 'Dwuznaki', subtitle: 'ch, sz, cz, rz, dz', emoji: '🔡', color: '#be185d', shadow: '#831843' },
      { id: 'zdania', label: 'Zdania', subtitle: 'Przeczytaj zdanie i wybierz obrazek', emoji: '💬', color: '#4338ca', shadow: '#312e81' },
    ],
  },
  {
    name: 'Angielski',
    flag: '🇬🇧',
    levels: [
      { id: 6, label: 'ABC', subtitle: 'Litery po kolei: A is for apple', emoji: '🔠', color: '#0f766e', shadow: '#134e4a' },
      { id: 4, label: 'Słówka', subtitle: 'Posłuchaj i wybierz obrazek', emoji: '🎧', color: 'var(--color-berry-dark)', shadow: '#be123c' },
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
              emoji: lang.code === 'ja' ? 'あ' : '가',
              color: lang.code === 'ja' ? '#b91c1c' : '#1e40af',
              shadow: lang.code === 'ja' ? '#7f1d1d' : '#172554',
            } satisfies LevelCard,
          ]
        : []),
      {
        id: lang.code,
        label: 'Słówka',
        subtitle: 'Posłuchaj i wybierz obrazek',
        emoji: '🎧',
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
