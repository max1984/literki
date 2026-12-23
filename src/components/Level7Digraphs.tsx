import { Fragment } from 'react'
import { DIGRAPHS, DIGRAPH_WORDS, digraphExamples, splitAtDigraph, withWrongDigraph, type DigraphWord } from '../data/digraphs'
import { levelInfo } from '../data/levels'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { Demo } from './Demo'
import { EmojiPicture } from './EmojiPicture'
import { ListenButton } from './ListenButton'
import { Praise, QuizScreen } from './QuizScreen'

const keyOf = (entry: DigraphWord) => entry.word
const learned = () => useProgress.getState().learnedDigraphWords
const word = (entry: DigraphWord) => [{ key: `digraph-${entry.word}`, text: entry.word }]

/**
 * Dwuznaki: obrazek i wyraz z luką („▢▢leb”). Dziecko słucha wyrazu i wybiera
 * brakujące litery: ch, sz, cz, rz albo dz. Po trafieniu luka wypełnia się
 * wyróżnionym dwuznakiem, a lektor czyta cały wyraz. Każdy dwuznak dziecko poznaje
 * najpierw na trzech wyrazach, bez pytania.
 */
export function Level7Digraphs({ onBack }: { onBack: () => void }) {
  const markDigraphWord = useProgress((s) => s.markDigraphWord)
  const quiz = useQuiz<DigraphWord, null>({
    items: DIGRAPH_WORDS,
    keyOf,
    learned,
    mark: markDigraphWord,
    quizKey: 'digraphs',
    window: 15,
    demo: (entry) => entry.digraph,
    build: () => null,
    intro: 'Posłuchaj. Których liter brakuje?',
    prompt: word,
    afterMiss: (entry, _, answer) => {
      const wrong = withWrongDigraph(entry, answer)
      return wrong ? [{ key: `digraph-${wrong}`, text: wrong }, LOOKING_FOR, ...word(entry)] : word(entry)
    },
    praise: word,
  })
  const { item } = quiz
  const solved = quiz.phase === 'solved'
  const { color, shadow } = levelInfo(7)
  const { before, after } = splitAtDigraph(item)

  if (quiz.phase === 'demo') {
    const examples = digraphExamples(item.digraph)
    return (
      <QuizScreen level={7} quiz={quiz} onBack={onBack}>
        <Demo key={quiz.demoKey} first={examples.flatMap(word)} say={quiz.say} onDone={quiz.finishDemo}>
          {() => (
            <>
              <span className="text-8xl md:text-9xl font-bold leading-none" style={{ color }}>{item.digraph}</span>
              <span className="grid grid-cols-[auto_auto] items-center gap-x-5 gap-y-2 text-4xl md:text-5xl font-bold text-slate-800 text-left">
                {examples.map((e) => {
                  const parts = splitAtDigraph(e)
                  return (
                    <Fragment key={e.word}>
                      <EmojiPicture emoji={e.emoji} />
                      <span>
                        {parts.before}
                        <span style={{ color }}>{e.digraph}</span>
                        {parts.after}
                      </span>
                    </Fragment>
                  )
                })}
              </span>
            </>
          )}
        </Demo>
      </QuizScreen>
    )
  }

  return (
    <QuizScreen level={7} quiz={quiz} onBack={onBack}>
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-5">
          <div className="text-7xl md:text-8xl tall:text-[8.5rem] tall:leading-none" aria-hidden="true"><EmojiPicture emoji={item.emoji} /></div>
          <ListenButton color={color} shadow={shadow} onClick={quiz.repeat} />
        </div>
        <p
          // One line always: a break at the gap split „b▢ / oskwinia” on a 320 px iPhone. Long
          // words shrink with the viewport instead, capped at the old 3.75rem.
          className="font-bold tracking-wide text-slate-800 whitespace-nowrap [--word:3.75rem] tall:[--word:5.5rem]"
          style={{ fontSize: `min(var(--word), ${Math.round(1150 / (item.word.length + 1)) / 10}vw)` }}
          role="group"
          aria-label={solved ? item.word : [before, 'luka', after].filter(Boolean).join(' ')}
        >
          {before}
          {solved ? (
            <span style={{ color }}>{item.digraph}</span>
          ) : (
            <span className="inline-block align-middle mx-0.5 w-[1.6em] h-[0.9em] rounded-lg border-4 border-dashed" style={{ borderColor: color }} />
          )}
          {after}
        </p>
        <p className="text-xl sm:text-2xl tall:text-3xl font-bold text-center text-slate-600">Których liter brakuje?</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full">
        {DIGRAPHS.map((d) => (
          <AnswerTile
            key={d}
            state={tileState(quiz, d, item.digraph)}
            color={color}
            shadow={shadow}
            onClick={() => (d === item.digraph ? quiz.solve() : quiz.miss(d))}
            className="text-4xl md:text-5xl tall:text-7xl py-4 md:py-6 tall:py-7 min-w-[5.5rem] md:min-w-[7rem] tall:min-w-[12.5rem]"
          >
            {d}
          </AnswerTile>
        ))}
      </div>

      <Praise show={solved}>
        Super! {item.word} {item.emoji}
      </Praise>
    </QuizScreen>
  )
}
