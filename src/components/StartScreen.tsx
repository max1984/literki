import { Mascot } from './Mascot'

/** Ekran startowy. Safari na iOS blokuje mowę poza gestem użytkownika, więc apka
 * nic nie mówi, dopóki dziecko nie tapnie tutaj; `onStart` od razu wita głosem
 * (App), co odblokowuje mowę także w poziomach. */
export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center px-4 py-8 text-center">
      <div className="m-auto w-full max-w-lg stage-card rounded-[2.5rem] px-6 py-10 sm:px-10 sm:py-12 flex flex-col items-center gap-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-sun/25 border border-sun/60 px-4 py-1 text-sm font-bold text-amber-900">
          ✨ Nauka przez zabawę
        </span>
        <Mascot mood="happy" size={168} />
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-5xl sm:text-6xl font-bold text-berry-dark tracking-tight">Literki</h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-md leading-relaxed">
            Ucz się liter, głosek i pierwszych słów razem z sówką!
          </p>
        </div>
        <button
          type="button"
          onClick={onStart}
          style={{ ['--toy-shadow' as string]: '#15803d' }}
          className="toy-btn rounded-full bg-leaf-dark text-white text-2xl sm:text-3xl font-bold px-12 py-5 cursor-pointer"
        >
          Zacznij! 🎉
        </button>
      </div>
    </div>
  )
}
