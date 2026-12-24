import { useCallback, useEffect, useRef, useState } from 'react'
import { forSpeech } from './pronunciation'
import { playMorse } from './morseTone'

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

// Głosy Eloquence z iOS i macOS (Eddy, Flo, Grandma…) brzmią jak robot, a na liście
// systemowej stoją przed naturalnymi głosami włoskim, japońskim i koreańskim.
const ROBOTIC = /eloquence|^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i
const BETTER = /premium|enhanced|ulepszon|rozszerzon/i

/** Im mniej, tym lepszy głos: najpierw lokalne, potem naturalne, na końcu te ulepszone przed zwykłymi. */
function voiceRank(voice: SpeechSynthesisVoice): number {
  const id = `${voice.name} ${voice.voiceURI}`
  const robotic = ROBOTIC.test(voice.name) || /eloquence/i.test(voice.voiceURI)
  return (robotic ? 4 : 0) + (voice.localService ? 0 : 2) + (BETTER.test(id) ? 0 : 1)
}

const LONG_CODES: Record<string, string> = { pol: 'pl', eng: 'en', ita: 'it', jpn: 'ja', kor: 'ko' }

/** Język głosu jako „en-gb”: Chrome na Androidzie podaje „en_GB”, a Firefox „eng-GB-f000”. */
function languageTag(raw: string): string {
  const [language, region] = raw.toLowerCase().split(/[-_]/)
  return [LONG_CODES[language] ?? language, region].filter(Boolean).join('-')
}

/**
 * Wybiera głos dla `lang` z listy `voices`. Głosy sieciowe
 * (`localService: false`) bywają zawodne na niektórych przeglądarkach/
 * urządzeniach — po nieudanym użyciu silnik potrafi po cichu wrócić do
 * domyślnego głosu systemu (np. polskiego), mimo ustawionego `.voice`/
 * `.lang`. Dlatego lokalny wygrywa z sieciowym, a oba z robotycznym.
 */
export function pickVoiceForLang(
  voices: SpeechSynthesisVoice[],
  lang: string
): SpeechSynthesisVoice | undefined {
  const tag = (v: SpeechSynthesisVoice) => languageTag(v.lang)
  const base = lang.split('-')[0].toLowerCase()
  const exact = voices.filter((v) => tag(v) === lang.toLowerCase())
  const candidates = exact.length > 0 ? exact : voices.filter((v) => tag(v).split('-')[0] === base)
  // Sortowanie jest stabilne, więc przy równej ocenie decyduje kolejność systemowa.
  return [...candidates].sort((a, b) => voiceRank(a) - voiceRank(b))[0]
}

export interface SpeechPart {
  /** Klucz nagrania, np. "letter-b", "syllable-ma", "en-word-cat". */
  key: string
  /** Tekst dla syntezatora, gdy nagrania nie ma. Pusty: bez nagrania ta kwestia jest pomijana. */
  text: string
  /** Język głosu, domyślnie polski. */
  lang?: string
  /** Kod Morse'a (np. ".-") do zagrania tonem zamiast/przed `text`. */
  morse?: string
}

/** Po tylu ms uznajemy kwestię za skończoną, nawet gdy przeglądarka nie zgłosiła końca. */
const watchdogMs = (text: string) => 2500 + text.length * 200

/**
 * Mówi kwestie jedna po drugiej. Dla każdej: jeśli istnieje nagranie w
 * AUDIO_MANIFEST, gra je; inaczej wypowiada `text` przez Web Speech API.
 * `text` MUSI być tym, co naprawdę ma zabrzmieć — dla głoski to otwarta
 * sylaba ("ba"), nie sama spółgłoska: syntezator wypowiedziałby nazwę litery
 * ("be"), nie głoskę. Litery jako takie mówimy tylko w kontekście
 * "b jak balon" (ucz nazwy litery, nie głoski).
 *
 * `onEnd` przychodzi raz, po ostatniej kwestii (także gdy mowa zawiedzie), ale
 * nie wtedy, gdy przerwie ją kolejne `say` albo zamknięcie ekranu.
 *
 * Safari na iOS wymaga, by PIERWSZA wypowiedź padła wprost w tapnięciu; robi to
 * powitanie po „Zacznij!” w App. Potem można mówić także bez gestu.
 */
