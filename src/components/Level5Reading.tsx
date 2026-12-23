import { levelInfo } from '../data/levels'
import { shuffle } from '../data/quiz'
import { READING_WINDOW, READING_WORDS, pickReadingDistractors, type ReadingWord } from '../data/reading'
import { IT_SAYS, MISSES_TO_HINT, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { EmojiPicture } from './EmojiPicture'
import { Praise, QuizScreen } from './QuizScreen'

const keyOf = (entry: ReadingWord) => entry.word
const learned = () => useProgress.getState().learnedReadingWords
const word = (entry: ReadingWord) => [{ key: `word-${entry.word}`, text: entry.word }]

/**
 * Poziom „Czytam sam!”: dziecko widzi tylko NAPISANY wyraz — bez obrazka i bez
 * czytania na głos — i wybiera pasujący obrazek z czterech. Po pomyłce lektor mówi,
 * co jest na tapniętym obrazku, a sam wyraz czyta dopiero po trafieniu albo po dwóch pomyłkach.
 */
export function Level5Reading({ onBack }: { onBack: () => void }) {
  const markReadingWord = useProgress((s) => s.markReadingWord)
  const quiz = useQuiz<ReadingWord, ReadingWord[]>({
    items: READING_WORDS,
    keyOf,
    learned,
    mark: markReadingWord,
    quizKey: 'reading',
    window: READING_WINDOW,
    build: (entry) => shuffle([entry, ...pickReadingDistractors(entry, 3)]),
    intro: 'Przeczytaj wyraz i wybierz obrazek.',
    prompt: () => [],
    afterMiss: (entry, options, answer, misses) => [
      ...options.filter((o) => o.word === answer).flatMap(word),
      ...(misses >= MISSES_TO_HINT ? [IT_SAYS, ...word(entry)] : []),
    ],
    praise: word,
  })
  const { item, data: options } = quiz
  const { color, shadow } = levelInfo(5)

  return (
    <QuizScreen level={5} quiz={quiz} onBack={onBack}>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Przeczytaj i wybierz obrazek</p>

      <div
        className="reading-word max-w-full rounded-3xl bg-white border-4 border-purple-300 px-5 sm:px-8 py-4 font-bold tracking-wider text-slate-800 whitespace-nowrap"
        style={{ ['--letters' as string]: item.word.length }}
        role="group"
        aria-label={`Wyraz do przeczytania: ${item.word}`}
      >
        {item.word}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 tall:grid-cols-2 gap-4 md:gap-5 w-full">
        {options.map((entry) => (
          <AnswerTile
            key={`${quiz.id}-${entry.word}`}
            state={tileState(quiz, entry.word, item.word)}
            color={color}
            shadow={shadow}
            label={`Obrazek ${entry.emoji}`}
            onClick={() => (entry.word === item.word ? quiz.solve() : quiz.miss(entry.word))}
            className="text-6xl md:text-7xl tall:text-8xl py-5 sm:py-7 md:py-9 tall:py-8"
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
