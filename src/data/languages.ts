import { ENGLISH_WORDS } from './english'

export interface ForeignLanguage {
  /** Klucz postępu i trasy, np. 'it'. */
  code: 'it' | 'ja' | 'ko'
  name: string
  flag: string
  /** Głos syntezatora mowy (BCP 47). */
  voice: string
  /** Słówko w danym języku dla angielskiego klucza z ENGLISH_WORDS (stąd obrazek). */
  words: Record<string, string>
}

export interface VocabEntry {
  word: string
  emoji: string
}

// Słówka ze słuchu w kolejnych językach — ta sama zasada co poziom angielski:
// dziecko słyszy słowo i wybiera obrazek, słowa nie widzi. Obrazki są wspólne
// z angielską listą. Japoński zapisany kaną (hiragana/katakana), żeby lektor
// przeczytał dokładnie to słowo, a nie inną lekturę znaku kanji. W koreańskim
// nie ma „pear”: 배 znaczy też „łódź”, więc obrazek nie byłby jednoznaczny.
// Z tego samego powodu nie dodawać (dziecko tylko słyszy słowo):
// - japoński: cloud (くも = pająk), nose (はな = kwiat), foot i leg razem (あし),
//   octopus i kite razem (たこ), rain i sweets razem (あめ), tooth (samo は lektor może przeczytać „wa”);
// - koreański: ship (배 = łódź), crab (게 brzmi jak 개, pies), eye razem ze śniegiem (눈);
// - włoski: baby (bambino to też chłopiec).
export const FOREIGN_LANGUAGES: ForeignLanguage[] = [
  {
    code: 'it',
    name: 'Włoski',
    flag: '🇮🇹',
    voice: 'it-IT',
    words: {
      cat: 'gatto', dog: 'cane', sun: 'sole', moon: 'luna', apple: 'mela', ball: 'palla',
      house: 'casa', tree: 'albero', fish: 'pesce', bird: 'uccello', car: 'macchina', book: 'libro',
      milk: 'latte', egg: 'uovo', star: 'stella', bear: 'orso', duck: 'anatra', flower: 'fiore',
      banana: 'banana', pig: 'maiale', cow: 'mucca', horse: 'cavallo', lion: 'leone', frog: 'rana',
      rabbit: 'coniglio', mouse: 'topo', cake: 'torta', bread: 'pane', cheese: 'formaggio',
      orange: 'arancia', pear: 'pera', train: 'treno', boat: 'barca', plane: 'aereo', key: 'chiave',
      heart: 'cuore', pizza: 'pizza', elephant: 'elefante', monkey: 'scimmia', snake: 'serpente',
      bee: 'ape', penguin: 'pinguino', shoe: 'scarpa', bed: 'letto', chair: 'sedia',
      umbrella: 'ombrello', bike: 'bicicletta', carrot: 'carota', strawberry: 'fragola',
      tiger: 'tigre', zebra: 'zebra', giraffe: 'giraffa', fox: 'volpe', wolf: 'lupo',
      panda: 'panda', koala: 'koala', owl: 'gufo', chicken: 'gallina', sheep: 'pecora',
      goat: 'capra', turtle: 'tartaruga', butterfly: 'farfalla', spider: 'ragno', rainbow: 'arcobaleno',
      watermelon: 'anguria', lemon: 'limone', peach: 'pesca', pineapple: 'ananas', tomato: 'pomodoro',
      potato: 'patata', corn: 'mais', mushroom: 'fungo', chocolate: 'cioccolato', cookie: 'biscotto',
      hat: 'cappello', bus: 'autobus', shark: 'squalo', whale: 'balena', dolphin: 'delfino',
      kangaroo: 'canguro', hippo: 'ippopotamo', crocodile: 'coccodrillo', camel: 'cammello', snail: 'lumaca',
      ant: 'formica', dinosaur: 'dinosauro', grapes: 'uva', cherries: 'ciliegie', 'ice cream': 'gelato',
      rocket: 'razzo', helicopter: 'elicottero', robot: 'robot', balloon: 'palloncino', guitar: 'chitarra',
    },
  },
  {
    code: 'ja',
    name: 'Japoński',
    flag: '🇯🇵',
    voice: 'ja-JP',
    words: {
      cat: 'ねこ', dog: 'いぬ', sun: 'たいよう', moon: 'つき', apple: 'りんご', ball: 'ボール',
      house: 'いえ', tree: 'き', fish: 'さかな', bird: 'とり', car: 'くるま', book: 'ほん',
      milk: 'ぎゅうにゅう', egg: 'たまご', star: 'ほし', bear: 'くま', duck: 'あひる', flower: 'はな',
      banana: 'バナナ', pig: 'ぶた', cow: 'うし', horse: 'うま', lion: 'ライオン', frog: 'かえる',
      rabbit: 'うさぎ', mouse: 'ねずみ', cake: 'ケーキ', bread: 'パン', cheese: 'チーズ',
      orange: 'オレンジ', pear: 'なし', train: 'でんしゃ', boat: 'ふね', plane: 'ひこうき', key: 'かぎ',
      heart: 'ハート', pizza: 'ピザ', elephant: 'ぞう', monkey: 'さる', snake: 'へび',
      bee: 'はち', penguin: 'ペンギン', shoe: 'くつ', bed: 'ベッド', chair: 'いす',
      umbrella: 'かさ', bike: 'じてんしゃ', carrot: 'にんじん', strawberry: 'いちご',
      tiger: 'とら', zebra: 'シマウマ', giraffe: 'キリン', fox: 'きつね', wolf: 'おおかみ',
      panda: 'パンダ', koala: 'コアラ', owl: 'ふくろう', chicken: 'にわとり', sheep: 'ひつじ',
      goat: 'やぎ', turtle: 'かめ', butterfly: 'ちょうちょ', spider: 'くも', rainbow: 'にじ',
      watermelon: 'すいか', lemon: 'レモン', peach: 'もも', pineapple: 'パイナップル', tomato: 'トマト',
      potato: 'じゃがいも', corn: 'とうもろこし', mushroom: 'きのこ', chocolate: 'チョコレート', cookie: 'クッキー',
      hat: 'ぼうし', bus: 'バス', shark: 'さめ', whale: 'くじら', dolphin: 'いるか',
      kangaroo: 'カンガルー', hippo: 'カバ', crocodile: 'ワニ', camel: 'ラクダ', snail: 'かたつむり',
      ant: 'あり', dinosaur: 'きょうりゅう', grapes: 'ぶどう', cherries: 'さくらんぼ', 'ice cream': 'アイスクリーム',
      rocket: 'ロケット', helicopter: 'ヘリコプター', robot: 'ロボット', balloon: 'ふうせん', guitar: 'ギター',
    },
  },
  {
    code: 'ko',
    name: 'Koreański',
    flag: '🇰🇷',
    voice: 'ko-KR',
    words: {
      cat: '고양이', dog: '강아지', sun: '해', moon: '달', apple: '사과', ball: '공',
      house: '집', tree: '나무', fish: '물고기', bird: '새', car: '자동차', book: '책',
      milk: '우유', egg: '달걀', star: '별', bear: '곰', duck: '오리', flower: '꽃',
      banana: '바나나', pig: '돼지', cow: '소', horse: '말', lion: '사자', frog: '개구리',
      rabbit: '토끼', mouse: '쥐', cake: '케이크', bread: '빵', cheese: '치즈',
      orange: '오렌지', train: '기차', boat: '배', plane: '비행기', key: '열쇠',
      heart: '하트', pizza: '피자', elephant: '코끼리', monkey: '원숭이', snake: '뱀',
      bee: '벌', penguin: '펭귄', shoe: '신발', bed: '침대', chair: '의자',
      umbrella: '우산', bike: '자전거', carrot: '당근', strawberry: '딸기',
      tiger: '호랑이', zebra: '얼룩말', giraffe: '기린', fox: '여우', wolf: '늑대',
      panda: '판다', koala: '코알라', owl: '올빼미', chicken: '닭', sheep: '양',
      goat: '염소', turtle: '거북이', butterfly: '나비', spider: '거미', rainbow: '무지개',
      watermelon: '수박', lemon: '레몬', peach: '복숭아', pineapple: '파인애플', tomato: '토마토',
      potato: '감자', corn: '옥수수', mushroom: '버섯', chocolate: '초콜릿', cookie: '쿠키',
      hat: '모자', bus: '버스', shark: '상어', whale: '고래', dolphin: '돌고래',
      kangaroo: '캥거루', hippo: '하마', crocodile: '악어', camel: '낙타', snail: '달팽이',
      ant: '개미', dinosaur: '공룡', grapes: '포도', cherries: '체리', 'ice cream': '아이스크림',
      rocket: '로켓', helicopter: '헬리콥터', robot: '로봇', balloon: '풍선', guitar: '기타',
    },
  },
]

