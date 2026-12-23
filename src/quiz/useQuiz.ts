import { useEffect, useEffectEvent, useState } from 'react'
import { useSpeech, type SpeechPart } from '../audio/useSpeech'
import { giftText, type MascotAccessory, type MascotMood } from '../components/Mascot'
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

/** Po rundzie: który przycisk prowadzi dalej. */
export const GO_ON: SpeechPart = { key: 'go-on', text: 'Naciśnij zielony przycisk, gramy dalej!' }
/** Łącznik po pomyłce: „kot. Szukamy: koza”. */
export const LOOKING_FOR: SpeechPart = { key: 'looking-for', text: 'Szukamy:' }
/** Łącznik na poziomach z czytaniem: „kot. Tu jest napisane: koza”. */
export const IT_SAYS: SpeechPart = { key: 'it-says', text: 'Tu jest napisane:' }

/** `demo`: pokaz nowej rzeczy, zanim padnie o nią pytanie (`QuizConfig.demo`). */
export type Phase = 'demo' | 'question' | 'solved' | 'summary'

interface Question<T, Q> {
  /** Numer pytania od wejścia na ekran; zmienia się przy każdym nowym pytaniu. */
  id: number
  item: T
  data: Q
}

interface State<T, Q> {
  question: Question<T, Q>
  phase: Phase
  /** Złe odpowiedzi w tym pytaniu; bez żadnej (`clean`) jest gwiazdka. */
  misses: string[]
  clean: boolean
  /** Pomyłki od ostatniego dobrego ruchu: od nich zależy podpowiedź. */
  strikes: number
  shaking: string | null
  /** Wyniki rundy: true = za pierwszym razem. */
  results: boolean[]
  /** Trafione za pierwszym razem w tej rundzie: drugie trafienie liczy się dopiero w następnej. */
  hits: string[]
  /** Co już pokazano od wejścia na ekran. */
  shown: string[]
  /** Ile razy dziecko poprosiło o powtórzenie pokazu. */
  replays: number
  retry: { key: string; dueId: number }[]
  recent: string[]
  accessoriesBefore: MascotAccessory[]
}

export interface QuizConfig<T, Q> {
  /** Od najłatwiejszych. */
  items: T[]
  keyOf: (item: T) => string
  learned: () => string[]
  /** Nauczone: wołane, gdy dziecko trafiło za pierwszym razem w dwóch różnych rundach. */
  mark: (key: string) => void
  /** Klucz pierwszych trafień w `firstHits`, np. 'letters'. */
  quizKey: string
  /** Pokaz przed pytaniem: co pokazuje ten element (np. dwuznak); bez tego nie ma pokazu. */
  demo?: (item: T) => string
  /** Ile nieopanowanych elementów jest naraz w grze. */
  window: number
  /** Losowa część pytania (odpowiedzi, przykład). */
  build: (item: T, previous?: Q) => Q
  /** Polecenie czytane raz, na wejściu. */
  intro: string
  /** Co mówi lektor, gdy pojawia się pytanie i po „Posłuchaj”. */
  prompt: (item: T, data: Q) => SpeechPart[]
  /** Co mówi po pomyłce, zwykle: co dziecko tapnęło (`answer`) i czego szukamy. Bez tego powtarza `prompt`. */
  afterMiss?: (item: T, data: Q, answer: string, misses: number) => SpeechPart[]
  /** Co mówi po dobrej odpowiedzi. */
  praise: (item: T, data: Q) => SpeechPart[]
}

/**
 * Wspólny przebieg wszystkich quizów: rundy po 10 pytań, pokaz nowej rzeczy przed
 * pierwszym pytaniem o nią, gwiazdka tylko za odpowiedź za pierwszym razem, szybki powrót pomyłek, podpowiedź po dwóch
 * pomyłkach oraz lektor, który sam czyta pytania i na którego koniec czeka
 * przejście dalej.
 */
