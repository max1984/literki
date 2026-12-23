import { WORDS } from './words'

export interface ReadingWord {
  word: string
  emoji: string
}

/** Dwuznaki, ą/ę, ó, zmiękczenia kreską i przez „i” (ci, ni, si, zi): trudniejsze w czytaniu. */
const HARD_SPELLING = /ch|sz|cz|rz|dz|dź|dż|[ąęćńśźó]|[cnsz]i/

export function isHardToRead(word: string): boolean {
  return HARD_SPELLING.test(word)
}

// Wyrazy tylko do czytania (poziom „Czytam sam!”), poza prostymi CV-CV z WORDS.
// Kolejność w pliku jest tematyczna; o kolejności w nauce decyduje READING_WORDS.
// Nowe słowo: obrazek ma być jednoznaczny, a jeśli pasuje też do innego wyrazu,
// dopisz oba do LOOKALIKES.
const EXTRA_WORDS: Record<string, string> = {
  // zwierzęta
  kot: '🐱', lew: '🦁', tygrys: '🐯', lampart: '🐆', lis: '🦊', wilk: '🐺', pies: '🐶', pudel: '🐩',
  krowa: '🐄', byk: '🐂', bizon: '🦬', mamut: '🦣', słoń: '🐘', owca: '🐑', baran: '🐏', świnia: '🐷', dzik: '🐗',
  koń: '🐎', jednorożec: '🦄', zebra: '🦓', żyrafa: '🦒', wielbłąd: '🐫', jeleń: '🦌', hipopotam: '🦛',
  nosorożec: '🦏', małpa: '🐒', goryl: '🦍', kangur: '🦘', panda: '🐼', koala: '🐨', niedźwiedź: '🐻',
  leniwiec: '🦥', szop: '🦝', bóbr: '🦫', jeż: '🦔', królik: '🐰', mysz: '🐭', szczur: '🐀', chomik: '🐹',
  wiewiórka: '🐿️', nietoperz: '🦇', ptak: '🐦', kogut: '🐓', pisklę: '🐣', indyk: '🦃', paw: '🦚', papuga: '🦜',
  flaming: '🦩', pingwin: '🐧', kaczka: '🦆', łabędź: '🦢', gołąb: '🕊️', orzeł: '🦅', krokodyl: '🐊',
  jaszczurka: '🦎', dinozaur: '🦕', smok: '🐉', wąż: '🐍', żółw: '🐢', delfin: '🐬', rekin: '🦈', wieloryb: '🐳',
  ośmiornica: '🐙', krab: '🦀', krewetka: '🦐', muszla: '🐚', ślimak: '🐌', motyl: '🦋', biedronka: '🐞',
  pszczoła: '🐝', mrówka: '🐜', mucha: '🪰', komar: '🦟', pająk: '🕷️', pajęczyna: '🕸️', skorpion: '🦂',
  robak: '🪱', gąsienica: '🐛', żuk: '🪲', gniazdo: '🪺',
  // jedzenie i picie
  arbuz: '🍉', ananas: '🍍', banan: '🍌', cytryna: '🍋', jabłko: '🍎', gruszka: '🍐', czereśnie: '🍒',
  winogrona: '🍇', truskawka: '🍓', brzoskwinia: '🍑', mango: '🥭', kokos: '🥥', pomarańcza: '🍊', jagody: '🫐',
  pomidor: '🍅', oliwka: '🫒', awokado: '🥑', bakłażan: '🍆', ziemniak: '🥔', marchewka: '🥕', kukurydza: '🌽',
  papryka: '🫑', ogórek: '🥒', sałata: '🥬', brokuł: '🥦', czosnek: '🧄', cebula: '🧅', kasztan: '🌰',
  fasola: '🫘', chleb: '🍞', bagietka: '🥖', rogal: '🥐', precel: '🥨', kanapka: '🥪', gofr: '🧇',
  naleśniki: '🥞', mięso: '🥩', boczek: '🥓', hamburger: '🍔', frytki: '🍟', pizza: '🍕', sałatka: '🥗',
  popcorn: '🍿', ser: '🧀', masło: '🧈', sól: '🧂', ryż: '🍚', makaron: '🍝', pierogi: '🥟🥟', tort: '🎂',
  babeczka: '🧁', ciastko: '🍪', pączek: '🍩', czekolada: '🍫', cukierek: '🍬', lizak: '🍭', miód: '🍯',
  mleko: '🥛', herbata: '🍵', sok: '🧃', butelka: '🍼', lód: '🧊',
  // pojazdy i podróże
  auto: '🚗', taksówka: '🚕', autobus: '🚌', karetka: '🚑', straż: '🚒', radiowóz: '🚓', ciężarówka: '🚚',
  wyścigówka: '🏎️', traktor: '🚜', tramwaj: '🚋', pociąg: '🚆', lokomotywa: '🚂', rower: '🚲', motor: '🏍️',
  skuter: '🛵', hulajnoga: '🛴', deskorolka: '🛹', samolot: '✈️', helikopter: '🚁', rakieta: '🚀', satelita: '🛰️',
  ufo: '🛸', statek: '🚢', łódka: '⛵', motorówka: '🚤', kajak: '🛶', kotwica: '⚓', sanki: '🛷',
  spadochron: '🪂', światła: '🚦', walizka: '🧳', kompas: '🧭', namiot: '⛺',
  // przyroda i pogoda
  drzewo: '🌳', las: '🌲🌲🌲', palma: '🌴', choinka: '🎄', kaktus: '🌵', kwiat: '🌼', tulipan: '🌷', róża: '🌹',
  słonecznik: '🌻', koniczyna: '🍀', liść: '🍁', grzyb: '🍄', zboże: '🌾', drewno: '🪵', kamień: '🪨',
  pióro: '🪶', księżyc: '🌙', gwiazda: '⭐', słońce: '🌞', chmura: '☁️', deszcz: '🌧️', burza: '⛈️',
  błyskawica: '⚡', tornado: '🌪️', tęcza: '🌈', śnieg: '❄️', bałwan: '⛄', ogień: '🔥', wulkan: '🌋', góra: '⛰️',
  wyspa: '🏝️', plaża: '🏖️', pustynia: '🏜️', planeta: '🪐', ziemia: '🌍', kometa: '☄️',
  // ciało
  nos: '👃', oko: '👁️', oczy: '👀', ucho: '👂', usta: '👄', język: '👅', ząb: '🦷', ręka: '✋', palec: '👆',
  stopa: '🦶', kość: '🦴', mózg: '🧠', serce: '❤️', ślady: '👣',
  // postacie
  dziecko: '👶', chłopiec: '👦', dziewczynka: '👧', babcia: '👵', dziadek: '👴', król: '🤴', królowa: '👸',
  policjant: '👮', żołnierz: '💂', mikołaj: '🎅', elf: '🧝', wróżka: '🧚', czarodziej: '🧙',
  wampir: '🧛', klaun: '🤡', duch: '👻', kosmita: '👽', robot: '🤖', lalka: '🪆', miś: '🧸',
  // dom
  dom: '🏠', zamek: '🏰', kościół: '⛪', szkoła: '🏫', szpital: '🏥', fabryka: '🏭', wieża: '🗼', most: '🌉',
  fontanna: '⛲', cegła: '🧱', drzwi: '🚪', okno: '🪟', lustro: '🪞', krzesło: '🪑', łóżko: '🛏️', wanna: '🛁',
  prysznic: '🚿', toaleta: '🚽', mydło: '🧼', szczoteczka: '🪥', papier: '🧻', miotła: '🧹', wiadro: '🪣',
  gąbka: '🧽', kosz: '🗑️', koszyk: '🧺', wózek: '🛒', klucz: '🔑', kłódka: '🔒', czajnik: '🫖', dzban: '🏺',
  miska: '🥣', talerz: '🍽️', łyżka: '🥄', nóż: '🔪', żarówka: '💡', latarka: '🔦', świeca: '🕯️', bateria: '🔋',
  wtyczka: '🔌', zegar: '🕰️', zegarek: '⌚', budzik: '⏰', termometr: '🌡️',
  // przedmioty i narzędzia
  telefon: '📱', komputer: '💻', klawiatura: '⌨️', drukarka: '🖨️', telewizor: '📺', radio: '📻', aparat: '📷',
  kamera: '🎥', mikrofon: '🎤', słuchawki: '🎧', głośnik: '🔊', książka: '📖', zeszyt: '📓', gazeta: '📰',
  list: '✉️', paczka: '📦', prezent: '🎁', ołówek: '✏️', długopis: '🖊️', kredka: '🖍️', pędzel: '🖌️',
  farby: '🎨', nożyczki: '✂️', linijka: '📏', ekierka: '📐', spinacz: '📎', pinezka: '📌', kalendarz: '📅',
  plecak: '🎒', torba: '👜', młotek: '🔨', śruba: '🔩', śrubokręt: '🪛', siekiera: '🪓', drabina: '🪜',
  magnes: '🧲', łańcuch: '⛓️', hak: '🪝', igła: '🪡', nitka: '🧵', wełna: '🧶', agrafka: '🧷',
  mikroskop: '🔬', teleskop: '🔭', strzykawka: '💉', tabletka: '💊', plaster: '🩹', moneta: '🪙', diament: '💎',
  flaga: '🚩',
  // ubrania
  but: '👟', kozak: '👢', sandał: '👡', klapki: '🩴', skarpety: '🧦', spodnie: '👖', spodenki: '🩳',
  sukienka: '👗', koszulka: '👕', krawat: '👔', płaszcz: '🧥', czapka: '🧢', kapelusz: '👒', kask: '⛑️',
  hełm: '🪖', szalik: '🧣', rękawiczki: '🧤', okulary: '👓', gogle: '🥽', parasol: '☂️', korona: '👑',
  pierścionek: '💍', szminka: '💄',
  // zabawa, sport, muzyka
  piłka: '⚽', tenis: '🎾', bramka: '🥅', hokej: '🏒', golf: '⛳', boks: '🥊', rakietka: '🏓', kręgle: '🎳',
  narty: '🎿', łyżwy: '⛸️', rolki: '🛼', łuk: '🏹', tarcza: '🎯', medal: '🏅', puchar: '🏆', wędka: '🎣',
  balon: '🎈', latawiec: '🪁', jojo: '🪀', bumerang: '🪃', kostka: '🎲', karty: '🃏', pionek: '♟️',
  karuzela: '🎠', zjeżdżalnia: '🛝', cyrk: '🎪', bilet: '🎟️', maska: '🎭', fajerwerki: '🎆',
  gitara: '🎸', skrzypce: '🎻', trąbka: '🎺', saksofon: '🎷', bęben: '🥁', fortepian: '🎹', akordeon: '🪗',
  dzwonek: '🔔',
  // liczby (zero jest w WORDS)
  jeden: '1️⃣', dwa: '2️⃣', trzy: '3️⃣', cztery: '4️⃣', pięć: '5️⃣', sześć: '6️⃣', siedem: '7️⃣', osiem: '8️⃣',
  dziewięć: '9️⃣',
}

