/** Jeden znak alfabetu obcego pokazywany na ekranie „Znaki po kolei”. */
export interface ScriptLetter {
  /** Znak, np. 'あ' albo 'ㄱ'. Klucz postępu i nagrania. */
  char: string
  /** Zapis łacinką pod znakiem, żeby rodzic wiedział, jak go czytać. */
  latin: string
  /** Słowo z tym znakiem, zapisane w danym alfabecie. */
  word: string
  /** Słowo łacinką i po polsku, np. 'ari — mrówka'. */
  meaning: string
  emoji: string
  /** Zdanie czytane przez lektora, np. 'あ、ありの あ'. */
  phrase: string
}

// Japoński: 46 znaków hiragany w kolejności tablicy gojūon. Lektor czyta
// „<znak>、<słowo>の <znak>” („a jak ari”). Słowa zapisane hiraganą, tak jak
// w japońskich tablicach dla dzieci. Dla „る” i „ん” nie ma prostych słów
// zaczynających się od nich, więc znak stoi w środku albo na końcu słowa,
// a „を” występuje tylko jako partykuła, stąd przykład „ほんを よむ”.
const KANA: [string, string, string, string, string][] = [
  ['あ', 'a', 'あり', 'ari — mrówka', '🐜'],
  ['い', 'i', 'いぬ', 'inu — pies', '🐶'],
  ['う', 'u', 'うさぎ', 'usagi — królik', '🐰'],
  ['え', 'e', 'えんぴつ', 'enpitsu — ołówek', '✏️'],
  ['お', 'o', 'おにぎり', 'onigiri — kulka ryżowa', '🍙'],
  ['か', 'ka', 'かさ', 'kasa — parasol', '☂️'],
  ['き', 'ki', 'きりん', 'kirin — żyrafa', '🦒'],
  ['く', 'ku', 'くま', 'kuma — niedźwiedź', '🐻'],
  ['け', 'ke', 'けむし', 'kemushi — gąsienica', '🐛'],
  ['こ', 'ko', 'こおり', 'koori — lód', '🧊'],
  ['さ', 'sa', 'さる', 'saru — małpa', '🐒'],
  ['し', 'shi', 'しか', 'shika — jeleń', '🦌'],
  ['す', 'su', 'すし', 'sushi — sushi', '🍣'],
  ['せ', 'se', 'せっけん', 'sekken — mydło', '🧼'],
  ['そ', 'so', 'そり', 'sori — sanki', '🛷'],
  ['た', 'ta', 'たこ', 'tako — ośmiornica', '🐙'],
  ['ち', 'chi', 'ちず', 'chizu — mapa', '🗺️'],
  ['つ', 'tsu', 'つき', 'tsuki — księżyc', '🌙'],
  ['て', 'te', 'てがみ', 'tegami — list', '✉️'],
  ['と', 'to', 'とり', 'tori — ptak', '🐦'],
  ['な', 'na', 'なす', 'nasu — bakłażan', '🍆'],
  ['に', 'ni', 'にんじん', 'ninjin — marchewka', '🥕'],
  ['ぬ', 'nu', 'ぬいぐるみ', 'nuigurumi — pluszak', '🧸'],
  ['ね', 'ne', 'ねこ', 'neko — kot', '🐱'],
  ['の', 'no', 'のこぎり', 'nokogiri — piła', '🪚'],
  ['は', 'ha', 'はな', 'hana — kwiat', '🌸'],
  ['ひ', 'hi', 'ひこうき', 'hikouki — samolot', '✈️'],
  ['ふ', 'fu', 'ふね', 'fune — statek', '🚢'],
  ['へ', 'he', 'へび', 'hebi — wąż', '🐍'],
  ['ほ', 'ho', 'ほし', 'hoshi — gwiazda', '⭐'],
  ['ま', 'ma', 'まど', 'mado — okno', '🪟'],
  ['み', 'mi', 'みかん', 'mikan — mandarynka', '🍊'],
  ['む', 'mu', 'むし', 'mushi — robaczek', '🐞'],
  ['め', 'me', 'めがね', 'megane — okulary', '👓'],
  ['も', 'mo', 'もも', 'momo — brzoskwinia', '🍑'],
  ['や', 'ya', 'やま', 'yama — góra', '⛰️'],
  ['ゆ', 'yu', 'ゆき', 'yuki — śnieg', '❄️'],
  ['よ', 'yo', 'よる', 'yoru — noc', '🌃'],
  ['ら', 'ra', 'らっぱ', 'rappa — trąbka', '🎺'],
  ['り', 'ri', 'りんご', 'ringo — jabłko', '🍎'],
  ['る', 'ru', 'くるま', 'kuruma — samochód', '🚗'],
  ['れ', 're', 'れもん', 'remon — cytryna', '🍋'],
  ['ろ', 'ro', 'ろうそく', 'rousoku — świeca', '🕯️'],
  ['わ', 'wa', 'わに', 'wani — krokodyl', '🐊'],
  ['を', 'o (wo)', 'ほんを よむ', 'hon o yomu — czytam książkę', '📖'],
  ['ん', 'n', 'でんしゃ', 'densha — pociąg', '🚃'],
]

