import { motion } from 'framer-motion'
import { SECTIONS, levelInfo, type Level } from '../data/levels'
import { levelCounts, nextLevel, starCount } from '../store/counts'
import { useProgress, useEarnedAccessories } from '../store/progress'
import { LevelArt } from './LevelArt'
import { Mascot } from './Mascot'
import { Star } from './Star'

export function LevelMenu({
  last,
  onSelect,
  onHelp,
}: {
  /** Poziom, z którego dziecko właśnie wróciło. */
  last?: Level
  onSelect: (level: Level) => void
  /** Tapnięcie w sówkę: mówi, co zrobić. */
  onHelp: () => void
}) {
  const progress = useProgress()
  const accessories = useEarnedAccessories()
  const counts = levelCounts(progress)
  const next = levelInfo(nextLevel(counts, last))

  return (
    <div className="flex-1 flex flex-col items-center px-4 py-8">
      <div className="m-auto w-full max-w-4xl flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <button type="button" onClick={onHelp} aria-label="Sówka: co robić?" className="cursor-pointer">
            <Mascot size={150} accessories={accessories} />
          </button>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border-2 border-sun/60 px-4 py-1 text-sm font-bold text-amber-900 shadow-sm">
            <Star className="w-6 h-6" />
            <span>Zdobyte gwiazdki: {starCount(progress)}</span>
          </div>
          {/* Dziecko, które jeszcze nie czyta, nie wybierze poziomu z listy: jeden duży przycisk prowadzi je dalej. */}
          <motion.button
            type="button"
            onClick={() => onSelect(next.id)}
            aria-label={`Graj: ${next.label}`}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ ['--toy-shadow' as string]: '#14532d' }}
            className="toy-btn my-3 rounded-full bg-leaf-dark text-white pl-9 pr-11 py-5 flex items-center gap-5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-14 h-14 md:w-16 md:h-16" fill="currentColor" aria-hidden="true">
              <path d="M6 4.6v14.8a1.6 1.6 0 0 0 2.4 1.4l12.4-7.4a1.6 1.6 0 0 0 0-2.8L8.4 3.2A1.6 1.6 0 0 0 6 4.6Z" />
            </svg>
            <span className="text-left">
              <span className="block text-4xl md:text-5xl font-bold leading-tight">Graj!</span>
              <span className="block text-lg md:text-xl font-bold text-white">{next.label}</span>
            </span>
          </motion.button>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 text-center">Wybierz poziom</h1>
        </div>

        {SECTIONS.map((section) => (
          <section key={section.name} className="w-full flex flex-col gap-3" aria-label={section.name}>
            <h2 className="self-start rounded-full bg-white/85 px-4 py-1 text-2xl font-bold text-slate-700 flex items-center gap-2">
              <span aria-hidden="true">{section.flag}</span>
              {section.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
              {section.levels.map((l, i) => {
                const { learned, total } = counts[l.id]
                const pct = total > 0 ? Math.min(100, Math.round((learned / total) * 100)) : 0
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onSelect(l.id)}
                    style={{ ['--toy-shadow' as string]: l.shadow }}
                    className="toy-btn group rounded-3xl bg-white overflow-hidden flex flex-col text-center cursor-pointer"
                  >
                    <div className="relative w-full h-36" style={{ background: `radial-gradient(circle at 50% 35%, #ffffff40, #ffffff00 65%), ${l.color}` }}>
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-white w-8 h-8 flex items-center justify-center text-base font-bold text-slate-800" aria-hidden="true">
                        {i + 1}
                      </span>
                      {total > 0 && learned >= total && <Star className="absolute top-2 right-2 w-10 h-10" />}
                      <LevelArt level={l.id} className="w-full h-full py-3 transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <div className="flex-1 w-full flex flex-col justify-between gap-2 px-4 pt-3 pb-4">
                      <div>
                        <div className="font-bold text-xl leading-tight text-slate-800">{l.label}</div>
                        <div className="text-sm text-slate-600 mt-0.5">{l.subtitle}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-3 flex-1 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${pct}%`, backgroundColor: l.color }}
                          />
                        </div>
                        <span className="text-sm font-bold text-slate-600">{learned}/{total}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
