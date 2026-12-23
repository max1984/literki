import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { levelInfo, type Level } from '../data/levels'
import { ROUND_LENGTH, type Quiz } from '../quiz/useQuiz'
import { useEarnedAccessories } from '../store/progress'
import { Confetti } from './Confetti'
import { LevelHeader } from './LevelHeader'
import { Mascot, giftText } from './Mascot'
import { useNextStep } from './OpenLevel'
import { Star } from './Star'

/** Gwiazdki rundy: gwiazdka za pierwszym razem, zielone kółko za dobrą odpowiedź po pomyłce. */
function RoundStars({ results, solved }: { results: boolean[]; solved: boolean }) {
  return (
    <div
      className="flex items-center justify-center gap-1 sm:gap-2"
      role="img"
      aria-label={`Pytanie ${results.length + (solved ? 0 : 1)} z ${ROUND_LENGTH}`}
    >
      {Array.from({ length: ROUND_LENGTH }, (_, i) => (
        <span key={i} className="flex w-6 h-6 sm:w-8 sm:h-8 items-center justify-center text-lg sm:text-2xl">
          {results[i] === true ? (
            <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: [0, 1.35, 1], rotate: 0 }} transition={{ duration: 0.45 }}>
              <Star className="w-6 h-6 sm:w-8 sm:h-8" />
            </motion.span>
          ) : (
            <span
              className={`rounded-full w-3 h-3 sm:w-4 sm:h-4 ${results[i] === false ? 'bg-leaf-dark' : 'bg-slate-300'}`}
            />
          )}
        </span>
      ))}
    </div>
  )
}

function RoundSummary({ level, quiz, onBack }: { level: Level; quiz: Quiz; onBack: () => void }) {
  const goOn = useNextStep(level)
  const accessories = useEarnedAccessories()
  const stars = quiz.results.filter(Boolean).length
  return (
    <>
      <Confetti />
      <Mascot mood="excited" size={180} accessories={accessories} />
      <p className="text-4xl sm:text-5xl font-bold text-berry-dark">Brawo!</p>
      {stars > 0 ? (
        <div className="flex flex-wrap justify-center gap-1" role="img" aria-label={`Gwiazdki w tej rundzie: ${stars}`}>
          {Array.from({ length: stars }, (_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 0.3 + i * 0.12, duration: 0.35 }}>
              <Star className="w-9 h-9 sm:w-11 sm:h-11" />
            </motion.span>
          ))}
        </div>
      ) : (
        <p className="text-2xl font-bold text-slate-700">Koniec rundy!</p>
      )}
      {quiz.newAccessories.map((a) => (
        <p key={a} className="rounded-full bg-sun/25 border-2 border-sun px-6 py-2 text-xl font-bold text-amber-900">
          {giftText(a)} 🎁
        </p>
      ))}
      <div className="flex flex-wrap justify-center gap-4">
        <button
          type="button"
          // Zielony przycisk zawsze prowadzi dalej: dziecko, które nie czyta, zna tylko jego.
          onClick={goOn ?? quiz.restart}
          style={{ ['--toy-shadow' as string]: '#14532d' }}
          className="toy-btn rounded-full bg-leaf-dark text-white text-3xl font-bold px-12 py-5 cursor-pointer"
        >
          ▶ Dalej!
        </button>
        {goOn && (
          <button
            type="button"
            onClick={quiz.restart}
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 text-slate-700 text-2xl font-bold px-9 py-4 cursor-pointer"
          >
            🔁 Jeszcze raz
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
          className="toy-btn rounded-full bg-white border-2 border-slate-200 text-slate-700 text-2xl font-bold px-9 py-4 cursor-pointer"
        >
          🏠 Menu
        </button>
      </div>
    </>
  )
}

/** Rama każdego quizu: nagłówek, gwiazdki rundy, karta z pytaniem i podsumowanie. */
export function QuizScreen({
  level,
  quiz,
  onBack,
  children,
}: {
  level: Level
  quiz: Quiz
  onBack: () => void
  children: ReactNode
}) {
  const { title, color } = levelInfo(level)
  return (
    <div className="flex-1 flex flex-col px-4 py-4 sm:py-6 short:py-2">
      <LevelHeader title={title} badgeColor={color} mood={quiz.mood} onBack={onBack} onMascot={quiz.repeat} />
      <div className="m-auto w-full max-w-3xl stage-card rounded-[2rem] px-4 py-5 sm:px-8 sm:py-6 short:py-3 flex flex-col items-center gap-4 sm:gap-6 short:gap-3.5 tall:gap-7">
        {quiz.phase === 'summary' ? (
          <RoundSummary level={level} quiz={quiz} onBack={onBack} />
        ) : (
          <>
            <RoundStars results={quiz.results} solved={quiz.phase === 'solved'} />
            {children}
          </>
        )}
      </div>
    </div>
  )
}

/** Pochwała po dobrej odpowiedzi. Miejsce na nią jest zawsze, więc karta nie skacze. */
export function Praise({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div className="min-h-12 flex items-center justify-center">
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="rounded-full bg-leaf/20 border-2 border-leaf-dark/40 px-6 py-2 text-xl sm:text-2xl md:text-3xl font-bold text-green-800 text-center"
        >
          {children}
        </motion.div>
      )}
    </div>
  )
}
