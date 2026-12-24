import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSpeech } from '../audio/useSpeech'
import { factsFor, type Fact, type FactTopic } from '../data/facts'
import { levelInfo } from '../data/levels'
import { useProgress } from '../store/progress'
import { LevelHeader } from './LevelHeader'
import { ListenButton } from './ListenButton'
import { MissingVoiceNote } from './MissingVoiceNote'

const VOICE = 'pl-PL'

/**
 * Ciekawostki popularnonaukowe, pogrupowane tematycznie: duży obrazek, zdanie czytane przez
 * lektora, strzałki dalej/wstecz. Bez quizu — dziecko tylko słucha i ogląda, jak w alfabetach
 * „po kolei”. Osobny komponent, nie `AlphabetIntro`: tu niczego nie ma do odgadnięcia z paska
 * znaków, a strzałki muszą mówić „ciekawostka”, nie „litera”.
 */
export function FactsLevel({ topic, onBack }: { topic: FactTopic; onBack: () => void }) {
  const { say, lacksVoice } = useSpeech()
  const learned = useProgress((s) => s.learnedFacts)
  const markFact = useProgress((s) => s.markFact)
  const { title, color, shadow } = levelInfo(topic)
  const entries = factsFor(topic)

  const [index, setIndex] = useState(() => {
    const idx = entries.findIndex((f) => !learned.includes(f.id))
    return idx === -1 ? 0 : idx
  })
  const fact = entries[index]
  const isLast = index === entries.length - 1

  const touched = useRef(false)
  const read = (f: Fact) => {
    touched.current = true
    say({ key: `facts-${f.id}`, text: f.text, lang: VOICE }, () => markFact(f.id))
  }

  // Lektor sam czyta pierwszą ciekawostkę: małe dziecko nie wie, że ma tapnąć przycisk.
  const readFirst = useEffectEvent(() => {
    if (!touched.current) read(fact)
  })
  useEffect(() => {
    const timer = setTimeout(() => readFirst(), 400)
    return () => clearTimeout(timer)
  }, [])

  const show = (next: number) => {
    setIndex(next)
    read(entries[next])
  }

  return (
    <div className="flex-1 flex flex-col px-4 py-6">
      <LevelHeader title={title} badgeColor={color} mood="idle" onBack={onBack} onMascot={() => read(fact)} />

      <div className="m-auto w-full max-w-3xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={fact.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="text-8xl sm:text-9xl tall:text-[10rem]" aria-hidden="true">{fact.emoji}</div>
            <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-slate-800 text-center max-w-xl leading-snug">
              {fact.text}
            </p>
          </motion.div>
        </AnimatePresence>

        <p className="text-sm text-slate-500">Ciekawostka {index + 1} z {entries.length}</p>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => show(index - 1)}
            disabled={index === 0}
            aria-label="Poprzednia ciekawostka"
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            ←
          </button>
          <ListenButton color={color} shadow={shadow} onClick={() => read(fact)} />
          <button
            type="button"
            onClick={() => show(isLast ? 0 : index + 1)}
            aria-label={isLast ? 'Od początku' : 'Następna ciekawostka'}
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer"
          >
            {isLast ? '↺' : '→'}
          </button>
        </div>

        {lacksVoice(VOICE) && <MissingVoiceNote />}
      </div>
    </div>
  )
}