/** Lista słówek danego języka z obrazkami z ENGLISH_WORDS. */
export function vocabFor(lang: ForeignLanguage): VocabEntry[] {
  return Object.entries(lang.words).map(([key, word]) => ({
    word,
    emoji: ENGLISH_WORDS.find((w) => w.word === key)?.emoji ?? '',
  }))
}

/**
 * Słowo ogólne → jego przykłady (po obrazkach, więc działa w każdym języku). Przy pytaniu
 * o „bird” obrazek pingwina byłby też poprawną odpowiedzią, więc ogólne słowo i jego
 * przykłady nigdy nie trafiają razem do jednego pytania. Przykłady między sobą mogą
 * (kaczka i sowa to różne ptaki).
 */
export const CATEGORY_EMOJI: Record<string, string[]> = {
  '🐦': ['🦆', '🐧', '🦉', '🦅', '🐔', '🦜', '🦩'],
  '🐟': ['🦈', '🐳', '🐬'],
  '🌸': ['🌹', '🌻'],
  '⚽': ['🏀', '🎾'],
  '🚗': ['🚕', '🚒', '🚑'],
  '🍬': ['🍭', '🍫', '🍪'],
  // Na obrazku deszczu jest chmura, na fali woda, a miś też jest niedźwiedziem.
  '🌧️': ['☁️', '💧'],
  '💧': ['🌊'],
  '🐻': ['🧸'],
  '⛵': ['🚢'],
  '🚲': ['🏍️'],
}

/** Obrazki, których nie można pokazać obok `emoji` (jego kategoria albo jej przykłady). */
export function clashingEmoji(emoji: string): Set<string> {
  const out = new Set<string>()
  for (const [general, members] of Object.entries(CATEGORY_EMOJI)) {
    if (emoji === general) members.forEach((m) => out.add(m))
    if (members.includes(emoji)) out.add(general)
  }
  return out
}

/** Losowe błędne odpowiedzi z tej samej listy (bez poprawnego słowa i bez obrazków, które też by pasowały). */
export function pickVocabDistractors(
  words: VocabEntry[],
  correctWord: string,
  count: number,
  rng: () => number = Math.random
): VocabEntry[] {
  const correct = words.find((w) => w.word === correctWord)
  const clash = correct ? clashingEmoji(correct.emoji) : new Set<string>()
  const available = words.filter((w) => w.word !== correctWord && !clash.has(w.emoji))
  const picked: VocabEntry[] = []
  while (picked.length < count && available.length > 0) {
    picked.push(available.splice(Math.floor(rng() * available.length), 1)[0])
  }
  return picked
}
