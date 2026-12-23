import { ALPHABET, letterPhrase } from '../data/alphabet'
import { levelInfo } from '../data/levels'
import { useProgress } from '../store/progress'
import { AlphabetIntro, type IntroEntry } from './AlphabetIntro'

const ENTRIES: IntroEntry[] = ALPHABET.map(({ char, upper, examples: [example], ttsName }) => ({
  key: char,
  audioKey: `letter-${char}-${example.word}`,
  glyph: `${upper}${char}`,
  tile: char,
  emoji: example.emoji,
  phrase: letterPhrase(example, char),
  speech: letterPhrase(example, ttsName ?? char),
}))

/** Polski alfabet po kolei: „a jak auto”. Bez quizu, żeby poznać litery, zanim się je zgaduje. */
export function PolishAlphabet({ onBack }: { onBack: () => void }) {
  const learned = useProgress((s) => s.learnedAlphabet)
  const markAlphabet = useProgress((s) => s.markAlphabet)
  const { title, color, shadow } = levelInfo('abc')
  return (
    <AlphabetIntro
      title={title}
      entries={ENTRIES}
      voice="pl-PL"
      audioPrefix="pl-abc"
      listenLabel="🔊 Posłuchaj"
      color={color}
      shadow={shadow}
      softBg="#cffafe"
      softBorder="#67e8f9"
      learned={learned}
      onMark={markAlphabet}
      onBack={onBack}
    />
  )
}
