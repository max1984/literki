export interface LetterExample {
  /** Słowo z tą literą — czytane jako "X jak słowo". */
  word: string
  /** Indeks litery w `word` (do podświetlenia) — ą/ę/ń/y nigdy nie
   * zaczynają polskiego słowa, więc ich przykłady mają literę w środku. */
  highlightIndex: number
  emoji: string
}

export interface LetterEntry {
  /** Mała litera — to, czego uczymy. */
  char: string
  /** Wielka litera, do pokazania obok małej. */
  upper: string
  /** Kilka przykładów; quiz losuje jeden przy każdym pytaniu, żeby dziecko
   * kojarzyło literę z głoską, a nie z jednym obrazkiem. Litera w przykładzie
   * musi brzmieć jak ona sama: bez dwuznaków (cz, sz, rz, ch, dz) i bez
   * zmiękczeń przez "i" (ni = ń, si = ś, ci = ć, zi = ź) — pilnują tego testy.
   * „ą” i „ę” tylko przed w, s, z, ż, ś: przed innymi głoskami słychać „om”,
   * „en” (ząb = zomp, ręka = renka). */
  examples: LetterExample[]
  /** Jak TTS ma WYMÓWIĆ nazwę litery (tylko audio — na ekranie zawsze widać
   * `char`). Litery, które nigdy nie zaczynają polskiego słowa (ą/ę/ń/y),
   * nie mają w realnej mowie żadnego przykładu wymowy w tej pozycji —
   * syntezator zgaduje i potrafi np. wymówić samo "ń" tak jak "n". Dla liter
   * z ustaloną nazwą alfabetyczną (eń, igrek) wymuszamy ją tutaj zamiast
   * podawać gołą literę. Tak samo „w” i „z”: w zdaniu syntezator bierze je
   * za przyimki („w jak woda”), a nie za litery wu i zet. */
  ttsName?: string
}

