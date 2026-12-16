import { useCallback, useEffect, useRef, useState } from 'react'

// Nagrania (jeśli kiedyś się pojawią) — zob. src/assets/audio/README.md.
// import.meta.glob buduje mapę w czasie builda, więc działa też z `base`
// ustawionym na GitHub Pages bez żadnej dodatkowej logiki ścieżek.
const audioFiles = import.meta.glob('../assets/audio/**/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const AUDIO_MANIFEST: Record<string, string> = Object.fromEntries(
  Object.entries(audioFiles).map(([path, url]) => [
    path.split('/').pop()!.replace(/\.mp3$/, ''),
    url,
  ])
)

/**
 * Wybiera głos dla `lang` z listy `voices`. Głosy sieciowe
 * (`localService: false`) bywają zawodne na niektórych przeglądarkach/
 * urządzeniach — po nieudanym użyciu silnik potrafi po cichu wrócić do
 * domyślnego głosu systemu (np. polskiego), mimo ustawionego `.voice`/
 * `.lang`. Jeśli jest dostępny lokalny głos w tym samym języku, wolimy go
 * od sieciowego.
 */
export function pickVoiceForLang(
  voices: SpeechSynthesisVoice[],
  lang: string
): SpeechSynthesisVoice | undefined {
  const base = lang.split('-')[0].toLowerCase()
  const pickLocalFirst = (candidates: SpeechSynthesisVoice[]) =>
    candidates.find((v) => v.localService) ?? candidates[0]

  const exact = voices.filter((v) => v.lang === lang)
  if (exact.length > 0) return pickLocalFirst(exact)

  const prefix = voices.filter((v) => v.lang.toLowerCase().startsWith(base))
  if (prefix.length > 0) return pickLocalFirst(prefix)

  return undefined
}

/**
 * Mówi `key` (np. "letter-b", "syllable-ma", "word-mama", "en-word-cat").
 * Jeśli istnieje nagranie w AUDIO_MANIFEST, gra je; inaczej wypowiada
 * `fallbackText` przez Web Speech API w języku `lang` (domyślnie polski).
 * `fallbackText` MUSI być tym, co naprawdę ma zabrzmieć — dla głoski to
 * otwarta sylaba ("ba"), nie sama spółgłoska: syntezator wypowiedziałby
 * nazwę litery ("be"), nie głoskę. Litery jako takie mówimy tylko w
 * kontekście "b jak balon" (ucz nazwy litery, nie głoski).
 *
 * Trzeba wywołać `speak` z wnętrza handlera kliknięcia/tapnięcia — Safari na
 * iOS blokuje audio/speech poza gestem użytkownika (dlatego nie ma tu
 * żadnego autoodtwarzania przy montowaniu komponentu).
 */
export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  // Chrome i Safari potrafią „zgubić” wypowiedź, do której nic nie trzyma
  // referencji (GC w trakcie mówienia ucina dźwięk albo gubi ustawiony głos).
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const pendingRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const update = () => setVoices(window.speechSynthesis.getVoices())
    update()
    window.speechSynthesis.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])

  // Wyjście z ekranu nie może zostawić mówiącego syntezatora ani grającego nagrania.
  useEffect(() => {
    return () => {
      if (pendingRef.current) clearTimeout(pendingRef.current)
      audioRef.current?.pause()
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && utteranceRef.current) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const speak = useCallback(
    (key: string, fallbackText: string, lang: string = 'pl-PL') => {
      const recorded = AUDIO_MANIFEST[key]
      if (recorded) {
        audioRef.current?.pause()
        const audio = new Audio(recorded)
        audioRef.current = audio
        void audio.play()
        return
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
      const synth = window.speechSynthesis
      if (pendingRef.current) {
        clearTimeout(pendingRef.current)
        pendingRef.current = null
      }

      const utterance = new SpeechSynthesisUtterance(fallbackText.toLowerCase())
      utterance.lang = lang
      utterance.rate = 0.8
      // Przy pierwszym kliknięciu `voiceschanged` mogło jeszcze nie przyjść.
      const available = voices.length > 0 ? voices : synth.getVoices()
      const voice = pickVoiceForLang(available, lang)
      if (voice) utterance.voice = voice
      const release = () => {
        if (utteranceRef.current === utterance) utteranceRef.current = null
      }
      utterance.onend = release
      utterance.onerror = release

      const start = () => {
        pendingRef.current = null
        utteranceRef.current = utterance
        synth.speak(utterance)
      }

      // cancel() tylko gdy faktycznie jest coś do przerwania. speak() w tym samym
      // takcie co cancel() na części przeglądarek resetuje wybrany głos (po polsku
      // zamiast po angielsku), więc wtedy startujemy w kolejnym takcie. Nie ruszamy
      // tego przy pierwszej wypowiedzi: iOS wymaga, by ta padła wprost w geście.
      if (synth.speaking || synth.pending) {
        synth.cancel()
        pendingRef.current = setTimeout(start, 0)
      } else {
        start()
      }
    },
    [voices]
  )

  return { speak }
}