export function useQuiz<T, Q>(config: QuizConfig<T, Q>) {
  const { items, keyOf, learned, mark, quizKey, window, build } = config
  const { say, lacksVoice } = useSpeech()

  /** Pokaz należy się rzeczy, której dziecko nie trafiło jeszcze w żadnym elemencie. */
  const demoOf = (item: T, shown: string[]) => {
    const topic = config.demo?.(item)
    if (topic === undefined || shown.includes(topic)) return undefined
    const known = [...learned(), ...(useProgress.getState().firstHits[quizKey] ?? [])]
    return items.some((i) => config.demo?.(i) === topic && known.includes(keyOf(i))) ? undefined : topic
  }

  const [state, setState] = useState<State<T, Q>>(() => {
    const item = pickNextEntry(items, learned(), keyOf, [], Math.random, window)
    const demo = demoOf(item, [])
    return {
      question: { id: 0, item, data: build(item) },
      phase: demo === undefined ? 'question' : 'demo',
      misses: [],
      clean: true,
      strikes: 0,
      shaking: null,
      results: [],
      hits: [],
      shown: demo === undefined ? [] : [demo],
      replays: 0,
      retry: [],
      recent: [keyOf(item)],
      accessoriesBefore: earnedAccessories(useProgress.getState()),
    }
  })
  const { question, phase, misses, strikes, clean, shaking, results } = state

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
    const demo = demoOf(item, state.shown)
    setState({
      ...state,
      question: { id, item, data: build(item, question.data) },
      phase: demo === undefined ? 'question' : 'demo',
      shown: demo === undefined ? state.shown : [...state.shown, demo],
      misses: [],
      clean: true,
      strikes: 0,
      shaking: null,
      retry: state.retry.filter((r) => r !== due),
      recent: [...state.recent, keyOf(item)].slice(-RECENT),
      ...(phase === 'summary' && { results: [], hits: [], accessoriesBefore: earnedAccessories(useProgress.getState()) }),
    })
  }

  const solve = () => {
    if (phase !== 'question') return
    const key = keyOf(question.item)
    if (clean && !state.hits.includes(key) && !learned().includes(key)) {
      const { firstHits, markFirstHit } = useProgress.getState()
      if (firstHits[quizKey]?.includes(key)) mark(key)
      else markFirstHit(quizKey, key)
    }
    setState({
      ...state,
      phase: 'solved',
      shaking: null,
      results: [...results, clean],
      hits: clean ? [...state.hits, key] : state.hits,
      retry: clean
        ? state.retry
        : [...state.retry.filter((r) => r.key !== key), { key, dueId: question.id + 1 + RETRY_AFTER }],
    })
  }

  const miss = (answer: string) => {
    if (phase !== 'question') return
    setState({ ...state, clean: false, shaking: answer, misses: [...misses, answer], strikes: strikes + 1 })
  }

  /** Koniec pokazu (albo dziecko go pominęło): pora na pytanie. */
  const finishDemo = () => setState((s) => (s.phase === 'demo' ? { ...s, phase: 'question' } : s))

  /** Dobry ruch w pytaniu z kilku części: podpowiedź liczy się od nowa. */
  const progress = () => setState((s) => ({ ...s, strikes: 0 }))

  /** „Posłuchaj” i tapnięcie w sówkę. Pokaz zaczyna się od nowa. Bez czytanego pytania („Czytam sam!”) powtarza polecenie. */
  const repeat = () => {
    if (phase === 'demo') setState((s) => ({ ...s, replays: s.replays + 1 }))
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
      ? config.afterMiss(question.item, question.data, misses.at(-1) ?? '', strikes)
      : config.prompt(question.item, question.data)
    if (parts.length > 0) say(parts)
  })
  const speakPraise = useEffectEvent((onEnd: () => void) => say(config.praise(question.item, question.data), onEnd))
  const speakSummary = useEffectEvent(() => {
    say([{ key: 'round-done', text: ['Brawo! Koniec rundy.', ...newAccessories.map(giftText)].join(' ') }, GO_ON])
  })
  const goNext = useEffectEvent(next)

  useEffect(() => {
    if (phase !== 'question') return
    const timer = setTimeout(() => speakPrompt(), PROMPT_DELAY)
    return () => clearTimeout(timer)
  }, [question.id, phase])

  useEffect(() => {
    // Po dobrym ruchu (`progress`) powtórka jest już niepotrzebna i przerwałaby czytaną sylabę.
    if (phase !== 'question' || strikes === 0) return
    const timer = setTimeout(() => speakMiss(), MISS_DELAY)
    return () => clearTimeout(timer)
  }, [question.id, phase, strikes])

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

  const mood: MascotMood = phase === 'question' || phase === 'demo' ? 'idle' : 'excited'

  return {
    id: question.id,
    item: question.item,
    data: question.data,
    phase,
    mood,
    results,
    shaking,
    misses,
    hint: phase === 'question' && strikes >= MISSES_TO_HINT,
    newAccessories,
    lacksVoice,
    say,
    solve,
    miss,
    finishDemo,
    /** Klucz komponentu pokazu: nowy zaczyna go od początku. */
    demoKey: `${question.id}-${state.replays}`,
    progress,
    repeat,
    restart: next,
  }
}

export type Quiz = Pick<
  ReturnType<typeof useQuiz>,
  'phase' | 'mood' | 'results' | 'newAccessories' | 'repeat' | 'restart'
>
