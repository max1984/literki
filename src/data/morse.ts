export interface MorseEntry {
  /** Mała litera łacińska — q/v/x/y nie są w polskim alfabecie (`ALPHABET`), więc mają tu własną nazwę TTS. */
  letter: string
  /** Kod międzynarodowego alfabetu Morse'a: '.' kropka, '-' kreska (zweryfikowane z ITU-R M.1677-1). */
  code: string
  /**
   * Harcerskie słowo-klucz podzielone na sylaby: sylaba z „o”/„ó” to kreska, bez — kropka
   * (metoda ZHP). Test sprawdza, że ten podział naprawdę daje `code`. Litery spoza polskiego
   * alfabetu (q, v, x) i litera „y” (nigdy nie zaczyna polskiego słowa) nie mają słowa-klucza:
   * kod pokazujemy wtedy bez mnemotechniki.
   */
  mnemonic?: string[]
  /** Jak TTS ma wymówić nazwę litery — q/v/x nie mają w polskim ustalonej wymowy gołego znaku. */
  ttsName?: string
}

// Kolejność nauki: od najkrótszych kodów (e, t) do najdłuższych, tak jak w prawdziwej depeszy
// uczy się najpierw liter, które nadaje się najszybciej.
export const MORSE_ALPHABET: MorseEntry[] = [
  { letter: 'e', code: '.', mnemonic: ['Ełk'] },
  { letter: 't', code: '-', mnemonic: ['tom'] },
  { letter: 'a', code: '.-', mnemonic: ['a', 'zot'] },
  { letter: 'i', code: '..', mnemonic: ['i', 'gła'] },
  { letter: 'm', code: '--', mnemonic: ['mo', 'tor'] },
  { letter: 'n', code: '-.', mnemonic: ['no', 'ga'] },
  { letter: 's', code: '...', mnemonic: ['Sa', 'ha', 'ra'] },
  { letter: 'o', code: '---', mnemonic: ['O', 'po', 'czno'] },
  { letter: 'r', code: '.-.', mnemonic: ['ra', 'tow', 'nik'] },
  { letter: 'u', code: '..-', mnemonic: ['Ur', 'sy', 'nów'] },
  { letter: 'k', code: '-.-', mnemonic: ['ko', 'la', 'no'] },
  { letter: 'd', code: '-..', mnemonic: ['do', 'li', 'na'] },
  { letter: 'g', code: '--.', mnemonic: ['go', 'spo', 'da'] },
  { letter: 'w', code: '.--', mnemonic: ['wi', 'no', 'rośl'], ttsName: 'wu' },
  { letter: 'h', code: '....', mnemonic: ['ha', 'la', 'bar', 'da'] },
  { letter: 'f', code: '..-.', mnemonic: ['fi', 'lan', 'tro', 'pia'] },
  { letter: 'l', code: '.-..', mnemonic: ['Le', 'o', 'ni', 'das'] },
  { letter: 'p', code: '.--.', mnemonic: ['Pe', 'lo', 'po', 'nez'] },
  { letter: 'b', code: '-...', mnemonic: ['bo', 'ta', 'ni', 'ka'] },
  { letter: 'c', code: '-.-.', mnemonic: ['co', 'raz', 'moc', 'niej'] },
  { letter: 'z', code: '--..', mnemonic: ['Zło', 'to', 'ry', 'ja'], ttsName: 'zet' },
  { letter: 'j', code: '.---', mnemonic: ['jed', 'no', 'kon', 'no'] },
  { letter: 'q', code: '--.-', ttsName: 'ku' },
  { letter: 'v', code: '...-', ttsName: 'fau' },
  { letter: 'x', code: '-..-', ttsName: 'iks' },
  { letter: 'y', code: '-.--', ttsName: 'igrek' },
]

/** Nazwa litery dla TTS: `ttsName`, gdy syntezator nie zgadłby sam goły znak. */
export const morseTtsName = (entry: MorseEntry) => entry.ttsName ?? entry.letter

/** Zdanie czytane przez lektora: mnemotechnika albo — bez niej — sam kod słowami. */
export function morsePhrase(entry: MorseEntry): string {
  const name = morseTtsName(entry)
  if (!entry.mnemonic) return `${name}, jak ${spokenCode(entry.code)}`
  return `${name}, jak ${entry.mnemonic.join('')}`
}

/**
 * Napis na ekranie: zawsze gołą literą, nie `ttsName` (ten jest tylko do wymowy — "wu", "ku"
 * na ekranie myliłyby się z inną literą). Bez mnemotechniki dwukropek zamiast "jak": napisane
 * "q, jak długo" czyta się jak pytanie „jak długo”, dwukropek tej dwuznaczności nie ma.
 */
export function morseDisplay(entry: MorseEntry): string {
  if (!entry.mnemonic) return `${entry.letter}: ${spokenCode(entry.code)}`
  return `${entry.letter}, jak ${entry.mnemonic.join('')}`
}

const SYMBOL_NAME: Record<'.' | '-', string> = { '.': 'krótko', '-': 'długo' }

/** Kod słowami, do zdań bez mnemotechniki: „krótko, długo, krótko”. */
export function spokenCode(code: string): string {
  return [...code].map((s) => SYMBOL_NAME[s as '.' | '-']).join(', ')
}
