import { useMemo } from 'react'
import { FOREIGN_LANGUAGES, vocabFor, type ForeignLanguage } from '../data/languages'
import { useProgress } from '../store/progress'
import { VocabularyLevel } from './VocabularyLevel'

/** Słówka ze słuchu we włoskim, japońskim albo koreańskim. */
export function ForeignVocabulary({ code, onBack }: { code: ForeignLanguage['code']; onBack: () => void }) {
  const lang = FOREIGN_LANGUAGES.find((l) => l.code === code)!
  const words = useMemo(() => vocabFor(lang), [lang])
  const markForeignWord = useProgress((s) => s.markForeignWord)
  return (
    <VocabularyLevel
      level={code}
      words={words}
      voice={lang.voice}
      audioPrefix={`${code}-word`}
      learned={() => useProgress.getState().learnedForeignWords[code] ?? []}
      markLearned={(word) => markForeignWord(code, word)}
      onBack={onBack}
    />
  )
}
