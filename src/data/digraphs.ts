export type Digraph = 'ch' | 'sz' | 'cz' | 'rz' | 'dz'

export interface DigraphWord {
  word: string
  digraph: Digraph
  emoji: string
}

/** Kolejność przycisków odpowiedzi — zawsze ta sama, żeby dziecko szybko je zapamiętało. */
export const DIGRAPHS: Digraph[] = ['ch', 'sz', 'cz', 'rz', 'dz']

// Poziom 7: dwuznaki. Dziecko słyszy wyraz, widzi go z luką w miejscu dwuznaku
// i wybiera brakujące litery. Te pięć dwuznaków brzmi różnie, więc da się je
// rozróżnić ze słuchu. Celowo nie ma tu „h” ani „ż”: brzmią jak „ch” i „rz”,
// a wybór między nimi to ortografia, nie słuch. Każdy wyraz ma tylko jeden
// dwuznak z tej listy, a „dz” nigdy nie stoi przed „i” (tam brzmi jak „dź”).
export const DIGRAPH_WORDS: DigraphWord[] = [
  { word: 'chleb', digraph: 'ch', emoji: '🍞' },
  { word: 'chmura', digraph: 'ch', emoji: '☁️' },
  { word: 'ucho', digraph: 'ch', emoji: '👂' },
  { word: 'chomik', digraph: 'ch', emoji: '🐹' },
  { word: 'mucha', digraph: 'ch', emoji: '🪰' },
  { word: 'muchomor', digraph: 'ch', emoji: '🍄' },
  { word: 'szalik', digraph: 'sz', emoji: '🧣' },
  { word: 'mysz', digraph: 'sz', emoji: '🐭' },
  { word: 'kapelusz', digraph: 'sz', emoji: '👒' },
  { word: 'szkoła', digraph: 'sz', emoji: '🏫' },
  { word: 'koszyk', digraph: 'sz', emoji: '🧺' },
  { word: 'kosz', digraph: 'sz', emoji: '🗑️' },
  { word: 'czapka', digraph: 'cz', emoji: '🧢' },
  { word: 'czajnik', digraph: 'cz', emoji: '🫖' },
  { word: 'klucz', digraph: 'cz', emoji: '🔑' },
  { word: 'czekolada', digraph: 'cz', emoji: '🍫' },
  { word: 'tęcza', digraph: 'cz', emoji: '🌈' },
  { word: 'czereśnie', digraph: 'cz', emoji: '🍒' },
  { word: 'rzeka', digraph: 'rz', emoji: '🏞️' },
  { word: 'morze', digraph: 'rz', emoji: '🌊' },
  { word: 'burza', digraph: 'rz', emoji: '⛈️' },
  { word: 'orzeł', digraph: 'rz', emoji: '🦅' },
  { word: 'brzoskwinia', digraph: 'rz', emoji: '🍑' },
  { word: 'dzwon', digraph: 'dz', emoji: '🔔' },
  { word: 'kukurydza', digraph: 'dz', emoji: '🌽' },
  { word: 'pieniądze', digraph: 'dz', emoji: '💰' },
  { word: 'dzban', digraph: 'dz', emoji: '🏺' },
  { word: 'pędzel', digraph: 'dz', emoji: '🖌️' },
  { word: 'sadzonka', digraph: 'dz', emoji: '🌱' },
]

/** Wyraz rozcięty wokół dwuznaku: „chleb” → { before: '', after: 'leb' }. */
export function splitAtDigraph(entry: DigraphWord): { before: string; after: string } {
  const i = entry.word.indexOf(entry.digraph)
  return { before: entry.word.slice(0, i), after: entry.word.slice(i + entry.digraph.length) }
}
