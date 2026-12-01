import { useEarnedAccessories } from '../store/progress'
import { Mascot, type MascotMood } from './Mascot'

export function LevelHeader({
  title,
  badgeColor,
  mood,
  onBack,
}: {
  title: string
  badgeColor: string
  mood: MascotMood
  onBack: () => void
}) {
  const accessories = useEarnedAccessories()

  return (
    <div className="flex items-center justify-between w-full max-w-2xl mx-auto gap-3">
      <button
        type="button"
        onClick={onBack}
        style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
        className="toy-btn rounded-full bg-white border-2 border-slate-200 px-5 py-2 text-base sm:text-lg font-bold text-berry-dark cursor-pointer"
      >
        ← Wróć
      </button>
      <span
        className="hidden sm:inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold text-white shadow-sm"
        style={{ backgroundColor: badgeColor }}
      >
        {title}
      </span>
      <Mascot mood={mood} size={74} accessories={accessories} />
    </div>
  )
}
