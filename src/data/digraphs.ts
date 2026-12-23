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
// „rz” nie stoi po k, p, t ani na końcu wyrazu, bo tam słychać „sz”, a po „d” zlewa się w „dż”.
const WORD_LIST: DigraphWord[] = [
  { word: 'chleb', digraph: 'ch', emoji: '🍞' },
  { word: 'chmura', digraph: 'ch', emoji: '☁️' },
  { word: 'ucho', digraph: 'ch', emoji: '👂' },
  { word: 'chomik', digraph: 'ch', emoji: '🐹' },
  { word: 'mucha', digraph: 'ch', emoji: '🪰' },
  { word: 'muchomor', digraph: 'ch', emoji: '🍄' },
  { word: 'duch', digraph: 'ch', emoji: '👻' },
  { word: 'samochód', digraph: 'ch', emoji: '🚙' },
  { word: 'choinka', digraph: 'ch', emoji: '🎄' },
  { word: 'puchar', digraph: 'ch', emoji: '🏆' },
  { word: 'chłopiec', digraph: 'ch', emoji: '👦' },
  { word: 'łańcuch', digraph: 'ch', emoji: '⛓️' },
  { word: 'szalik', digraph: 'sz', emoji: '🧣' },
  { word: 'mysz', digraph: 'sz', emoji: '🐭' },
  { word: 'kapelusz', digraph: 'sz', emoji: '👒' },
  { word: 'szkoła', digraph: 'sz', emoji: '🏫' },
  { word: 'koszyk', digraph: 'sz', emoji: '🧺' },
  { word: 'kosz', digraph: 'sz', emoji: '🗑️' },
  { word: 'szop', digraph: 'sz', emoji: '🦝' },
  { word: 'muszla', digraph: 'sz', emoji: '🐚' },
  { word: 'gruszka', digraph: 'sz', emoji: '🍐' },
  { word: 'koszulka', digraph: 'sz', emoji: '👕' },
  { word: 'szpital', digraph: 'sz', emoji: '🏥' },
  { word: 'zeszyt', digraph: 'sz', emoji: '📓' },
  { word: 'szminka', digraph: 'sz', emoji: '💄' },
  { word: 'czapka', digraph: 'cz', emoji: '🧢' },
  { word: 'czajnik', digraph: 'cz', emoji: '🫖' },
  { word: 'klucz', digraph: 'cz', emoji: '🔑' },
  { word: 'czekolada', digraph: 'cz', emoji: '🍫' },
  { word: 'tęcza', digraph: 'cz', emoji: '🌈' },
  { word: 'czereśnie', digraph: 'cz', emoji: '🍒' },
  { word: 'kaczka', digraph: 'cz', emoji: '🦆' },
  { word: 'pączek', digraph: 'cz', emoji: '🍩' },
  { word: 'paczka', digraph: 'cz', emoji: '📦' },
  { word: 'nożyczki', digraph: 'cz', emoji: '✂️' },
  { word: 'babeczka', digraph: 'cz', emoji: '🧁' },
  { word: 'czosnek', digraph: 'cz', emoji: '🧄' },
  { word: 'wtyczka', digraph: 'cz', emoji: '🔌' },
  { word: 'słonecznik', digraph: 'cz', emoji: '🌻' },
  { word: 'rzeka', digraph: 'rz', emoji: '🏞️' },
  { word: 'morze', digraph: 'rz', emoji: '🌊' },
  { word: 'burza', digraph: 'rz', emoji: '⛈️' },
  { word: 'orzeł', digraph: 'rz', emoji: '🦅' },
  { word: 'brzoskwinia', digraph: 'rz', emoji: '🍑' },
  { word: 'zwierzęta', digraph: 'rz', emoji: '🐶🐱' },
  { word: 'warzywa', digraph: 'rz', emoji: '🥕🥦' },
  { word: 'rzeźba', digraph: 'rz', emoji: '🗿' },
  { word: 'żołnierze', digraph: 'rz', emoji: '💂💂' },
  { word: 'dobrze', digraph: 'rz', emoji: '👍' },
  { word: 'dzwon', digraph: 'dz', emoji: '🔔' },
  { word: 'kukurydza', digraph: 'dz', emoji: '🌽' },
  { word: 'pieniądze', digraph: 'dz', emoji: '💰' },
  { word: 'dzban', digraph: 'dz', emoji: '🏺' },
  { word: 'pędzel', digraph: 'dz', emoji: '🖌️' },
  { word: 'sadzonka', digraph: 'dz', emoji: '🌱' },
  { word: 'jedzenie', digraph: 'dz', emoji: '🍲' },
  { word: 'koledzy', digraph: 'dz', emoji: '👬' },
]

/** Wyrazy na przemian z różnych dwuznaków: gdyby szły grupami, w grze byłoby
 * naraz samo „ch” i dziecko odpowiadałoby bez słuchania. */
export const DIGRAPH_WORDS: DigraphWord[] = WORD_LIST.map((entry) => ({
  entry,
  turn: WORD_LIST.filter((w) => w.digraph === entry.digraph).indexOf(entry),
}))
  .sort((a, b) => a.turn - b.turn)
  .map(({ entry }) => entry)

/** Wyrazy, na których dziecko poznaje dwuznak przed pierwszym pytaniem. */
export function digraphExamples(digraph: Digraph): DigraphWord[] {
  return WORD_LIST.filter((w) => w.digraph === digraph).slice(0, 3)
}

/**
 * Wyraz z tapniętym dwuznakiem zamiast właściwego („szleb”), żeby dziecko usłyszało
 * pomyłkę. Na końcu wyrazu i przy głosce bezdźwięcznej „rz” brzmi jak „sz”, a „dz”
 * jak „c”, więc tam nic by to nie dało: wtedy undefined.
 */
export function withWrongDigraph(entry: DigraphWord, wrong: string): string | undefined {
  const { before, after } = splitAtDigraph(entry)
  const audible = /^[aeiouyóąęlłmnrjwbdgzż]/.test(after) && !/[kptfsch]$/.test(before)
  return audible ? before + wrong + after : undefined
}

/** Wyraz rozcięty wokół dwuznaku: „chleb” → { before: '', after: 'leb' }. */
export function splitAtDigraph(entry: DigraphWord): { before: string; after: string } {
  const i = entry.word.indexOf(entry.digraph)
  return { before: entry.word.slice(0, i), after: entry.word.slice(i + entry.digraph.length) }
}