export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  // Chrome i Safari potrafią „zgubić” wypowiedź, do której nic nie trzyma
  // referencji (GC w trakcie mówienia ucina dźwięk albo gubi ustawiony głos).
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Numer bieżącego `say`: spóźnione zdarzenia przerwanych kwestii mają inny i są ignorowane.
  const runRef = useRef(0)
  const stopToneRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const update = () => setVoices(window.speechSynthesis.getVoices())
    update()
    window.speechSynthesis.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])

  const stop = useCallback(() => {
    runRef.current++
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = null
    audioRef.current?.pause()
    audioRef.current = null
    stopToneRef.current?.()
    stopToneRef.current = null
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && utteranceRef.current) {
      window.speechSynthesis.cancel()
    }
    utteranceRef.current = null
  }, [])

  // Wyjście z ekranu nie może zostawić mówiącego syntezatora ani grającego nagrania.
  useEffect(() => stop, [stop])

  const say = useCallback(
    (parts: SpeechPart | SpeechPart[], onEnd?: () => void) => {
      const queue = Array.isArray(parts) ? parts : [parts]
      const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
      // Mówić może też ktoś inny niż ten hook (powitanie z App), stąd pytanie o cały syntezator.
      const interrupted = Boolean(synth && (synth.speaking || synth.pending))
      runRef.current++
      const run = runRef.current
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = null
      audioRef.current?.pause()
      audioRef.current = null
      stopToneRef.current?.()
      stopToneRef.current = null
      if (interrupted) synth?.cancel()

      const playFrom = (index: number) => {
        if (runRef.current !== run) return
        const part = queue[index]
        if (!part) {
          onEnd?.()
          return
        }
        let finished = false
        const finish = () => {
          if (finished || runRef.current !== run) return
          finished = true
          if (timerRef.current) clearTimeout(timerRef.current)
          timerRef.current = null
          utteranceRef.current = null
          stopToneRef.current = null
          playFrom(index + 1)
        }

        if (part.morse) {
          stopToneRef.current = playMorse(part.morse, finish)
          return
        }

        const recorded = AUDIO_MANIFEST[part.key]
        if (recorded) {
          const audio = new Audio(recorded)
          audioRef.current = audio
          audio.onended = finish
          audio.onerror = finish
          audio.play().catch(finish)
          return
        }
        // Osobny takt, żeby `onEnd` nie przychodził w środku wywołania `say`.
        if (!synth || !part.text) {
          timerRef.current = setTimeout(finish, 0)
          return
        }

        const lang = part.lang ?? 'pl-PL'
        const text = forSpeech(part.text, lang)
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = lang
        utterance.rate = 0.8
        // Przy pierwszym kliknięciu `voiceschanged` mogło jeszcze nie przyjść.
        const voice = pickVoiceForLang(voices.length > 0 ? voices : synth.getVoices(), lang)
        if (voice) utterance.voice = voice
        utterance.onend = finish
        utterance.onerror = finish
        utteranceRef.current = utterance
        timerRef.current = setTimeout(finish, watchdogMs(text))
        synth.speak(utterance)
      }

      // speak() w tym samym takcie co cancel() na części przeglądarek resetuje wybrany
      // głos (po polsku zamiast po angielsku), więc wtedy startujemy w kolejnym takcie.
      // Nie ruszamy tego przy pierwszej wypowiedzi: iOS wymaga, by ta padła wprost w geście.
      if (interrupted) timerRef.current = setTimeout(() => playFrom(0), 0)
      else playFrom(0)
    },
    [voices]
  )

  /** Czy system na pewno nie ma głosu w tym języku (pusta lista = jeszcze nie wiadomo). */
  const lacksVoice = useCallback(
    (lang: string) => voices.length > 0 && !pickVoiceForLang(voices, lang),
    [voices]
  )

  return { say, stop, lacksVoice }
}