/**
 * Wyrazy do samodzielnego czytania, od najłatwiejszych: najpierw proste CV-CV z
 * poziomu 3, potem bez trudnej pisowni, na końcu z dwuznakami i zmiękczeniami;
 * w każdej grupie krótsze wcześniej.
 */
export const READING_WORDS: ReadingWord[] = [
  ...WORDS.map(({ word, emoji }) => ({ word, emoji })),
  ...Object.entries(EXTRA_WORDS)
    .map(([word, emoji]) => ({ word, emoji }))
    .sort((a, b) => Number(isHardToRead(a.word)) - Number(isHardToRead(b.word)) || a.word.length - b.word.length),
]

/**
 * Grupy wyrazów, których obrazki dziecko mogłoby słusznie uznać za pasujące
 * nawzajem (sowa to też ptak, „zamek” to i budowla, i zamek w drzwiach).
 * Dwa wyrazy z jednej grupy nigdy nie są opcjami w tym samym pytaniu.
 */
export const LOOKALIKES: string[][] = [
  'ptak mewa kura kogut pisklę sowa indyk paw papuga flaming pingwin kaczka łabędź gołąb orzeł',
  'gniazdo jajo pisklę',
  'kot koty lew tygrys lampart',
  'pies pudel wilk lis lisy',
  'krowa byk bizon',
  'mamut słoń',
  'owca baran koza lama',
  'świnia dzik',
  'koń jednorożec zebra karuzela',
  'małpa goryl leniwiec',
  'niedźwiedź miś panda koala',
  'mysz szczur chomik wiewiórka szop bóbr',
  'krokodyl jaszczurka dinozaur smok',
  'ryba rekin delfin wieloryb foka',
  'ryba wędka',
  'krab krewetka raki',
  'robak gąsienica żuk żuki mrówka mucha komar pająk skorpion biedronka pszczoła wąż',
  'pająk pajęczyna',
  'muszla ślimak',
  'sałata sałatka brokuł',
  'papryka pomidor',
  'pomarańcza mango brzoskwinia',
  'chleb bagietka rogal kanapka precel hamburger',
  'mięso boczek hamburger kanapka',
  'zupa miska ryż makaron sałatka talerz',
  'ryż zboże',
  'ser sery masło',
  'tort babeczka ciastko pączek czekolada',
  'cukierek lizak czekolada',
  'kawa herbata czajnik',
  'mleko butelka',
  'woda fala deszcz fontanna wanna prysznic lód',
  'lód kostka mydło',
  'lód lody',
  'auto taksówka autobus karetka straż radiowóz ciężarówka wyścigówka traktor tramwaj',
  'pociąg lokomotywa tramwaj autobus tory',
  'rower motor skuter hulajnoga',
  'statek łódka motorówka kajak',
  'ufo kosmita rakieta satelita',
  'drzewo las palma choinka',
  'las drzewo drewno',
  'liść koniczyna kwiat',
  'kwiat tulipan róża słonecznik',
  'lato słońce plaża wyspa palma',
  'fala plaża wyspa',
  'plaża parasol',
  'chmura deszcz burza błyskawica tornado',
  'śnieg bałwan',
  'ogień świeca fajerwerki',
  'góra wulkan lawa pustynia',
  'pustynia kaktus',
  'ziemia planeta kometa gwiazda księżyc',
  'ziemia mapa',
  'oko oczy okulary gogle',
  'ręka palec łapa rękawiczki',
  'noga stopa ślady łapa',
  'mama tata dziecko chłopiec dziewczynka babcia dziadek król królowa policjant żołnierz mikołaj elf wróżka czarodziej wampir klaun lalka',
  'król królowa korona',
  'dom domy zamek kościół szkoła szpital fabryka wieża',
  'zamek kłódka klucz',
  'krzesło sofa łóżko',
  'kosz koszyk wózek wiadro',
  'miotła szczoteczka gąbka',
  'żarówka latarka świeca światła',
  'bateria wtyczka',
  'zegar zegarek budzik',
  'komputer klawiatura drukarka telewizor telefon',
  'kino kamera aparat telewizor popcorn bilet',
  'radio mikrofon słuchawki głośnik',
  'książka zeszyt gazeta list papier kalendarz',
  'papier rolki',
  'paczka prezent',
  'ołówek długopis kredka pędzel pióro farby',
  'linijka ekierka',
  'spinacz pinezka agrafka',
  'plecak torba walizka',
  'igła nitka wełna lina agrafka',
  'strzykawka igła',
  'mikroskop teleskop lupa',
  'kasa moneta',
  'but buty kozak sandał klapki rolki łyżwy',
  'spodnie spodenki',
  'koszulka krawat płaszcz sukienka',
  'czapka kapelusz kask hełm',
  'pierścionek diament',
  'flaga meta golf',
  'piłka tenis bramka',
  'tenis rakietka',
  'łuk tarcza',
  'boks rękawiczki',
  'cyrk namiot',
  'medal puchar',
  'śruba śrubokręt',
  'nóż piła siekiera',
  'talerz nóż łyżka',
  'drabina zjeżdżalnia',
  'sok jabłko',
  'nuta fortepian',
].map((group) => group.split(' '))