// Pełny polski alfabet — 32 litery (bez dwuznaków sz/cz/rz/ch/dz, które są
// jednostkami głoskowymi, nie osobnymi literami alfabetu).
export const ALPHABET: LetterEntry[] = [
  { char: 'a', upper: 'A', examples: [{ word: 'auto', highlightIndex: 0, emoji: '🚗' }, { word: 'arbuz', highlightIndex: 0, emoji: '🍉' }, { word: 'ananas', highlightIndex: 0, emoji: '🍍' }, { word: 'aparat', highlightIndex: 0, emoji: '📷' }, { word: 'autobus', highlightIndex: 0, emoji: '🚌' }] },
  { char: 'ą', upper: 'Ą', examples: [{ word: 'wąż', highlightIndex: 1, emoji: '🐍' }, { word: 'książka', highlightIndex: 3, emoji: '📖' }, { word: 'gąsienica', highlightIndex: 1, emoji: '🐛' }, { word: 'wstążka', highlightIndex: 3, emoji: '🎀' }, { word: 'wąsy', highlightIndex: 1, emoji: '🥸' }] },
  { char: 'b', upper: 'B', examples: [{ word: 'balon', highlightIndex: 0, emoji: '🎈' }, { word: 'banan', highlightIndex: 0, emoji: '🍌' }, { word: 'biedronka', highlightIndex: 0, emoji: '🐞' }, { word: 'bałwan', highlightIndex: 0, emoji: '⛄' }, { word: 'bęben', highlightIndex: 0, emoji: '🥁' }] },
  { char: 'c', upper: 'C', examples: [{ word: 'cytryna', highlightIndex: 0, emoji: '🍋' }, { word: 'cebula', highlightIndex: 0, emoji: '🧅' }, { word: 'cukierek', highlightIndex: 0, emoji: '🍬' }, { word: 'cyrk', highlightIndex: 0, emoji: '🎪' }, { word: 'cegła', highlightIndex: 0, emoji: '🧱' }] },
  { char: 'ć', upper: 'Ć', examples: [{ word: 'kość', highlightIndex: 3, emoji: '🦴' }, { word: 'liść', highlightIndex: 3, emoji: '🍃' }, { word: 'pięć', highlightIndex: 3, emoji: '5️⃣' }, { word: 'nić', highlightIndex: 2, emoji: '🧵' }, { word: 'śmieć', highlightIndex: 4, emoji: '🗑️' }] },
  { char: 'd', upper: 'D', examples: [{ word: 'domek', highlightIndex: 0, emoji: '🏠' }, { word: 'dinozaur', highlightIndex: 0, emoji: '🦕' }, { word: 'delfin', highlightIndex: 0, emoji: '🐬' }, { word: 'dynia', highlightIndex: 0, emoji: '🎃' }, { word: 'drabina', highlightIndex: 0, emoji: '🪜' }] },
  { char: 'e', upper: 'E', examples: [{ word: 'elf', highlightIndex: 0, emoji: '🧝' }, { word: 'ekran', highlightIndex: 0, emoji: '🖥️' }, { word: 'ekierka', highlightIndex: 0, emoji: '📐' }, { word: 'medal', highlightIndex: 1, emoji: '🏅' }, { word: 'serce', highlightIndex: 1, emoji: '❤️' }] },
  { char: 'ę', upper: 'Ę', examples: [{ word: 'mięso', highlightIndex: 2, emoji: '🥩' }, { word: 'księżyc', highlightIndex: 3, emoji: '🌙' }, { word: 'język', highlightIndex: 1, emoji: '👅' }, { word: 'pięść', highlightIndex: 2, emoji: '👊' }, { word: 'węzeł', highlightIndex: 1, emoji: '🪢' }] },
  { char: 'f', upper: 'F', examples: [{ word: 'flaga', highlightIndex: 0, emoji: '🚩' }, { word: 'foka', highlightIndex: 0, emoji: '🦭' }, { word: 'farby', highlightIndex: 0, emoji: '🎨' }, { word: 'fortepian', highlightIndex: 0, emoji: '🎹' }, { word: 'fotel', highlightIndex: 0, emoji: '🛋️' }] },
  { char: 'g', upper: 'G', examples: [{ word: 'gwiazda', highlightIndex: 0, emoji: '⭐' }, { word: 'gitara', highlightIndex: 0, emoji: '🎸' }, { word: 'grzyb', highlightIndex: 0, emoji: '🍄' }, { word: 'gruszka', highlightIndex: 0, emoji: '🍐' }, { word: 'guzik', highlightIndex: 0, emoji: '🔘' }] },
  { char: 'h', upper: 'H', examples: [{ word: 'helikopter', highlightIndex: 0, emoji: '🚁' }, { word: 'hamburger', highlightIndex: 0, emoji: '🍔' }, { word: 'hipopotam', highlightIndex: 0, emoji: '🦛' }, { word: 'herbata', highlightIndex: 0, emoji: '🍵' }, { word: 'hełm', highlightIndex: 0, emoji: '⛑️' }] },
  { char: 'i', upper: 'I', examples: [{ word: 'indyk', highlightIndex: 0, emoji: '🦃' }, { word: 'igła', highlightIndex: 0, emoji: '🪡' }, { word: 'kiwi', highlightIndex: 1, emoji: '🥝' }, { word: 'lizak', highlightIndex: 1, emoji: '🍭' }, { word: 'iguana', highlightIndex: 0, emoji: '🦎' }] },
  { char: 'j', upper: 'J', examples: [{ word: 'jabłko', highlightIndex: 0, emoji: '🍎' }, { word: 'jajko', highlightIndex: 0, emoji: '🥚' }, { word: 'jeż', highlightIndex: 0, emoji: '🦔' }, { word: 'jagody', highlightIndex: 0, emoji: '🫐' }, { word: 'jeleń', highlightIndex: 0, emoji: '🦌' }] },
  { char: 'k', upper: 'K', examples: [{ word: 'kot', highlightIndex: 0, emoji: '🐱' }, { word: 'kaczka', highlightIndex: 0, emoji: '🦆' }, { word: 'klucz', highlightIndex: 0, emoji: '🔑' }, { word: 'krowa', highlightIndex: 0, emoji: '🐄' }, { word: 'korona', highlightIndex: 0, emoji: '👑' }] },
  { char: 'l', upper: 'L', examples: [{ word: 'lody', highlightIndex: 0, emoji: '🍦' }, { word: 'lew', highlightIndex: 0, emoji: '🦁' }, { word: 'lis', highlightIndex: 0, emoji: '🦊' }, { word: 'latawiec', highlightIndex: 0, emoji: '🪁' }, { word: 'lalka', highlightIndex: 0, emoji: '🪆' }] },
  { char: 'ł', upper: 'Ł', examples: [{ word: 'łyżka', highlightIndex: 0, emoji: '🥄' }, { word: 'łódka', highlightIndex: 0, emoji: '⛵' }, { word: 'łabędź', highlightIndex: 0, emoji: '🦢' }, { word: 'łóżko', highlightIndex: 0, emoji: '🛏️' }, { word: 'łąka', highlightIndex: 0, emoji: '🌾' }] },
  { char: 'm', upper: 'M', examples: [{ word: 'miś', highlightIndex: 0, emoji: '🧸' }, { word: 'małpa', highlightIndex: 0, emoji: '🐒' }, { word: 'marchewka', highlightIndex: 0, emoji: '🥕' }, { word: 'mleko', highlightIndex: 0, emoji: '🥛' }, { word: 'mrówka', highlightIndex: 0, emoji: '🐜' }] },
  { char: 'n', upper: 'N', examples: [{ word: 'nos', highlightIndex: 0, emoji: '👃' }, { word: 'nożyczki', highlightIndex: 0, emoji: '✂️' }, { word: 'noga', highlightIndex: 0, emoji: '🦵' }, { word: 'nuty', highlightIndex: 0, emoji: '🎵' }, { word: 'namiot', highlightIndex: 0, emoji: '⛺' }] },
  { char: 'ń', upper: 'Ń', examples: [{ word: 'koń', highlightIndex: 2, emoji: '🐎' }, { word: 'słoń', highlightIndex: 3, emoji: '🐘' }, { word: 'dłoń', highlightIndex: 3, emoji: '🤚' }, { word: 'ogień', highlightIndex: 4, emoji: '🔥' }, { word: 'jesień', highlightIndex: 5, emoji: '🍂' }], ttsName: 'eń' },
  { char: 'o', upper: 'O', examples: [{ word: 'okulary', highlightIndex: 0, emoji: '👓' }, { word: 'owca', highlightIndex: 0, emoji: '🐑' }, { word: 'oko', highlightIndex: 0, emoji: '👁️' }, { word: 'orzeł', highlightIndex: 0, emoji: '🦅' }, { word: 'ogórek', highlightIndex: 0, emoji: '🥒' }] },
  { char: 'ó', upper: 'Ó', examples: [{ word: 'ósemka', highlightIndex: 0, emoji: '8️⃣' }, { word: 'góra', highlightIndex: 1, emoji: '⛰️' }, { word: 'róża', highlightIndex: 1, emoji: '🌹' }, { word: 'król', highlightIndex: 2, emoji: '🤴' }, { word: 'chór', highlightIndex: 2, emoji: '🎤' }] },
  { char: 'p', upper: 'P', examples: [{ word: 'piłka', highlightIndex: 0, emoji: '⚽' }, { word: 'pomidor', highlightIndex: 0, emoji: '🍅' }, { word: 'parasol', highlightIndex: 0, emoji: '☂️' }, { word: 'pingwin', highlightIndex: 0, emoji: '🐧' }, { word: 'pociąg', highlightIndex: 0, emoji: '🚂' }] },
  { char: 'r', upper: 'R', examples: [{ word: 'rower', highlightIndex: 0, emoji: '🚲' }, { word: 'rakieta', highlightIndex: 0, emoji: '🚀' }, { word: 'rekin', highlightIndex: 0, emoji: '🦈' }, { word: 'robot', highlightIndex: 0, emoji: '🤖' }, { word: 'ryż', highlightIndex: 0, emoji: '🍚' }] },
  { char: 's', upper: 'S', examples: [{ word: 'samolot', highlightIndex: 0, emoji: '✈️' }, { word: 'ser', highlightIndex: 0, emoji: '🧀' }, { word: 'sowa', highlightIndex: 0, emoji: '🦉' }, { word: 'sanki', highlightIndex: 0, emoji: '🛷' }, { word: 'sok', highlightIndex: 0, emoji: '🧃' }] },
  { char: 'ś', upper: 'Ś', examples: [{ word: 'śnieg', highlightIndex: 0, emoji: '❄️' }, { word: 'ślimak', highlightIndex: 0, emoji: '🐌' }, { word: 'świnia', highlightIndex: 0, emoji: '🐷' }, { word: 'świeca', highlightIndex: 0, emoji: '🕯️' }, { word: 'śruba', highlightIndex: 0, emoji: '🧰' }] },
  { char: 't', upper: 'T', examples: [{ word: 'tygrys', highlightIndex: 0, emoji: '🐯' }, { word: 'telefon', highlightIndex: 0, emoji: '📱' }, { word: 'truskawka', highlightIndex: 0, emoji: '🍓' }, { word: 'traktor', highlightIndex: 0, emoji: '🚜' }, { word: 'tort', highlightIndex: 0, emoji: '🎂' }] },
  { char: 'u', upper: 'U', examples: [{ word: 'ucho', highlightIndex: 0, emoji: '👂' }, { word: 'ufo', highlightIndex: 0, emoji: '🛸' }, { word: 'usta', highlightIndex: 0, emoji: '👄' }, { word: 'uśmiech', highlightIndex: 0, emoji: '😀' }, { word: 'ulica', highlightIndex: 0, emoji: '🛣️' }] },
  { char: 'w', upper: 'W', examples: [{ word: 'woda', highlightIndex: 0, emoji: '💧' }, { word: 'wieloryb', highlightIndex: 0, emoji: '🐋' }, { word: 'wiewiórka', highlightIndex: 0, emoji: '🐿️' }, { word: 'wilk', highlightIndex: 0, emoji: '🐺' }, { word: 'wagon', highlightIndex: 0, emoji: '🚃' }], ttsName: 'wu' },
  { char: 'y', upper: 'Y', examples: [{ word: 'ryba', highlightIndex: 1, emoji: '🐟' }, { word: 'mysz', highlightIndex: 1, emoji: '🐭' }, { word: 'buty', highlightIndex: 3, emoji: '👢👢' }, { word: 'motyl', highlightIndex: 3, emoji: '🦋' }, { word: 'domy', highlightIndex: 3, emoji: '🏘️' }], ttsName: 'igrek' },
  { char: 'z', upper: 'Z', examples: [{ word: 'zebra', highlightIndex: 0, emoji: '🦓' }, { word: 'zamek', highlightIndex: 0, emoji: '🏰' }, { word: 'zegar', highlightIndex: 0, emoji: '🕰️' }, { word: 'zupa', highlightIndex: 0, emoji: '🍲' }, { word: 'zegarek', highlightIndex: 0, emoji: '⌚' }], ttsName: 'zet' },
  { char: 'ź', upper: 'Ź', examples: [{ word: 'źrebak', highlightIndex: 0, emoji: '🐴' }, { word: 'buźka', highlightIndex: 2, emoji: '😘' }, { word: 'rzeźba', highlightIndex: 3, emoji: '🗿' }, { word: 'gwóźdź', highlightIndex: 3, emoji: '🔩' }] },
  { char: 'ż', upper: 'Ż', examples: [{ word: 'żaba', highlightIndex: 0, emoji: '🐸' }, { word: 'żyrafa', highlightIndex: 0, emoji: '🦒' }, { word: 'żółw', highlightIndex: 0, emoji: '🐢' }, { word: 'żołnierz', highlightIndex: 0, emoji: '💂' }, { word: 'żarówka', highlightIndex: 0, emoji: '💡' }] },
]