export const HIRAGANA: ScriptLetter[] = KANA.map(([char, latin, word, meaning, emoji]) => ({
  char,
  latin,
  word,
  meaning,
  emoji,
  phrase: char === 'を' ? `を、${word}` : `${char}、${word}の ${char}`,
}))

// Koreański: 14 podstawowych spółgłosek i 10 samogłosek hangula, w kolejności
// z koreańskich elementarzy. Lektor mówi nazwę litery i słowo („기역, 기린”);
// samą literę ㄱ syntezator czyta różnie, nazwa brzmi zawsze tak samo.
// Samogłoska stoi w słowie zawsze z niemym ㅇ na początku (아기, 오리).
const JAMO: [string, string, string, string, string, string][] = [
  ['ㄱ', '기역', 'g/k', '기린', 'girin — żyrafa', '🦒'],
  ['ㄴ', '니은', 'n', '나비', 'nabi — motyl', '🦋'],
  ['ㄷ', '디귿', 'd/t', '다람쥐', 'daramjwi — wiewiórka', '🐿️'],
  ['ㄹ', '리을', 'r/l', '라면', 'ramyeon — zupa z makaronem', '🍜'],
  ['ㅁ', '미음', 'm', '모자', 'moja — czapka', '🧢'],
  ['ㅂ', '비읍', 'b/p', '바나나', 'banana — banan', '🍌'],
  ['ㅅ', '시옷', 's', '사과', 'sagwa — jabłko', '🍎'],
  ['ㅇ', '이응', 'nieme / ng', '우산', 'usan — parasol', '☂️'],
  ['ㅈ', '지읒', 'dż', '자동차', 'jadongcha — samochód', '🚗'],
  ['ㅊ', '치읓', 'cz', '치즈', 'chijeu — ser', '🧀'],
  ['ㅋ', '키읔', 'k', '코끼리', 'kokkiri — słoń', '🐘'],
  ['ㅌ', '티읕', 't', '토끼', 'tokki — królik', '🐰'],
  ['ㅍ', '피읖', 'p', '포도', 'podo — winogrona', '🍇'],
  ['ㅎ', '히읗', 'h', '하마', 'hama — hipopotam', '🦛'],
  ['ㅏ', '아', 'a', '아기', 'agi — niemowlę', '👶'],
  ['ㅑ', '야', 'ja', '야구', 'yagu — baseball', '⚾'],
  ['ㅓ', '어', 'o (otwarte)', '엄마', 'eomma — mama', '👩'],
  ['ㅕ', '여', 'jo (otwarte)', '여우', 'yeou — lis', '🦊'],
  ['ㅗ', '오', 'o', '오리', 'ori — kaczka', '🦆'],
  ['ㅛ', '요', 'jo', '요요', 'yoyo — jojo', '🪀'],
  ['ㅜ', '우', 'u', '우유', 'uyu — mleko', '🥛'],
  ['ㅠ', '유', 'ju', '유령', 'yuryeong — duch', '👻'],
  ['ㅡ', '으', 'y', '은행', 'eunhaeng — bank', '🏦'],
  ['ㅣ', '이', 'i', '인형', 'inhyeong — lalka', '🪆'],
]

export const HANGUL: ScriptLetter[] = JAMO.map(([char, name, latin, word, meaning, emoji]) => ({
  char,
  latin,
  word,
  meaning,
  emoji,
  phrase: `${name}, ${word}`,
}))
