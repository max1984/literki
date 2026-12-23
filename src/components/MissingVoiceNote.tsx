/** Dla rodzica: bez głosu w tym języku słychać ciszę albo słowa czytane po polsku. */
export function MissingVoiceNote() {
  return (
    <p className="text-sm text-slate-600 text-center max-w-md">
      Dla rodzica: to urządzenie nie ma głosu w tym języku. Można go dodać w ustawieniach systemu, tam gdzie czytanie
      treści na głos.
    </p>
  )
}