const segmenter = new Intl.Segmenter()
/** Pojedyncze obrazki każdego wyrazu („koty” → 🐱), policzone raz. */
const PICTURES = new Map(
  READING_WORDS.map(({ word, emoji }) => [word, new Set(Array.from(segmenter.segment(emoji), (s) => s.segment))])
)

/** Numery grup LOOKALIKES, w których jest wyraz: porównania idą przez całą listę przy każdym pytaniu. */
const GROUPS = new Map(
  READING_WORDS.map(({ word }) => [word, LOOKALIKES.flatMap((group, i) => (group.includes(word) ? [i] : []))])
)

/** Czy obrazki obu wyrazów mogą się pomylić w jednym pytaniu. */
export function areLookalikes(a: ReadingWord, b: ReadingWord): boolean {
  const ofB = PICTURES.get(b.word)
  if ([...(PICTURES.get(a.word) ?? [])].some((p) => ofB?.has(p))) return true
  const groupsOfB = GROUPS.get(b.word)
  return (GROUPS.get(a.word) ?? []).some((group) => groupsOfB?.includes(group))
}

/** Wyrazy, które da się pokazać obok `correct` i które zaczynają się tak samo: dwiema literami albo choć jedną. */
function sameOpening(correct: ReadingWord, available: ReadingWord[]): ReadingWord[] {
  const starting = (length: number) => available.filter((w) => w.word.slice(0, length) === correct.word.slice(0, length))
  const two = starting(2)
  return two.length > 0 ? two : starting(1)
}

/**
 * Błędne obrazki. Żaden nie pasuje do czytanego wyrazu, ale jeden zawsze zaczyna się
 * tak samo (kot i koza), więc nie da się odpowiedzieć po samej pierwszej literze.
 */
export function pickReadingDistractors(
  correct: ReadingWord,
  count: number,
  rng: () => number = Math.random
): ReadingWord[] {
  const draw = (from: ReadingWord[]) => from.splice(Math.min(Math.floor(rng() * from.length), from.length - 1), 1)[0]
  const available = READING_WORDS.filter((w) => w.word !== correct.word && !areLookalikes(w, correct))
  const picked = [draw(sameOpening(correct, available)) ?? draw(available)]
  while (picked.length < count && available.length > 0) {
    const next = draw(available)
    if (!picked.some((p) => p === next || areLookalikes(p, next))) picked.push(next)
  }
  return picked
}

/** Ile nieprzeczytanych jeszcze wyrazów jest naraz w grze. */
export const READING_WINDOW = 15
