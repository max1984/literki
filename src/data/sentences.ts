export interface Sentence {
  /** Całe zdanie z kropką; jest też kluczem postępu. */
  text: string
  /** Kto + co, np. 🐱🐟. */
  emoji: string
  /** Zdania z jednej grupy są nawzajem swoimi błędnymi odpowiedziami. */
  group: number
}

type Part = [text: string, emoji: string]

const KOT: Part = ['Kot', '🐱']
const PIES: Part = ['Pies', '🐶']
const MAMA: Part = ['Mama', '👩']
const TATA: Part = ['Tata', '👨']
const LIS: Part = ['Lis', '🦊']
const LEW: Part = ['Lew', '🦁']
const MALPA: Part = ['Małpa', '🐒']
const ROBOT: Part = ['Robot', '🤖']
const SLON: Part = ['Słoń', '🐘']
const BABCIA: Part = ['Babcia', '👵']
const DZIADEK: Part = ['Dziadek', '👴']

// Każda grupa to dwie postacie × dwie rzeczy, czyli cztery zdania. Wszystkie cztery
// obrazki są odpowiedziami w jednym pytaniu, więc trzeba przeczytać i początek, i
// koniec zdania. Od najłatwiejszych (bez dwuznaków) do trudniejszych.
const GROUPS: [Part, Part, string, Part, Part][] = [
  [KOT, PIES, 'je', ['rybę', '🐟'], ['ser', '🧀']],
  [MAMA, TATA, 'ma', ['kota', '🐱'], ['psa', '🐶']],
  [LIS, LEW, 'ma', ['balon', '🎈'], ['rower', '🚲']],
  [MALPA, ['Krowa', '🐄'], 'je', ['banana', '🍌'], ['arbuza', '🍉']],
  [['Żaba', '🐸'], ['Sowa', '🦉'], 'ma', ['koronę', '👑'], ['parasol', '☂️']],
  [['Koza', '🐐'], ['Owca', '🐑'], 'je', ['jabłko', '🍎'], ['sałatę', '🥬']],
  [['Lama', '🦙'], ['Kura', '🐔'], 'lubi', ['lody', '🍦'], ['pizzę', '🍕']],
  [MAMA, TATA, 'myje', ['okno', '🪟'], ['auto', '🚗']],
  [KOT, PIES, 'śpi w', ['domu', '🏠'], ['namiocie', '⛺']],
  [SLON, ['Mysz', '🐭'], 'je', ['banana', '🍌'], ['ser', '🧀']],
  [['Król', '🤴'], ['Królowa', '👸'], 'ma', ['zamek', '🏰'], ['konia', '🐴']],
  [ROBOT, ['Duch', '👻'], 'gra na', ['gitarze', '🎸'], ['bębnie', '🥁']],
  [BABCIA, DZIADEK, 'pije', ['kawę', '☕'], ['mleko', '🥛']],
  [['Królik', '🐰'], ['Jeż', '🦔'], 'je', ['marchewkę', '🥕'], ['gruszkę', '🍐']],
  [['Kosmita', '👽'], ROBOT, 'leci', ['rakietą', '🚀'], ['samolotem', '✈️']],
  [['Klaun', '🤡'], ['Mikołaj', '🎅'], 'jedzie', ['autobusem', '🚌'], ['pociągiem', '🚆']],
  [LEW, ['Tygrys', '🐯'], 'stoi pod', ['drzewem', '🌳'], ['parasolem', '☂️']],
  [BABCIA, DZIADEK, 'kroi', ['chleb', '🍞'], ['tort', '🎂']],
  [['Pingwin', '🐧'], ['Miś', '🧸'], 'siedzi na', ['krześle', '🪑'], ['drzewie', '🌳']],
  [MALPA, ['Kangur', '🦘'], 'jedzie na', ['hulajnodze', '🛴'], ['rowerze', '🚲']],
  [['Wilk', '🐺'], LIS, 'boi się', ['burzy', '⛈️'], ['ognia', '🔥']],
  [['Czarodziej', '🧙'], ['Wampir', '🧛'], 'gotuje', ['zupę', '🍲'], ['jajko', '🥚']],
  [['Chłopiec', '👦'], ['Dziewczynka', '👧'], 'niesie', ['plecak', '🎒'], ['prezent', '🎁']],
  [['Policjant', '👮'], ['Żołnierz', '💂'], 'prowadzi', ['traktor', '🚜'], ['taksówkę', '🚕']],
  [['Wróżka', '🧚'], ['Jednorożec', '🦄'], 'szuka', ['gwiazdy', '⭐'], ['klucza', '🔑']],
  [SLON, ['Hipopotam', '🦛'], 'kąpie się w', ['wannie', '🛁'], ['rzece', '🏞️']],
]

/** Ile sąsiednich grup przeplata się ze sobą, żeby kolejne pytania nie były o tym samym. */
const BLOCK = 4

const byGroup: Sentence[][] = GROUPS.map(([a, b, verb, x, y], group) =>
  // Na przemian, żeby pierwsze dwa zdania grupy różniły się obiema częściami.
  ([[a, x], [b, y], [a, y], [b, x]] as const).map(([who, what]) => ({
    text: `${who[0]} ${verb} ${what[0]}.`,
    emoji: who[1] + what[1],
    group,
  }))
)

/** Zdania od najłatwiejszych, z przeplecionymi grupami. */
export const SENTENCES: Sentence[] = Array.from({ length: Math.ceil(byGroup.length / BLOCK) }, (_, i) =>
  byGroup.slice(i * BLOCK, (i + 1) * BLOCK)
).flatMap((block) => [0, 1, 2, 3].flatMap((k) => block.map((group) => group[k])))

/** Wszystkie cztery obrazki do pytania o `sentence` (razem z poprawnym). */
export function sentenceOptions(sentence: Sentence): Sentence[] {
  return byGroup[sentence.group]
}
