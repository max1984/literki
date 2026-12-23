import { useEffect, useEffectEvent, useState } from 'react'
import { useSpeech, type SpeechPart } from '../audio/useSpeech'
import type { MascotAccessory, MascotMood } from '../components/Mascot'
import { pickNextEntry } from '../data/quiz'
import { earnedAccessories, useProgress } from '../store/progress'

/** Ile pytań ma runda. */
export const ROUND_LENGTH = 10
/** Po tylu pomyłkach w pytaniu poprawna odpowiedź zaczyna mrugać. */
export const MISSES_TO_HINT = 2
/** Po tylu innych pytaniach wraca to, na którym dziecko się pomyliło. */
export const RETRY_AFTER = 2
/** Ile ostatnich pytań nie może się od razu powtórzyć. */
const RECENT = 3

// Przerwy w ms: przed pytaniem, przed powtórką po pomyłce, minimalny czas pochwały i cisza po niej.
export const PROMPT_DELAY = 400
export const MISS_DELAY = 700
export const PRAISE_MIN = 1600
export const AFTER_PRAISE = 500
const SHAKE_MS = 500

export const ACCESSORY_NAMES: Record<MascotAccessory, string> = {
  glasses: 'okulary',
  scarf: 'szalik',
  hat: 'czapkę',
  crown: 'koronę',
}

export type Phase = 'question' | 'solved' | 'summary'

interface Question<T, Q> {
  /** Numer pytania od wejścia na ekran; zmienia się przy każdym nowym pytaniu. */
  id: number
  item: T
  data: Q
}

interface State<T, Q> {
  question: Question<T, Q>
  phase: Phase
  /** Pomyłki od ostatniego dobrego ruchu (podpowiedź) i czy w tym pytaniu była jakakolwiek. */
  misses: string[]
  clean: boolean
  shaking: string | null
  /** Wyniki rundy: true = za pierwszym razem. */
  results: boolean[]
  retry: { key: string; dueId: number }[]
  recent: string[]
  accessoriesBefore: MascotAccessory[]
}

export interface QuizConfig<T, Q> {
  /** Od najłatwiejszych. */
  items: T[]
  keyOf: (item: T) => string
  learned: () => string[]
  /** Gwiazdka: wołane tylko, gdy dziecko odpowiedziało dobrze za pierwszym razem. */
  mark: (key: string) => void
  /** Ile nieopanowanych elementów jest naraz w grze. */
  window: number
  /** Losowa część pytania (odpowiedzi, przykład). */
  build: (item: T, previous?: Q) => Q
  /** Polecenie czytane raz, na wejściu. */
  intro: string
  /** Co mówi lektor, gdy pojawia się pytanie i po „Posłuchaj”. */
  prompt: (item: T, data: Q) => SpeechPart[]
  /** Co mówi po pomyłce; bez tego powtarza `prompt`. */
  afterMiss?: (item: T, data: Q, misses: number) => SpeechPart[]
  /** Co mówi po dobrej odpowiedzi. */
  praise: (item: T, data: Q) => SpeechPart[]
}

/**
 * Wspólny przebieg wszystkich quizów: rundy po 10 pytań, gwiazdka tylko za
 * odpowiedź za pierwszym razem, szybki powrót pomyłek, podpowiedź po dwóch
 * pomyłkach oraz lektor, który sam czyta pytania i na którego koniec czeka
 * przejście dalej.
 */
