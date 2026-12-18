import { useMemo } from 'react'
import { FOREIGN_LANGUAGES, vocabFor, type ForeignLanguage } from '../data/languages'
import { useProgress } from '../store/progress'
import { VocabularyLevel } from './VocabularyLevel'

const COLORS: Record<ForeignLanguage['code'], [string, string]> = {
  it: ['#15803d', '#14532d'],
  ja: ['#dc2626', '#991b1b'],
  ko: ['#1d4ed8', '#1e3a8a'],
}

/** Słówka ze słuchu we włoskim, japońskim albo koreańskim. */
export function ForeignVocabulary({ code, onBack }: { code: ForeignLanguage['code']; onBack: () => void }) {
  const lang = FOREIGN_LANGUAGES.find((l) => l.code === code)!
  const words = useMemo(() => vocabFor(lang), [lang])
  const markForeignWord = useProgress((s) => s.markForeignWord)
  const [color, shadow] = COLORS[code]
  return (
    <VocabularyLevel
      title={`${lang.name} · Słówka`}
      color={color}
      shadow={shadow}
      words={words}
      voice={lang.voice}
      audioPrefix={`${code}-word`}
      learned={() => useProgress.getState().learnedForeignWords[code] ?? []}
      markLearned={(word) => markForeignWord(code, word)}
      onBack={onBack}
    />
  )
}
