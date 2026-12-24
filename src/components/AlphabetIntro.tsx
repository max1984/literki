import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSpeech, type SpeechPart } from '../audio/useSpeech'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'
import { MissingVoiceNote } from './MissingVoiceNote'

export interface IntroEntry {
  /** Klucz postępu i nagrania (np. 'g', 'あ'). */
  key: string
  /** Duży znak na środku ekranu. */
  glyph: ReactNode
  /** Napis na przycisku w pasku wszystkich znaków. */
  tile: string
  emoji: string
  /** Zdanie pokazywane pod obrazkiem i czytane przez lektora. */
  phrase: string
  /** Klucz nagrania, gdy to samo zdanie ma już nagranie gdzie indziej. */
  audioKey?: string
  /** Tekst dla lektora, gdy ma brzmieć inaczej niż napis (np. „wu jak woda”). */
  speech?: string
  /** Dodatkowa linijka po polsku (zapis łacinką, znaczenie słowa). */
  hint?: string
  /** Kod Morse'a: po wypowiedzeniu `speech`/`phrase` gra jeszcze ton. */
  morse?: string
}

interface Props {
  title: string
  entries: IntroEntry[]
  /** Głos lektora (BCP 47), np. 'en-GB', 'ja-JP'. */
  voice: string
  /** Przedrostek klucza nagrania: `${audioPrefix}-${key}`. */
  audioPrefix: string
  listenLabel: string
  color: string
  shadow: string
  softBg: string
  softBorder: string
  learned: string[]
  onMark: (key: string) => void
  onBack: () => void
  /** Napis przed symbolem w aria-label paska na dole, domyślnie „Litera”. */
  tileLabel?: string
  /** aria-label paska wszystkich znaków, domyślnie „Alfabet”. */
  groupLabel?: string
}

/**
 * Wprowadzenie znaków alfabetu po kolei: duży znak, obrazek i zdanie czytane przez
 * lektora. Bez quizu — dziecko przechodzi dalej strzałką albo wybiera znak z paska.
 * Wspólne dla angielskiego ABC, japońskiej hiragany i koreańskiego hangula.
 */
export function AlphabetIntro({
  title, entries, voice, audioPrefix, listenLabel, color, shadow, softBg, softBorder, learned, onMark, onBack,
  tileLabel = 'Litera', groupLabel = 'Alfabet',
}: Props) {
  const { say, lacksVoice } = useSpeech()
  // Zaczynamy od pierwszego znaku, którego dziecko jeszcze nie oglądało.
  const [index, setIndex] = useState(() => {
    const idx = entries.findIndex((e) => !learned.includes(e.key))
    return idx === -1 ? 0 : idx
  })
  const [mood, setMood] = useState<MascotMood>('idle')
  // Rośnie przy każdym odtworzeniu, żeby np. animacja kropki/kreski Morse'a zaczynała się od nowa.
  const [playCount, setPlayCount] = useState(0)
  const entry = entries[index]
  const isLast = index === entries.length - 1

  const touched = useRef(false)
  const read = (e: IntroEntry) => {
    touched.current = true
    setPlayCount((c) => c + 1)
    const part: SpeechPart = { key: e.audioKey ?? `${audioPrefix}-${e.key}`, text: e.speech ?? e.phrase, lang: voice }
    // Litera jest poznana dopiero, gdy dziecko wysłuchało jej do końca, a nie przeklikało strzałką.
    const parts = e.morse ? [part, { key: `${e.key}-morse`, text: '', morse: e.morse }] : part
    say(parts, () => onMark(e.key))
  }

  // Lektor sam czyta pierwszy znak: małe dziecko nie wie, że ma tapnąć przycisk.
  // Chyba że zdążyło już coś wybrać.
  const readFirst = useEffectEvent(() => {
    if (!touched.current) read(entry)
  })
  useEffect(() => {
    const timer = setTimeout(() => readFirst(), 400)
    return () => clearTimeout(timer)
  }, [])

  const show = (next: number) => {
    setIndex(next)
    setMood(next === entries.length - 1 ? 'excited' : 'idle')
    read(entries[next])
  }

  return (
    <div className="flex-1 flex flex-col px-4 py-6">
      <LevelHeader title={title} badgeColor={color} mood={mood} onBack={onBack} onMascot={() => read(entry)} />

      <div className="m-auto w-full max-w-3xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${entry.key}-${playCount}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="text-8xl sm:text-9xl md:text-[10rem] tall:text-[14rem] font-bold leading-none" style={{ color }} aria-hidden="true">
              {entry.glyph}
            </div>
            <div className="text-7xl md:text-8xl tall:text-[9rem] tall:leading-none" aria-hidden="true">{entry.emoji}</div>
            <p className="text-3xl sm:text-4xl tall:text-5xl font-bold text-slate-800 text-center">{entry.phrase}</p>
            {entry.hint && <p className="text-base sm:text-lg text-slate-500 text-center">{entry.hint}</p>}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => show(index - 1)}
            disabled={index === 0}
            aria-label="Poprzednia litera"
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => read(entry)}
            style={{ backgroundColor: color, ['--toy-shadow' as string]: shadow }}
            className="toy-btn rounded-full text-white text-xl font-bold px-6 sm:px-7 py-3.5 cursor-pointer whitespace-nowrap"
          >
            {listenLabel}
          </button>
          <button
            type="button"
            onClick={() => show(isLast ? 0 : index + 1)}
            aria-label={isLast ? 'Od początku' : 'Następna litera'}
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer"
          >
            {isLast ? '↺' : '→'}
          </button>
        </div>

        {lacksVoice(voice) && <MissingVoiceNote />}

        <div className="flex flex-wrap justify-center gap-1.5 md:gap-2" role="group" aria-label={groupLabel}>
          {entries.map((e, i) => {
            const active = i === index
            const seen = learned.includes(e.key)
            return (
              <button
                key={e.key}
                type="button"
                onClick={() => show(i)}
                aria-pressed={active}
                aria-label={`${tileLabel} ${e.tile}`}
                className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 tall:w-13 tall:h-13 rounded-xl text-lg md:text-xl tall:text-2xl font-bold cursor-pointer border-2 transition-colors"
                style={{
                  backgroundColor: active ? color : seen ? softBg : 'white',
                  color: active ? 'white' : color,
                  borderColor: active ? color : seen ? softBorder : '#e2e8f0',
                }}
              >
                {e.tile}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
