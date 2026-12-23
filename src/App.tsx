import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { OpenLevel } from './components/OpenLevel'
import { StartScreen } from './components/StartScreen'
import { LevelMenu } from './components/LevelMenu'
import { useSpeech } from './audio/useSpeech'
import type { Level } from './data/levels'
import { Level1Letters } from './components/Level1Letters'
import { Level2Syllables } from './components/Level2Syllables'
import { Level3Words } from './components/Level3Words'
import { Level4English } from './components/Level4English'
import { Level5Reading } from './components/Level5Reading'
import { Level6EnglishABC } from './components/Level6EnglishABC'
import { Level7Digraphs } from './components/Level7Digraphs'
import { PolishAlphabet } from './components/PolishAlphabet'
import { SentencesLevel } from './components/SentencesLevel'
import { TraceLevel } from './components/TraceLevel'
import { ForeignVocabulary } from './components/ForeignVocabulary'
import { ForeignAlphabet } from './components/ForeignAlphabet'

type ScreenId = 'start' | 'menu' | `level${Level}`

/** Woła `onMount` raz, gdy ekran pojawia się na stronie, czyli dopiero po zniknięciu poprzedniego. */
function Screen({ onMount, children }: { onMount: () => void; children: ReactNode }) {
  const run = useRef(onMount)
  useLayoutEffect(() => run.current(), [])
  return children
}

function App() {
  const [screen, setScreen] = useState<ScreenId>('start')
  const scroller = useRef<HTMLDivElement>(null)
  // Hook na poziomie App, bo powitanie ma brzmieć dalej, gdy ekran startowy już zniknie.
  const { say } = useSpeech()
  // Miejsce w menu, z którego dziecko weszło do poziomu: po „Wróć” ma je zobaczyć znowu.
  const [menuTop, setMenuTop] = useState(0)
  const [last, setLast] = useState<Level>()

  const help = { key: 'menu-help', text: 'Naciśnij duży zielony przycisk i graj ze mną!' }

  const start = () => {
    say([{ key: 'greeting', text: 'Cześć!' }, help])
    setScreen('menu')
  }

  const openLevel = (level: Level) => {
    if (screen === 'menu') setMenuTop(scroller.current?.scrollTop ?? 0)
    setLast(level)
    setScreen(`level${level}`)
  }

  // Wszystkie ekrany przewijają się w jednym kontenerze, więc nowy dziedziczyłby przewinięcie poprzedniego.
  const placeScreen = () => {
    if (scroller.current) scroller.current.scrollTop = screen === 'menu' ? menuTop : 0
  }

  return (
    <MotionConfig reducedMotion="user">
    <div ref={scroller} className="relative h-dvh w-screen overflow-y-auto bg-gradient-to-b from-[#e0f4ff] via-[#fefaf0] to-[#f1fae8]">
      {/* Dekoracyjne tło nieba i chmurek — wyłącznie wizualne */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-12 -left-12 w-56 h-56 rounded-full bg-sun/20 blur-2xl" />
        <div className="absolute top-16 right-8 w-44 h-44 rounded-full bg-sky/15 blur-2xl" />
        <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-leaf/15 to-transparent" />
        <svg className="absolute top-8 left-[8%] w-28 text-white/75" viewBox="0 0 120 60" fill="currentColor">
          <path d="M25 48h68a16 16 0 0 0 2-32 22 22 0 0 0-42-6 18 18 0 0 0-28 14 13 13 0 0 0 0 24Z" />
        </svg>
        <svg className="hidden sm:block absolute top-20 right-[10%] w-32 text-white/70" viewBox="0 0 120 60" fill="currentColor">
          <path d="M25 48h68a16 16 0 0 0 2-32 22 22 0 0 0-42-6 18 18 0 0 0-28 14 13 13 0 0 0 0 24Z" />
        </svg>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          // Ekrany mają flex-1, więc wypełniają całą wysokość i mogą wyśrodkować kartę.
          className="relative z-10 min-h-full flex flex-col"
        >
          <OpenLevel value={openLevel}>
          <Screen onMount={placeScreen}>
            {screen === 'start' && <StartScreen onStart={start} />}
            {screen === 'menu' && <LevelMenu last={last} onSelect={openLevel} onHelp={() => say(help)} />}
            {screen === 'levelabc' && <PolishAlphabet onBack={() => setScreen('menu')} />}
            {screen === 'levelpisanie' && <TraceLevel onBack={() => setScreen('menu')} />}
            {screen === 'levelzdania' && <SentencesLevel onBack={() => setScreen('menu')} />}
            {screen === 'level1' && <Level1Letters onBack={() => setScreen('menu')} />}
            {screen === 'level2' && <Level2Syllables onBack={() => setScreen('menu')} />}
            {screen === 'level3' && <Level3Words onBack={() => setScreen('menu')} />}
            {screen === 'level4' && <Level4English onBack={() => setScreen('menu')} />}
            {screen === 'level5' && <Level5Reading onBack={() => setScreen('menu')} />}
            {screen === 'level6' && <Level6EnglishABC onBack={() => setScreen('menu')} />}
            {screen === 'level7' && <Level7Digraphs onBack={() => setScreen('menu')} />}
            {screen === 'levelit' && <ForeignVocabulary code="it" onBack={() => setScreen('menu')} />}
            {screen === 'levelja' && <ForeignVocabulary code="ja" onBack={() => setScreen('menu')} />}
            {screen === 'levelko' && <ForeignVocabulary code="ko" onBack={() => setScreen('menu')} />}
            {screen === 'levelja-abc' && <ForeignAlphabet code="ja" onBack={() => setScreen('menu')} />}
            {screen === 'levelko-abc' && <ForeignAlphabet code="ko" onBack={() => setScreen('menu')} />}
          </Screen>
          </OpenLevel>
        </motion.div>
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}

export default App
