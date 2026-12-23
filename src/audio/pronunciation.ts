// Poprawki tekstu tylko dla syntezatora (na ekranie zostaje zwykła pisownia).
// Polski głos czyta „lo” i „sa” jak skróty (el-o, es-a), a „a” w „A is for apple”
// brzmi po angielsku jak przedimek, nie jak nazwa litery. Zamienniki porównane
// z prawdziwymi słowami na głosach Zosia i Daniel: „ssa” jest bliskie „sa” z „samolot”,
// „loo” lepsze od „lo”, ale nieco przeciągnięte (do posłuchania na iPadzie).
const POLISH_SYLLABLES: Record<string, string> = { lo: 'loo', sa: 'ssa' }

/** Tekst, który ma dostać syntezator. Małe litery, bo wielkie bywają literowane. */
export function forSpeech(text: string, lang: string): string {
  const lower = text.toLowerCase()
  if (lang.startsWith('pl')) return POLISH_SYLLABLES[lower] ?? lower
  if (lang.startsWith('en')) return lower.replace(/^a is for /, '"a" is for ')
  return lower
}
