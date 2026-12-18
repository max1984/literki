import { ENGLISH_WORDS } from '../data/english'
import { useProgress } from '../store/progress'
import { VocabularyLevel } from './VocabularyLevel'

const learned = () => useProgress.getState().learnedEnglishWords

/**
 * Angielskie słówka ze słuchu (en-GB). Angielska pisownia jest nieregularna,
 * więc to rozumienie ze słuchu, a nie czytanie metodą głoska→sylaba→wyraz.
 */
export function Level4English({ onBack }: { onBack: () => void }) {
  const markEnglishWord = useProgress((s) => s.markEnglishWord)
  return (
    <VocabularyLevel
      title="Angielski · Słówka"
      color="var(--color-berry-dark)"
      shadow="#be123c"
      words={ENGLISH_WORDS}
      voice="en-GB"
      audioPrefix="en-word"
      learned={learned}
      markLearned={markEnglishWord}
      onBack={onBack}
    />
  )
}