export function useQuiz<T, Q>(config: QuizConfig<T, Q>) {
  const { items, keyOf, learned, mark, window, build } = config
  const { say, lacksVoice } = useSpeech()

  const [state, setState] = useState<State<T, Q>>(() => {
    const item = pickNextEntry(items, learned(), keyOf, [], Math.random, window)
    return {
      question: { id: 0, item, data: build(item) },
      phase: 'question',
      misses: [],
      clean: true,
      shaking: null,
      results: [],
      retry: [],
      recent: [keyOf(item)],
      accessoriesBefore: earnedAccessories(useProgress.getState()),
    }
  })
  const { question, phase, misses, clean, shaking, results } = state

  const next = () => {
    if (phase === 'solved' && results.length >= ROUND_LENGTH) {
      setState({ ...state, phase: 'summary' })
      return
    }
    const id = question.id + 1
    const due = state.retry.find((r) => r.dueId <= id && r.key !== keyOf(question.item))
    const item =
      items.find((i) => keyOf(i) === due?.key) ??
      pickNextEntry(items, learned(), keyOf, state.recent, Math.random, window)
    setState({
      ...state,
      question: { id, item, data: build(item, question.data) },
      phase: 'question',
      misses: [],
      clean: true,
      shaking: null,
      retry: state.retry.filter((r) => r !== due),
      recent: [...state.recent, keyOf(item)].slice(-RECENT),
      ...(phase === 'summary' && { results: [], accessoriesBefore: earnedAccessories(useProgress.getState()) }),
    })
  }

  const solve = () => {
    if (phase !== 'question') return
    const key = keyOf(question.item)
    if (clean) mark(key)
    setState({
      ...state,
      phase: 'solved',
      shaking: null,
      results: [...results, clean],
      retry: clean
        ? state.retry
        : [...state.retry.filter((r) => r.key !== key), { key, dueId: question.id + 1 + RETRY_AFTER }],
    })
  }

  const miss = (answer: string) => {
    if (phase !== 'question') return
    setState({ ...state, clean: false, shaking: answer, misses: [...misses, answer] })
  }

  /** Dobry ruch w pytaniu z kilku części: podpowiedź liczy się od nowa. */
  const progress = () => setState((s) => (s.misses.length > 0 ? { ...s, misses: [] } : s))

  /** „Posłuchaj” i tapnięcie w sówkę. Bez czytanego pytania („Czytam sam!”) powtarza polecenie. */
  const repeat = () => {
    if (phase !== 'question') return
    const parts = config.prompt(question.item, question.data)
    say(parts.length > 0 ? parts : { key: 'intro', text: config.intro })
  }

  const newAccessories =
    phase === 'summary'
      ? earnedAccessories(useProgress.getState()).filter((a) => !state.accessoriesBefore.includes(a))
      : []

  const speakPrompt = useEffectEvent(() => {
    const parts = config.prompt(question.item, question.data)
    say(question.id === 0 ? [{ key: 'intro', text: config.intro }, ...parts] : parts)
  })
  const speakMiss = useEffectEvent(() => {
    const parts = config.afterMiss
      ? config.afterMiss(question.item, question.data, misses.length)
      : config.prompt(question.item, question.data)
    if (parts.length > 0) say(parts)
  })
  const speakPraise = useEffectEvent((onEnd: () => void) => say(config.praise(question.item, question.data), onEnd))
  const speakSummary = useEffectEvent(() => {
    const gift = newAccessories.map((a) => ` Sówka dostała ${ACCESSORY_NAMES[a]}!`).join('')
    say({ key: 'round-done', text: `Brawo! Koniec rundy.${gift}` })
  })
  const goNext = useEffectEvent(next)

  useEffect(() => {
    if (phase !== 'question') return
    const timer = setTimeout(() => speakPrompt(), PROMPT_DELAY)
    return () => clearTimeout(timer)
  }, [question.id, phase])

  useEffect(() => {
    if (phase !== 'question' || misses.length === 0) return
    const timer = setTimeout(() => speakMiss(), MISS_DELAY)
    return () => clearTimeout(timer)
  }, [question.id, phase, misses.length])

  useEffect(() => {
    if (shaking === null) return
    const timer = setTimeout(() => setState((s) => ({ ...s, shaking: null })), SHAKE_MS)
    return () => clearTimeout(timer)
    // `misses.length`: druga pomyłka na tym samym kafelku ma zatrząść od nowa.
  }, [shaking, misses.length])

  useEffect(() => {
    if (phase !== 'solved') return
    let timer: ReturnType<typeof setTimeout> | undefined
    const started = Date.now()
    speakPraise(() => {
      timer = setTimeout(() => goNext(), Math.max(AFTER_PRAISE, PRAISE_MIN - (Date.now() - started)))
    })
    return () => clearTimeout(timer)
  }, [question.id, phase])

  useEffect(() => {
    if (phase === 'summary') speakSummary()
  }, [phase])

  const mood: MascotMood = phase === 'question' ? 'idle' : 'excited'

  return {
    id: question.id,
    item: question.item,
    data: question.data,
    phase,
    mood,
    results,
    shaking,
    misses,
    hint: phase === 'question' && misses.length >= MISSES_TO_HINT,
    newAccessories,
    lacksVoice,
    say,
    solve,
    miss,
    progress,
    repeat,
    restart: next,
  }
}

export type Quiz = Pick<
  ReturnType<typeof useQuiz>,
  'phase' | 'mood' | 'results' | 'newAccessories' | 'repeat' | 'restart'
>
