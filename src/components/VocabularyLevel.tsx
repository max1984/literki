import { pickVocabDistractors, type VocabEntry } from '../data/languages'
import { levelInfo, type Level } from '../data/levels'
import { shuffle } from '../data/quiz'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { AnswerTile, tileState } from './AnswerTile'
import { EmojiPicture } from './EmojiPicture'
import { ListenButton } from './ListenButton'
import { MissingVoiceNote } from './MissingVoiceNote'
import { Praise, QuizScreen } from './QuizScreen'

const keyOf = (entry: VocabEntry) => entry.word

export interface VocabularyLevelProps {
  level: Level
  words: VocabEntry[]
  /** Głos syntezatora, np. 'en-GB', 'it-IT'. */
  voice: string
  /** Przedrostek klucza nagrania, np. 'en-word'. */
  audioPrefix: string
  learned: () => string[]
  markLearned: (word: string) => void
  onBack: () => void
}

/**
 * Słówka ze słuchu w dowolnym języku: dziecko SŁYSZY słowo (bez napisu, żeby
 * pisownia nie podpowiadała) i wybiera pasujący obrazek z czterech.
 */
export function VocabularyLevel({ level, words, voice, audioPrefix, learned, markLearned, onBack }: VocabularyLevelProps) {
  const spoken = (entry: VocabEntry) => [{ key: `${audioPrefix}-${entry.word}`, text: entry.word, lang: voice }]
  const quiz = useQuiz<VocabEntry, VocabEntry[]>({
    items: words,
    keyOf,
    learned,
    mark: markLearned,
    quizKey: audioPrefix,
    window: 12,
    build: (entry) => shuffle([entry, ...pickVocabDistractors(words, entry.word, 3)]),
    intro: 'Posłuchaj i wybierz obrazek.',
    prompt: spoken,
    afterMiss: (entry, options, answer) => [
      ...options.filter((o) => o.word === answer).flatMap(spoken),
      LOOKING_FOR,
      ...spoken(entry),
    ],
    praise: spoken,
  })
  const { item, data: options } = quiz
  const { color, shadow } = levelInfo(level)

  return (
    <QuizScreen level={level} quiz={quiz} onBack={onBack}>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Posłuchaj i wybierz obrazek</p>

      <ListenButton color={color} shadow={shadow} onClick={quiz.repeat} />
      {quiz.lacksVoice(voice) && <MissingVoiceNote />}

      <div className="grid grid-cols-2 sm:grid-cols-4 tall:grid-cols-2 gap-4 md:gap-5 w-full">
        {options.map((entry) => (
          <AnswerTile
            key={`${quiz.id}-${entry.word}`}
            state={tileState(quiz, entry.word, item.word)}
            color="var(--color-sky-dark)"
            shadow="#0369a1"
            label={`Obrazek ${entry.emoji}`}
            onClick={() => (entry.word === item.word ? quiz.solve() : quiz.miss(entry.word))}
            className="text-6xl md:text-7xl tall:text-9xl py-5 sm:py-7 md:py-9 tall:py-10"
          >
            <EmojiPicture emoji={entry.emoji} />
          </AnswerTile>
        ))}
      </div>

      <Praise show={quiz.phase === 'solved'}>
        Super! {item.word} {item.emoji}
      </Praise>
    </QuizScreen>
  )
}
