import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { OpenLevel } from './components/OpenLevel'
import { Scenery } from './components/Scenery'
import { StartScreen } from './components/StartScreen'
import { LevelMenu } from './components/LevelMenu'
import { useSpeech } from './audio/useSpeech'
import { ensureMorseContext, resumeMorseContext } from './audio/morseTone'
import type { Level } from './data/levels'
import { Level1Letters } from './components/Level1Letters'
import { Level2Syllables } from './components/Level2Syllables'
import { Level3Words } from './components/Level3Words'
import { Level4English } from './components/Level4English'
import { Level5Reading } from './components/Level5Reading'
import { Level6EnglishABC } from './components/Level6EnglishABC'
import { Level7Digraphs } from './components/Level7Digraphs'
import { MathLevel } from './components/MathLevel'
import { PolishAlphabet } from './components/PolishAlphabet'
import { SentencesLevel } from './components/SentencesLevel'
import { TraceLevel } from './components/TraceLevel'
import { ForeignVocabulary } from './components/ForeignVocabulary'
import { ForeignAlphabet } from './components/ForeignAlphabet'
import { MorseIntro } from './components/MorseIntro'
import { MorseQuiz } from './components/MorseQuiz'
import { FactsLevel } from './components/FactsLevel'

type ScreenId = 'start' | 'menu' | `level${Level}`

/** Woła `onMount` raz, gdy ekran pojawia się na stronie, czyli dopiero po zniknięciu poprzedniego. */
function Screen({ onMount, children }: { onMount: () => void; children: ReactNode }) {
  const run = useRef(onMount)
  useLayoutEffect(() => run.current(), [])
  return children
}

function App() {
  const [screen, setScreen] = useState<ScreenId>('start')
  const scroller = useRef<HTMLElement>(null)
  // Hook na poziomie App, bo powitanie ma brzmieć dalej, gdy ekran startowy już zniknie.
  const { say, lacksVoice } = useSpeech()
  // Miejsce w menu, z którego dziecko weszło do poziomu: po „Wróć” ma je zobaczyć znowu.
  const [menuTop, setMenuTop] = useState(0)
  const [last, setLast] = useState<Level>()

  const help = { key: 'menu-help', text: 'Naciśnij duży zielony przycisk i graj ze mną!' }

  const start = () => {
    // Pierwsze tapnięcie: odblokowuje syntezator mowy (wyżej) i ton Morse'a (iOS wymaga obu w geście).
    ensureMorseContext()
    say([{ key: 'greeting', text: 'Cześć!' }, help])
    setScreen('menu')
  }

  const openLevel = (level: Level) => {
    resumeMorseContext()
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
    <main ref={scroller} className="relative h-dvh w-screen overflow-y-auto bg-gradient-to-b from-[#bfe5fd] via-[#eef8fd] to-[#fdf8e7]">
      <Scenery calm={screen !== 'start' && screen !== 'menu'} />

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
            {screen === 'start' && <StartScreen onStart={start} lacksPolish={lacksVoice('pl-PL')} />}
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
            {screen === 'levelliczenie' && <MathLevel op="liczenie" onBack={() => setScreen('menu')} />}
            {screen === 'leveldodawanie' && <MathLevel op="dodawanie" onBack={() => setScreen('menu')} />}
            {screen === 'levelodejmowanie' && <MathLevel op="odejmowanie" onBack={() => setScreen('menu')} />}
            {screen === 'levelmnozenie' && <MathLevel op="mnozenie" onBack={() => setScreen('menu')} />}
            {screen === 'leveldzielenie' && <MathLevel op="dzielenie" onBack={() => setScreen('menu')} />}
            {screen === 'levelit' && <ForeignVocabulary code="it" onBack={() => setScreen('menu')} />}
            {screen === 'levelja' && <ForeignVocabulary code="ja" onBack={() => setScreen('menu')} />}
            {screen === 'levelko' && <ForeignVocabulary code="ko" onBack={() => setScreen('menu')} />}
            {screen === 'levelja-abc' && <ForeignAlphabet code="ja" onBack={() => setScreen('menu')} />}
            {screen === 'levelko-abc' && <ForeignAlphabet code="ko" onBack={() => setScreen('menu')} />}
            {screen === 'levelmorse' && <MorseIntro onBack={() => setScreen('menu')} />}
            {screen === 'levelmorse-quiz' && <MorseQuiz onBack={() => setScreen('menu')} />}
            {screen === 'levelzwierzeta' && <FactsLevel topic="zwierzeta" onBack={() => setScreen('menu')} />}
            {screen === 'levelkosmos' && <FactsLevel topic="kosmos" onBack={() => setScreen('menu')} />}
            {screen === 'levelcialo' && <FactsLevel topic="cialo" onBack={() => setScreen('menu')} />}
          </Screen>
          </OpenLevel>
        </motion.div>
      </AnimatePresence>
    </main>
    </MotionConfig>
  )
}

export default App
