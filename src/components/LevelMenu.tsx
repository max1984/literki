import { motion } from 'framer-motion'
import { SECTIONS, levelInfo, type Level } from '../data/levels'
import { levelCounts, nextLevel, starCount } from '../store/counts'
import { useProgress, useEarnedAccessories } from '../store/progress'
import { Mascot } from './Mascot'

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
            <Mascot mood="idle" size={114} accessories={accessories} />
          </button>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border-2 border-sun/60 px-4 py-1 text-sm font-bold text-amber-900 shadow-sm">
            <span>⭐</span>
            <span>Zdobyte gwiazdki: {starCount(progress)}</span>
          </div>
          {/* Dziecko, które jeszcze nie czyta, nie wybierze poziomu z listy: jeden duży przycisk prowadzi je dalej. */}
          <motion.button
            type="button"
            onClick={() => onSelect(next.id)}
            aria-label={`Graj: ${next.label}`}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ ['--toy-shadow' as string]: '#15803d' }}
            className="toy-btn my-3 rounded-full bg-leaf-dark text-white pl-9 pr-11 py-5 flex items-center gap-5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-14 h-14 md:w-16 md:h-16" fill="currentColor" aria-hidden="true">
              <path d="M6 4.6v14.8a1.6 1.6 0 0 0 2.4 1.4l12.4-7.4a1.6 1.6 0 0 0 0-2.8L8.4 3.2A1.6 1.6 0 0 0 6 4.6Z" />
            </svg>
            <span className="text-left">
              <span className="block text-4xl md:text-5xl font-bold leading-tight">Graj!</span>
              <span className="block text-lg md:text-xl font-bold text-white/90">{next.label}</span>
            </span>
          </motion.button>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 text-center">Wybierz poziom</h2>
        </div>

        {SECTIONS.map((section) => (
          <section key={section.name} className="w-full flex flex-col gap-3" aria-label={section.name}>
            <h3 className="text-2xl font-bold text-slate-700 flex items-center gap-2">
              <span aria-hidden="true">{section.flag}</span>
              {section.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
              {section.levels.map((l, i) => {
                const { learned, total } = counts[l.id]
                const pct = total > 0 ? Math.min(100, Math.round((learned / total) * 100)) : 0
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onSelect(l.id)}
                    style={{ backgroundColor: l.color, ['--toy-shadow' as string]: l.shadow }}
                    className="toy-btn rounded-3xl flex flex-col items-center justify-between gap-3 p-5 text-white text-center cursor-pointer min-h-[210px]"
                  >
                    <span className="rounded-full bg-white/25 px-3 py-0.5 text-xs font-bold uppercase tracking-wider">
                      Poziom {i + 1}
                    </span>
                    <div className="w-16 h-16 rounded-2xl bg-white/25 flex items-center justify-center text-4xl shadow-inner">
                      {l.emoji}
                    </div>
                    <div>
                      <div className="font-bold text-xl leading-tight">{l.label}</div>
                      <div className="text-xs text-white/90 mt-1">{l.subtitle}</div>
                    </div>
                    <div className="w-full">
                      <div className="flex justify-between text-xs font-bold text-white/90 mb-1">
                        <span>Postęp</span>
                        <span>{learned}/{total}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-white transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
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
