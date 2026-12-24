import { MORSE_ALPHABET, morseDisplay, morsePhrase } from '../data/morse'
import { useProgress } from '../store/progress'
import { AlphabetIntro, type IntroEntry } from './AlphabetIntro'
import { MorsePattern } from './MorsePattern'

const COLOR = '#b45309'

const ENTRIES: IntroEntry[] = MORSE_ALPHABET.map((e) => ({
  key: e.letter,
  glyph: e.letter.toUpperCase(),
  tile: e.letter.toUpperCase(),
  emoji: <MorsePattern code={e.code} color={COLOR} />,
  phrase: morseDisplay(e),
  speech: morsePhrase(e),
  hint: e.mnemonic?.join('-'),
  morse: e.code,
}))

/** Alfabet Morse'a po kolei: litera, jej kod jako kropki/kreski i ton do posłuchania. */
export function MorseIntro({ onBack }: { onBack: () => void }) {
  const learned = useProgress((s) => s.learnedMorseLetters)
  const markMorseLetter = useProgress((s) => s.markMorseLetter)
  return (
    <AlphabetIntro
      title="Alfabet Morse'a · Alfabet"
      entries={ENTRIES}
      voice="pl-PL"
      audioPrefix="morse"
      listenLabel="🔊 Posłuchaj"
      color={COLOR}
      shadow="#78350f"
      softBg="#fef3c7"
      softBorder="#fcd34d"
      learned={learned}
      onMark={markMorseLetter}
      onBack={onBack}
      tileLabel="Kod"
      groupLabel="Alfabet Morse'a"
    />
  )
}
