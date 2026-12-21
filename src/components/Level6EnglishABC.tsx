import { ENGLISH_ALPHABET } from '../data/english'
import { useProgress } from '../store/progress'
import { AlphabetIntro, type IntroEntry } from './AlphabetIntro'

const ENTRIES: IntroEntry[] = ENGLISH_ALPHABET.map((e) => ({
  key: e.letter,
  glyph: `${e.letter.toUpperCase()}${e.letter}`,
  tile: e.letter.toUpperCase(),
  emoji: e.emoji,
  phrase: e.phrase,
}))

/** Poziom 6: alfabet angielski po kolei, „G is for green”, czytane po angielsku. */
export function Level6EnglishABC({ onBack }: { onBack: () => void }) {
  const learned = useProgress((s) => s.learnedEnglishLetters)
  const markEnglishLetter = useProgress((s) => s.markEnglishLetter)
  return (
    <AlphabetIntro
      title="Angielski · ABC"
      entries={ENTRIES}
      voice="en-GB"
      audioPrefix="en-abc"
      listenLabel="🔊 Listen"
      color="#0f766e"
      shadow="#134e4a"
      softBg="#ccfbf1"
      softBorder="#5eead4"
      learned={learned}
      onMark={markEnglishLetter}
      onBack={onBack}
    />
  )
}
