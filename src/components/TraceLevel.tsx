import { useEffect, useEffectEvent, useState } from 'react'
import { useSpeech, type SpeechPart } from '../audio/useSpeech'
import { LETTERS_BY_DIFFICULTY, letterPhrase } from '../data/alphabet'
import { levelInfo } from '../data/levels'
import { earnedAccessories, useProgress } from '../store/progress'
import { LevelHeader } from './LevelHeader'
import { giftText } from './Mascot'
import { useNextStep } from './OpenLevel'
import { GO_ON } from '../quiz/useQuiz'
import { TracePad } from './TracePad'

/** Po tylu napisanych literach pojawia się zielony przycisk dalej: pisanie nie ma rund. */
const ENOUGH = 5

type Status = 'writing' | 'done' | 'scribble'

// Najpierw wszystkie małe, potem wielkie, w każdej grupie od najłatwiejszych.
const ITEMS = (['char', 'upper'] as const).flatMap((form) =>
  LETTERS_BY_DIFFICULTY.map((entry) => ({ key: entry[form], entry }))
)

const phraseOf = ({ entry }: (typeof ITEMS)[number]): SpeechPart => ({
  key: `letter-${entry.char}-${entry.examples[0].word}`,
  text: letterPhrase(entry.examples[0], entry.ttsName ?? entry.char),
})

/** „Pisanie”: dziecko prowadzi palcem po dużej literze. Gwiazdka za każdą napisaną. */
export function TraceLevel({ onBack }: { onBack: () => void }) {
  const { say, stop } = useSpeech()
  const traced = useProgress((s) => s.tracedLetters)
  const markTraced = useProgress((s) => s.markTraced)
  const [index, setIndex] = useState(() => Math.max(0, ITEMS.findIndex((i) => !traced.includes(i.key))))
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<Status>('writing')
  const [gifts, setGifts] = useState<string[]>([])
  const [written, setWritten] = useState(0)
  const goOn = useNextStep('pisanie')
  const { title, color, shadow } = levelInfo('pisanie')
  const item = ITEMS[index]
  const example = item.entry.examples[0]

  // stop(): bez tego koniec przerwanej pochwały wyczyściłby pole, na którym dziecko już pisze.
  const go = (next: number) => {
    stop()
    setIndex((next + ITEMS.length) % ITEMS.length)
    setAttempt((a) => a + 1)
    setStatus('writing')
  }
  const clear = () => {
    stop()
    setAttempt((a) => a + 1)
    setStatus('writing')
  }

  // W trakcie pochwały lub zachęty tapnięcie nie może przerwać lektora: na jego koniec czeka przejście dalej.
  const repeat = () => {
    if (status === 'writing') say(phraseOf(item))
  }

  const greet = useEffectEvent(() => {
    const intro = attempt === 0 ? [{ key: 'trace-intro', text: 'Napisz literę palcem.' }] : []
    say([...intro, phraseOf(item)])
  })
  useEffect(() => {
    const timer = setTimeout(() => greet(), 400)
    return () => clearTimeout(timer)
  }, [index])

  const finish = (result: 'done' | 'scribble') => {
    setStatus(result)
    if (result !== 'done') return
    const before = earnedAccessories(useProgress.getState())
    markTraced(item.key)
    setWritten((n) => n + 1)
    setGifts(earnedAccessories(useProgress.getState()).filter((a) => !before.includes(a)).map(giftText))
  }
  const respond = useEffectEvent((onEnd: () => void) =>
    say(
      status === 'done'
        ? [{ key: 'trace-done', text: ['Brawo!', ...gifts].join(' ') }, phraseOf(item), ...(goOn && written === ENOUGH ? [GO_ON] : [])]
        : { key: 'trace-again', text: 'Spróbuj jeszcze raz. Powoli, po literze.' },
      onEnd
    )
  )
  const proceed = useEffectEvent(() => (status === 'done' ? go(index + 1) : clear()))
  useEffect(() => {
    if (status === 'writing') return
    let timer: ReturnType<typeof setTimeout> | undefined
    respond(() => {
      timer = setTimeout(() => proceed(), 500)
    })
    return () => clearTimeout(timer)
  }, [status])

  const round = 'toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 md:w-16 md:h-16 text-2xl font-bold text-slate-700 cursor-pointer'
  const plain = { ['--toy-shadow' as string]: '#cbd5e1' }

  return (
    <div className="flex-1 flex flex-col px-4 py-4 sm:py-6">
      <LevelHeader
        title={title}
        badgeColor={color}
        mood={status === 'done' ? 'excited' : 'idle'}
        onBack={onBack}
        onMascot={repeat}
      />
      <div className="m-auto w-full max-w-3xl stage-card rounded-[2rem] px-4 py-4 sm:px-8 sm:py-5 flex flex-col items-center gap-4">
        <p className="flex items-center gap-3 text-2xl sm:text-3xl font-bold text-slate-800">
          <span className="text-4xl sm:text-5xl" aria-hidden="true">{example.emoji}</span>
          {letterPhrase(example, item.key)}
        </p>

        <TracePad key={`${index}-${attempt}`} char={item.key} finished={status === 'done'} onResult={finish} onUnfinished={() => say({ key: 'trace-finish', text: 'Dokończ literę.' })} />

        <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
          <button type="button" onClick={() => go(index - 1)} aria-label="Poprzednia litera" style={plain} className={round}>
            ←
          </button>
          <button type="button" onClick={clear} aria-label="Zmaż" style={plain} className={round}>
            🧽
          </button>
          <button
            type="button"
            onClick={repeat}
            aria-label="Posłuchaj"
            style={{ backgroundColor: color, ['--toy-shadow' as string]: shadow }}
            className="toy-btn rounded-full w-14 h-14 md:w-16 md:h-16 text-2xl cursor-pointer"
          >
            🔊
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Następna litera" style={plain} className={round}>
            →
          </button>
          {goOn && written >= ENOUGH && (
            <button
              type="button"
              onClick={goOn}
              style={{ ['--toy-shadow' as string]: '#15803d' }}
              className="toy-btn rounded-full bg-leaf-dark text-white h-14 md:h-16 px-7 text-2xl font-bold cursor-pointer whitespace-nowrap"
            >
              ▶ Dalej!
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
