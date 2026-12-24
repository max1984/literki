/**
 * Dla rodzica: bez głosu w danym języku słychać ciszę albo słowa czytane innym głosem.
 * `polish`: brakuje polskiego, więc dotyczy to całej apki, a nie jednego poziomu.
 */
export function MissingVoiceNote({ polish = false }: { polish?: boolean }) {
  return (
    // Na ekranie startowym pod tekstem jest łąka, stąd jasne tło.
    <p className={`text-sm text-center max-w-md ${polish ? 'rounded-2xl bg-white/85 px-4 py-2 text-slate-700' : 'text-slate-600'}`}>
      {polish
        ? 'Dla rodzica: to urządzenie nie ma polskiego głosu, więc sówka może milczeć albo źle czytać litery i słowa.'
        : 'Dla rodzica: to urządzenie nie ma głosu w tym języku.'}{' '}
      Można go dodać w ustawieniach systemu, tam gdzie czytanie treści na głos.
    </p>
  )
}
