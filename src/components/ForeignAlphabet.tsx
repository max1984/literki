import { HANGUL, HIRAGANA, type ScriptLetter } from '../data/scripts'
import { useProgress } from '../store/progress'
import { AlphabetIntro, type IntroEntry } from './AlphabetIntro'

const toEntries = (letters: ScriptLetter[]): IntroEntry[] =>
  letters.map((l) => ({
    key: l.char,
    glyph: l.char,
    tile: l.char,
    emoji: l.emoji,
    phrase: l.phrase,
    hint: `${l.char} = ${l.latin} · ${l.meaning}`,
  }))

const SCRIPTS = {
  ja: {
    title: 'Japoński · Hiragana', entries: toEntries(HIRAGANA), voice: 'ja-JP', listenLabel: '🔊 きいて',
    color: '#dc2626', shadow: '#991b1b', softBg: '#fee2e2', softBorder: '#fca5a5',
  },
  ko: {
    title: 'Koreański · Hangul', entries: toEntries(HANGUL), voice: 'ko-KR', listenLabel: '🔊 들어 봐',
    color: '#1d4ed8', shadow: '#1e3a8a', softBg: '#dbeafe', softBorder: '#93c5fd',
  },
} as const

/** Znaki japońskiej hiragany albo koreańskiego hangula po kolei, jak angielskie ABC. */
export function ForeignAlphabet({ code, onBack }: { code: 'ja' | 'ko'; onBack: () => void }) {
  const script = SCRIPTS[code]
  const learned = useProgress((s) => s.learnedForeignLetters?.[code]) ?? []
  const markForeignLetter = useProgress((s) => s.markForeignLetter)
  return (
    <AlphabetIntro
      {...script}
      entries={script.entries}
      audioPrefix={`${code}-abc`}
      learned={learned}
      onMark={(key) => markForeignLetter(code, key)}
      onBack={onBack}
    />
  )
}

