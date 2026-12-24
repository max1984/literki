import { useEarnedAccessories } from '../store/progress'
import { Mascot } from './Mascot'
import { MissingVoiceNote } from './MissingVoiceNote'

const TITLE = [
  ['L', '#e11d48'],
  ['i', '#c2410c'],
  ['t', '#15803d'],
  ['e', '#0369a1'],
  ['r', '#7c3aed'],
  ['k', '#be185d'],
  ['i', '#0e7490'],
]

/** Ekran startowy. Safari na iOS blokuje mowę poza gestem użytkownika, więc apka
 * nic nie mówi, dopóki dziecko nie tapnie tutaj; `onStart` od razu wita głosem
 * (App), co odblokowuje mowę także w poziomach. */
export function StartScreen({ onStart, lacksPolish }: { onStart: () => void; lacksPolish: boolean }) {
  const accessories = useEarnedAccessories()
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-7 short:gap-4 px-4 py-6 short:py-4 text-center">
      <h1 aria-label="Literki" className="flex gap-1.5 sm:gap-2.5">
        {TITLE.map(([letter, color], i) => (
          <span
            key={i}
            aria-hidden="true"
            className="title-block flex items-center justify-center rounded-xl sm:rounded-2xl font-bold text-white w-[min(12vw,4.75rem)] h-[min(12vw,4.75rem)] text-[min(9vw,3.5rem)] leading-none"
            style={{ backgroundColor: color, animationDelay: `${i * 0.14}s`, ['--turn' as string]: `${i % 2 ? 4 : -4}deg` }}
          >
            {letter}
          </span>
        ))}
      </h1>

      {/* Miejsce nad sówką zostaje na czapkę i koronę. */}
      <div className="relative mt-8 sm:mt-12 short:mt-8 w-[min(58vw,34dvh,21rem)] [&>svg]:block [&>svg]:w-full [&>svg]:h-auto">
        <Mascot size={320} accessories={accessories} wave />
        {/* Sówka stoi na stosie książek. */}
        <svg viewBox="0 0 200 46" className="relative -mt-[7%]" aria-hidden="true">
          <ellipse cx="100" cy="43" rx="98" ry="4" fill="#0f172a" opacity="0.12" />
          <rect x="24" y="2" width="150" height="19" rx="5" fill="#0ea5e9" />
          <path d="M34 6H174V17H34Q39 11.5 34 6Z" fill="#fffaf0" />
          <path d="M44 10H168M44 13.5H168" stroke="#dbd0b8" strokeWidth="1" />
          <rect x="10" y="22" width="172" height="21" rx="5" fill="#f43f5e" />
          <path d="M10 26.5H170Q165 32.5 170 38.5H10Z" fill="#fffaf0" />
          <path d="M16 30.5H160M16 34.5H160" stroke="#dbd0b8" strokeWidth="1" />
        </svg>
      </div>

      <p className="rounded-full bg-white/85 px-5 py-1.5 text-lg sm:text-xl font-bold text-slate-700 max-w-md leading-snug">
        Ucz się liter, czytania i liczenia z sówką!
      </p>
      <button
        type="button"
        onClick={onStart}
        style={{ ['--toy-shadow' as string]: '#14532d' }}
        className="toy-btn rounded-full bg-leaf-dark text-white text-3xl sm:text-4xl font-bold px-12 py-5 cursor-pointer"
      >
        Zacznij! 🎉
      </button>
      {lacksPolish && <MissingVoiceNote polish />}
    </div>
  )
}
