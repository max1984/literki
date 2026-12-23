import { ALPHABET } from '../data/alphabet'
import { LONG_WORDS, WORDS, SYLLABLE_PARTS } from '../data/words'
import { READING_WORDS } from '../data/reading'
import { ENGLISH_WORDS, ENGLISH_ALPHABET } from '../data/english'
import { DIGRAPH_WORDS } from '../data/digraphs'
import { SENTENCES } from '../data/sentences'
import { FOREIGN_LANGUAGES } from '../data/languages'
import { HANGUL, HIRAGANA } from '../data/scripts'
import { SECTIONS, type Level } from '../data/levels'
import { useProgress, useEarnedAccessories } from '../store/progress'
import { Mascot } from './Mascot'

export function LevelMenu({ onSelect }: { onSelect: (level: Level) => void }) {
  const learnedLetters = useProgress((s) => s.learnedLetters.length)
  const learnedSyllables = useProgress((s) => s.learnedSyllables.length)
  const learnedWords = useProgress((s) => s.learnedWords.length)
  const learnedEnglish = useProgress((s) => s.learnedEnglishWords.length)
  const learnedReading = useProgress((s) => s.learnedReadingWords.length)
  const learnedEnglishLetters = useProgress((s) => s.learnedEnglishLetters.length)
  const learnedDigraphs = useProgress((s) => s.learnedDigraphWords.length)
  const learnedAlphabet = useProgress((s) => s.learnedAlphabet.length)
  const learnedSentences = useProgress((s) => s.learnedSentences.length)
  const traced = useProgress((s) => s.tracedLetters.length)
  const learnedForeign = useProgress((s) => s.learnedForeignWords)
  const learnedForeignLetters = useProgress((s) => s.learnedForeignLetters)
  const accessories = useEarnedAccessories()

  const foreignCount = (code: string) => learnedForeign[code]?.length ?? 0
  const counts: Record<Level, { learned: number; total: number }> = {
    1: { learned: learnedLetters, total: ALPHABET.length },
    2: { learned: learnedSyllables, total: SYLLABLE_PARTS.length },
    3: { learned: learnedWords, total: WORDS.length + LONG_WORDS.length },
    4: { learned: learnedEnglish, total: ENGLISH_WORDS.length },
    5: { learned: learnedReading, total: READING_WORDS.length },
    6: { learned: learnedEnglishLetters, total: ENGLISH_ALPHABET.length },
    7: { learned: learnedDigraphs, total: DIGRAPH_WORDS.length },
    it: { learned: foreignCount('it'), total: Object.keys(FOREIGN_LANGUAGES[0].words).length },
    ja: { learned: foreignCount('ja'), total: Object.keys(FOREIGN_LANGUAGES[1].words).length },
    ko: { learned: foreignCount('ko'), total: Object.keys(FOREIGN_LANGUAGES[2].words).length },
    abc: { learned: learnedAlphabet, total: ALPHABET.length },
    zdania: { learned: learnedSentences, total: SENTENCES.length },
    pisanie: { learned: traced, total: ALPHABET.length * 2 },
    'ja-abc': { learned: learnedForeignLetters?.ja?.length ?? 0, total: HIRAGANA.length },
    'ko-abc': { learned: learnedForeignLetters?.ko?.length ?? 0, total: HANGUL.length },
  }
  const totalLearned = Object.values(counts).reduce((sum, c) => sum + c.learned, 0)

  return (
    <div className="flex-1 flex flex-col items-center px-4 py-8">
      <div className="m-auto w-full max-w-4xl flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <Mascot mood="idle" size={114} accessories={accessories} />
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border-2 border-sun/60 px-4 py-1 text-sm font-bold text-amber-900 shadow-sm">
            <span>⭐</span>
            <span>Zdobyte gwiazdki: {totalLearned}</span>
          </div>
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
