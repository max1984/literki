import { useEarnedAccessories } from '../store/progress'
import { Mascot, type MascotMood } from './Mascot'

export function LevelHeader({
  title,
  badgeColor,
  mood,
  onBack,
  onMascot,
}: {
  title: string
  badgeColor: string
  mood: MascotMood
  onBack: () => void
  /** Tapnięcie w sówkę: powtarza pytanie. */
  onMascot?: () => void
}) {
  const accessories = useEarnedAccessories()
  // Korona na czapce i balonik wystają ponad sówkę, a w poziomie nagłówek jest tuż przy krawędzi ekranu.
  const tall = accessories.includes('balloon') || (accessories.includes('crown') && accessories.includes('hat'))
  const mascot = (
    <span className={`block ${tall ? 'pt-3' : ''}`}>
      <Mascot mood={mood} size={tall ? 62 : 74} accessories={accessories} />
    </span>
  )

  return (
    <div className="flex items-center justify-between w-full max-w-3xl mx-auto gap-3">
      <button
        type="button"
        onClick={onBack}
        style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
        className="toy-btn rounded-full bg-white border-2 border-slate-200 px-5 py-2 text-base sm:text-lg font-bold text-berry-dark cursor-pointer"
      >
        ← Wróć
      </button>
      <h1
        className="max-sm:sr-only inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold text-white shadow-sm"
        style={{ backgroundColor: badgeColor }}
      >
        {title}
      </h1>
      {onMascot ? (
        <button type="button" onClick={onMascot} aria-label="Sówka: powtórz" className="cursor-pointer">
          {mascot}
        </button>
      ) : (
        mascot
      )}
    </div>
  )
}