// Kolejność nauki: najpierw samogłoski i częste, łatwe do wymówienia spółgłoski,
// na końcu litery z kreską i ogonkiem oraz rzadkie.
const TEACHING_ORDER = 'aometilkusypdbnwjrgzcfhłóżśąęćńź'

/** Litery alfabetu od najłatwiejszych (ALPHABET zostaje w kolejności alfabetycznej). */
export const LETTERS_BY_DIFFICULTY: LetterEntry[] = [...TEACHING_ORDER].map(
  (char) => ALPHABET.find((l) => l.char === char)!
)

// Litery, które brzmią identycznie po polsku — nigdy nie pokazuj ich razem
// jako "usłysz głoskę, wybierz literę" (dziecko nie ma szans zgadnąć która).
export const HOMOPHONE_GROUPS: string[][] = [['u', 'ó']]

export function homophoneGroupOf(char: string): string[] {
  return HOMOPHONE_GROUPS.find((group) => group.includes(char)) ?? [char]
}

/**
 * Fraza ucząca litery, do wyświetlenia i do TTS. Dla liter na początku
 * słowa klasyczne "b jak balon". Dla liter w środku lub na końcu słowa
 * (`highlightIndex !== 0`, np. ą/ę/ń/y) — "ń jak w słowie koń", nie
 * "ń jak koń": to drugie sugerowałoby dziecku, że litera jest na początku.
 * `name` to to, co ma zabrzmieć/wyświetlić się jako nazwa litery (sam znak
 * na ekranie, `ttsName` w mowie — zob. `LetterEntry.ttsName`).
 */
export function letterPhrase(example: LetterExample, name: string): string {
  return example.highlightIndex === 0
    ? `${name} jak ${example.word}`
    : `${name} jak w słowie ${example.word}`
}

/** Losowy przykład litery, w miarę możliwości inny niż poprzedni. */
export function pickExample(
  entry: LetterEntry,
  rng: () => number = Math.random,
  previousWord?: string
): LetterExample {
  const pool = entry.examples.length > 1 ? entry.examples.filter((e) => e.word !== previousWord) : entry.examples
  return pool[Math.floor(rng() * pool.length)] ?? entry.examples[0]
}
