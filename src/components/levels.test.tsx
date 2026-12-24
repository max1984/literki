import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useProgress } from '../store/progress'
import { LETTERS_BY_DIFFICULTY } from '../data/alphabet'
import { DIGRAPH_WORDS } from '../data/digraphs'
import { ENGLISH_WORDS } from '../data/english'
import { READING_WORDS } from '../data/reading'
import { SENTENCES } from '../data/sentences'
import { LONG_WORDS, SYLLABLE_PARTS, WORDS } from '../data/words'
import { MORSE_ALPHABET, morseDisplay, morsePhrase } from '../data/morse'
import { finishSpeech, say, spoken } from '../test/speechMock'

vi.mock('../audio/useSpeech', async () => (await import('../test/speechMock')).speechMock())

const { Level1Letters } = await import('./Level1Letters')
const { Level2Syllables, buildSyllable } = await import('./Level2Syllables')
const { Level3Words } = await import('./Level3Words')
const { Level4English } = await import('./Level4English')
const { Level5Reading } = await import('./Level5Reading')
const { SentencesLevel } = await import('./SentencesLevel')
const { PolishAlphabet } = await import('./PolishAlphabet')
const { Level7Digraphs } = await import('./Level7Digraphs')
const { MathLevel } = await import('./MathLevel')
const { MorseQuiz } = await import('./MorseQuiz')
const { DEMO_REST, SKIP_DELAY } = await import('./Demo')
const { MISS_DELAY, PROMPT_DELAY } = await import('../quiz/useQuiz')

const tiles = () => screen.getAllByRole('button').filter((b) => b.classList.contains('tile')) as HTMLButtonElement[]
const tile = (text: string) => tiles().find((b) => b.textContent === text)!
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const back = () => {}

/** Wszystko trafione już raz: bez pokazów, a dobra odpowiedź od razu uczy. */
const EVERYTHING_ONCE = {
  letters: LETTERS_BY_DIFFICULTY.map((l) => l.char),
  syllables: SYLLABLE_PARTS.map((p) => p.syllable),
  words: [...WORDS, ...LONG_WORDS].map((w) => w.word),
  reading: READING_WORDS.map((w) => w.word),
  sentences: SENTENCES.map((s) => s.text),
  digraphs: DIGRAPH_WORDS.map((w) => w.word),
  'en-word': ENGLISH_WORDS.map((w) => w.word),
  'morse-quiz': MORSE_ALPHABET.map((l) => l.letter),
}

// Math.random() -> 0: pierwsze pytanie to zawsze pierwszy nieopanowany element.
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.useFakeTimers()
  say.mockClear()
  useProgress.setState({
    learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [],
    learnedReadingWords: [], learnedDigraphWords: [], learnedAlphabet: [], learnedSentences: [], learnedMath: {},
    learnedMorseLetters: [], learnedMorseQuiz: [],
    firstHits: EVERYTHING_ONCE,
  })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Litery', () => {
  const first = LETTERS_BY_DIFFICULTY[0].char

  it('sam mówi polecenie i „a jak auto”, a dobra litera daje gwiazdkę', () => {
    render(<Level1Letters onBack={back} />)
    wait(500)
    expect(spoken()[0]).toBe('Posłuchaj i znajdź literę.')
    expect(spoken()[1]).toMatch(new RegExp(`^${first} jak `))
    fireEvent.click(tile(first))
    expect(useProgress.getState().learnedLetters).toEqual([first])
    expect(screen.getByText(/Super!/)).toBeTruthy()
  })

  it('na początku także błędne odpowiedzi są z łatwych liter', () => {
    vi.mocked(Math.random).mockRestore()
    const easy = LETTERS_BY_DIFFICULTY.slice(0, 8).map((l) => l.char)
    for (let i = 0; i < 30; i++) {
      render(<Level1Letters onBack={back} />)
      expect(tiles()).toHaveLength(4)
      for (const b of tiles()) expect(easy).toContain(b.textContent)
      cleanup()
    }
  })

  it('zła litera gaśnie i nie da się jej tapnąć drugi raz; po dwóch dobra mruga', () => {
    render(<Level1Letters onBack={back} />)
    const wrong = tiles().filter((b) => b.textContent !== first)
    fireEvent.click(wrong[0])
    expect(wrong[0].dataset.state).toBe('wrong')
    fireEvent.click(wrong[1])
    wait(600)
    expect(wrong.slice(0, 2).map((b) => b.disabled)).toEqual([true, true])
    expect(tile(first).dataset.state).toBe('hint')
    fireEvent.click(tile(first))
    expect(useProgress.getState().learnedLetters).toEqual([])
  })
})

describe('Głoski i sylaby', () => {
  const { consonant, vowel, syllable } = SYLLABLE_PARTS[0]

  it('zgaszona zła samogłoska nie wraca po trafieniu spółgłoski', () => {
    render(<Level2Syllables onBack={back} />)
    const wrong = tiles().slice(3).find((b) => b.textContent !== vowel)!
    fireEvent.click(wrong)
    wait(600)
    fireEvent.click(tile(consonant))
    expect(wrong.disabled).toBe(true)
  })

  it('trzeba wybrać obie litery usłyszanej sylaby, w dowolnej kolejności', () => {
    render(<Level2Syllables onBack={back} />)
    expect(tiles()).toHaveLength(6)
    wait(500)
    expect(spoken()).toEqual(['Posłuchaj i ułóż sylabę.', syllable])
    fireEvent.click(tile(vowel))
    expect(useProgress.getState().learnedSyllables).toEqual([])
    fireEvent.click(tile(consonant))
    expect(useProgress.getState().learnedSyllables).toEqual([syllable])
    expect(spoken().at(-1)).toBe(syllable)
  })

  it('zła litera zabiera gwiazdkę, ale sylabę da się dokończyć', () => {
    render(<Level2Syllables onBack={back} />)
    fireEvent.click(tiles().slice(0, 3).find((b) => b.textContent !== consonant)!)
    fireEvent.click(tile(consonant))
    fireEvent.click(tile(vowel))
    expect(screen.getByText(/Super!/)).toBeTruthy()
    expect(useProgress.getState().learnedSyllables).toEqual([])
  })
})

describe('Sylaby i wyrazy', () => {
  // Wszystko, co jest na liście przed „sową”, już opanowane.
  beforeEach(() => useProgress.setState({ learnedWords: WORDS.map((w) => w.word).slice(0, WORDS.findIndex((w) => w.word === 'sowa')) }))

  it('pokazuje sylaby wyrazu i jedną obcą, czyta sylabę po tapnięciu, a na końcu cały wyraz', () => {
    render(<Level3Words onBack={back} />)
    expect(tiles()).toHaveLength(3)
    fireEvent.click(tile('so'))
    expect(spoken()).toEqual(['so'])
    fireEvent.click(tile('wa'))
    expect(spoken()).toEqual(['so', 'sowa'])
    expect(useProgress.getState().learnedWords).toContain('sowa')
  })

  it('sylaba w złej kolejności trzęsie się, ale zostaje do użycia', () => {
    render(<Level3Words onBack={back} />)
    fireEvent.click(tile('wa'))
    expect(tile('wa').dataset.state).toBe('wrong')
    wait(600)
    expect(tile('wa').disabled).toBe(false)
    fireEvent.click(tile('so'))
    fireEvent.click(tile('wa'))
    expect(screen.getByText(/Super!/)).toBeTruthy()
    expect(useProgress.getState().learnedWords).not.toContain('sowa')
  })
})

describe('Angielskie słówka', () => {
  const current = ENGLISH_WORDS[0]

  it('nie pokazuje słowa przed odpowiedzią, tylko je czyta po angielsku', () => {
    render(<Level4English onBack={back} />)
    expect(screen.queryByText(current.word)).toBeNull()
    fireEvent.click(screen.getByText('🔊 Posłuchaj'))
    expect(say).toHaveBeenLastCalledWith([{ key: `en-word-${current.word}`, text: current.word, lang: 'en-GB' }])
    fireEvent.click(tile(current.emoji))
    expect(useProgress.getState().learnedEnglishWords).toEqual([current.word])
  })
})

describe('Czytam sam!', () => {
  const current = READING_WORDS[0]

  it('pokazuje wyraz małymi literami i czyta tylko polecenie', () => {
    render(<Level5Reading onBack={back} />)
    const shown = screen.getByLabelText(`Wyraz do przeczytania: ${current.word}`)
    expect(shown.textContent).toBe(current.word)
    expect(shown.className).not.toContain('uppercase')
    wait(5000)
    fireEvent.click(screen.getByLabelText('Sówka: powtórz'))
    expect(spoken()).toEqual(['Przeczytaj wyraz i wybierz obrazek.', 'Przeczytaj wyraz i wybierz obrazek.'])
  })

  it('wyraz czyta dopiero po dwóch pomyłkach albo po trafieniu', () => {
    render(<Level5Reading onBack={back} />)
    wait(500)
    const wrong = tiles().filter((b) => b.textContent !== current.emoji)
    fireEvent.click(wrong[0])
    wait(1000)
    expect(spoken()).not.toContain(current.word)
    // Nazywa to, co dziecko tapnęło.
    const named = READING_WORDS.find((w) => w.emoji === wrong[0].textContent)!.word
    expect(spoken().at(-1)).toBe(named)
    fireEvent.click(wrong[1])
    wait(1000)
    expect(spoken().at(-1)).toBe(current.word)
    fireEvent.click(tile(current.emoji))
    expect(useProgress.getState().learnedReadingWords).toEqual([])
  })
})

describe('Dwuznaki', () => {
  const current = DIGRAPH_WORDS[0]

  it('pokazuje wyraz z luką, którą wypełnia dopiero dobry dwuznak', () => {
    render(<Level7Digraphs onBack={back} />)
    expect(screen.getByLabelText('luka leb')).toBeTruthy()
    fireEvent.click(tile('sz'))
    expect(screen.queryByText(/Super!/)).toBeNull()
    wait(1000)
    expect(spoken().slice(-3)).toEqual(['szleb', 'Szukamy:', 'chleb'])
    fireEvent.click(tile(current.digraph))
    expect(screen.getByLabelText('chleb')).toBeTruthy()
    expect(spoken().at(-1)).toBe('chleb')
  })
})

describe("Alfabet Morse'a — quiz", () => {
  const first = MORSE_ALPHABET[0]

  it('sam mówi polecenie i gra ton (bez nazwy litery), a dobra odpowiedź daje gwiazdkę', () => {
    render(<MorseQuiz onBack={back} />)
    wait(500)
    expect(spoken()).toEqual(['Posłuchaj kodu i znajdź literę.', ''])
    fireEvent.click(tile(first.letter.toUpperCase()))
    expect(useProgress.getState().learnedMorseQuiz).toEqual([first.letter])
    expect(screen.getByText(`${morseDisplay(first)}!`)).toBeTruthy()
  })

  it('pomyłka nie zdradza litery: mówi tylko „Szukamy:” i powtarza ton', () => {
    render(<MorseQuiz onBack={back} />)
    const wrong = tiles().find((b) => b.textContent !== first.letter.toUpperCase())!
    fireEvent.click(wrong)
    wait(MISS_DELAY)
    expect(spoken().slice(-2)).toEqual(['Szukamy:', ''])
  })
})

describe('Zdania', () => {
  it('nie czyta zdania przed odpowiedzią, a dobry obrazek je zalicza', () => {
    const current = SENTENCES[0]
    render(<SentencesLevel onBack={back} />)
    wait(3000)
    expect(spoken()).toEqual(['Przeczytaj zdanie i wybierz obrazek.'])
    expect(screen.getByText(current.text)).toBeTruthy()
    expect(tiles()).toHaveLength(4)
    fireEvent.click(tile(current.emoji))
    expect(useProgress.getState().learnedSentences).toEqual([current.text])
    expect(spoken().at(-1)).toBe(current.text)
  })
})

describe('szybkie tapanie', () => {
  it('podwójne tapnięcie w zły obrazek to jedna pomyłka: bez podpowiedzi i czytania wyrazu', () => {
    render(<Level5Reading onBack={back} />)
    wait(500)
    const wrong = tiles().find((b) => b.textContent !== READING_WORDS[0].emoji)!
    fireEvent.click(wrong)
    fireEvent.click(wrong)
    wait(1500)
    expect(tile(READING_WORDS[0].emoji).dataset.state).toBe('idle')
    expect(spoken()).not.toContain(READING_WORDS[0].word)
  })
})

describe('Alfabet', () => {
  it('gdy dziecko od razu przejdzie dalej, wybrana litera jest czytana raz', () => {
    render(<PolishAlphabet onBack={back} />)
    fireEvent.click(screen.getByLabelText('Następna litera'))
    wait(1000)
    expect(spoken()).toEqual(['ą jak w słowie wąż'])
  })

  it('przeklikanie strzałką niczego nie zalicza', () => {
    render(<PolishAlphabet onBack={back} />)
    for (let i = 0; i < 31; i++) fireEvent.click(screen.getByLabelText('Następna litera'))
    expect(useProgress.getState().learnedAlphabet).toEqual([])
  })

  it('sam czyta pierwszą literę, a przy „w” mówi jej nazwę, choć pokazuje sam znak', () => {
    render(<PolishAlphabet onBack={back} />)
    wait(500)
    expect(spoken()).toEqual(['a jak auto'])
    act(() => finishSpeech())
    fireEvent.click(screen.getByLabelText('Litera w'))
    expect(spoken().at(-1)).toBe('wu jak woda')
    act(() => finishSpeech())
    expect(useProgress.getState().learnedAlphabet).toEqual(['a', 'w'])
  })
})

describe('pokaz przed pierwszym pytaniem', () => {
  beforeEach(() => useProgress.setState({ firstHits: {} }))

  it('litery zjeżdżają się w sylabę, zanim padnie o nią pytanie', () => {
    const { vowel, syllable } = SYLLABLE_PARTS[0]
    render(<Level2Syllables onBack={back} />)
    expect(screen.getAllByRole('button').filter((b) => b.classList.contains('tile'))).toHaveLength(0)
    wait(PROMPT_DELAY)
    // Spółgłoska bez nagrania jest niema (pusty tekst), samogłoskę syntezator umie powiedzieć.
    expect(spoken()).toEqual(['', vowel])
    act(() => finishSpeech())
    wait(PROMPT_DELAY)
    expect(spoken().at(-1)).toBe(syllable)
    act(() => finishSpeech())
    wait(DEMO_REST)
    expect(tiles()).toHaveLength(6)
    wait(PROMPT_DELAY)
    expect(spoken().slice(-2)).toEqual(['Posłuchaj i ułóż sylabę.', syllable])
  })

  it('dwuznak poznaje się na trzech wyrazach, a tapnięcie pomija pokaz', () => {
    render(<Level7Digraphs onBack={back} />)
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual(['chleb', 'chmura', 'ucho'])
    // Drugie z dwóch szybkich tapnięć trafia jeszcze w pokaz, a nie w odpowiedź.
    fireEvent.click(screen.getByLabelText(/^Pokaz/))
    fireEvent.click(screen.getByLabelText(/^Pokaz/))
    wait(SKIP_DELAY)
    expect(tiles()).toHaveLength(5)
  })

  it('tapnięcie w sówkę powtarza pokaz od początku', () => {
    render(<Level7Digraphs onBack={back} />)
    wait(PROMPT_DELAY)
    fireEvent.click(screen.getByLabelText('Sówka: powtórz'))
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual(['chleb', 'chmura', 'ucho', 'chleb', 'chmura', 'ucho'])
  })

  it('dobra odpowiedź jest zapisana jako pierwsze trafienie, nie jako nauczona', () => {
    const first = LETTERS_BY_DIFFICULTY[0].char
    render(<Level1Letters onBack={back} />)
    fireEvent.click(screen.getByLabelText(/^Pokaz/))
    wait(SKIP_DELAY)
    fireEvent.click(tile(first))
    expect(useProgress.getState().learnedLetters).toEqual([])
    expect(useProgress.getState().firstHits).toEqual({ letters: [first] })
  })

  it('kod Morse\'a poznaje się na pokazie: najpierw sam ton, potem nazwa litery', () => {
    const first = MORSE_ALPHABET[0]
    render(<MorseQuiz onBack={back} />)
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual([''])
    act(() => finishSpeech())
    wait(PROMPT_DELAY)
    expect(spoken().at(-1)).toBe(morsePhrase(first))
    act(() => finishSpeech())
    wait(DEMO_REST)
    expect(tiles()).toHaveLength(4)
  })
})

describe('pomyłka mówi, co wyszło', () => {
  const { consonant, vowel, syllable } = SYLLABLE_PARTS[0]

  it('zła spółgłoska i zła samogłoska dają sylabę, która z nich wychodzi', () => {
    render(<Level2Syllables onBack={back} />)
    const wrongConsonant = tiles().slice(0, 3).find((b) => b.textContent !== consonant)!
    const wrongVowel = tiles().slice(3).find((b) => b.textContent !== vowel)!
    fireEvent.click(wrongConsonant)
    wait(MISS_DELAY)
    expect(spoken().slice(-3)).toEqual([wrongConsonant.textContent + vowel, 'Szukamy:', syllable])
    fireEvent.click(wrongVowel)
    wait(MISS_DELAY)
    expect(spoken().slice(-3)).toEqual([consonant + wrongVowel.textContent, 'Szukamy:', syllable])
  })

  it('żadna odpowiedź nie składa się w zmiękczenie (si, ni, zi)', () => {
    vi.mocked(Math.random).mockRestore()
    for (const part of SYLLABLE_PARTS) {
      const options = buildSyllable(part)
      for (const letter of options.consonant) expect(letter + part.vowel).not.toMatch(/[cnsz]i/)
      for (const letter of options.vowel) expect(part.consonant + letter).not.toMatch(/[cnsz]i/)
      expect([options.consonant.length, options.vowel.length], part.syllable).toEqual([3, 3])
    }
  })
})

describe('Matematyka', () => {
  const learnedMath = () => useProgress.getState().learnedMath
  const picture = () => screen.queryByLabelText(/^Obrazek:/)
  /** Trafione już inne działanie: bez pokazu, ale z obrazkiem. */
  const noDemo = (op: string, key: string) => useProgress.setState({ firstHits: { [op]: [key] } })

  it('pokazuje obrazek i działanie, a po pomyłce mówi, czy to za dużo, i nie zdradza wyniku', () => {
    noDemo('dodawanie', '1+2')
    render(<MathLevel op="dodawanie" onBack={back} />)
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual(['Dodajemy! Ile to jest razem?', 'jeden dodać jeden'])
    expect(picture()).toBeTruthy()
    expect(tiles()).toHaveLength(4)
    const wrong = tiles().filter((b) => b.textContent !== '2')
    fireEvent.click(wrong[0])
    wait(MISS_DELAY)
    expect(spoken().slice(-2)).toEqual([expect.stringMatching(/ to za (dużo|mało)\.$/), 'jeden dodać jeden'])
    fireEvent.click(wrong[1])
    wait(MISS_DELAY)
    expect(spoken().at(-1)).toBe('jeden dodać jeden to dwa')
    expect(tile('2').dataset.state).toBe('hint')
    fireEvent.click(tile('2'))
    expect(learnedMath()).toEqual({})
  })

  it('za drugim razem obrazek jest schowany; odsłonięcie nie zabiera gwiazdki', () => {
    noDemo('dodawanie', '1+1')
    render(<MathLevel op="dodawanie" onBack={back} />)
    expect(picture()).toBeNull()
    fireEvent.click(screen.getByText(/Pokaż obrazek/))
    expect(picture()).toBeTruthy()
    fireEvent.click(tile('2'))
    expect(learnedMath()).toEqual({ dodawanie: ['1+1'] })
  })

  it('schowany obrazek wraca sam po pomyłce', () => {
    noDemo('mnozenie', '2·2')
    render(<MathLevel op="mnozenie" onBack={back} />)
    fireEvent.click(tiles().find((b) => b.textContent !== '4')!)
    expect(picture()).toBeTruthy()
  })

  it('przy liczeniu obrazek jest zawsze, a po dwóch pomyłkach lektor liczy na głos', () => {
    useProgress.setState({ learnedMath: { liczenie: ['1', '2'] }, firstHits: { liczenie: ['3'] } })
    render(<MathLevel op="liczenie" onBack={back} />)
    expect(picture()).toBeTruthy()
    for (const b of tiles().filter((b) => b.textContent !== '3').slice(0, 2)) fireEvent.click(b)
    wait(MISS_DELAY)
    expect(spoken().slice(-2)).toEqual(['jeden, dwa, trzy', 'trzy'])
  })

  it('działanie poznaje się na pokazie: najpierw co się dzieje, potem całe działanie', () => {
    useProgress.setState({ firstHits: {} })
    render(<MathLevel op="dzielenie" onBack={back} />)
    wait(PROMPT_DELAY)
    expect(spoken()).toEqual(['Mamy cztery. Dzielimy po równo na dwa.'])
    act(() => finishSpeech())
    wait(PROMPT_DELAY)
    expect(spoken().at(-1)).toBe('cztery podzielić przez dwa to dwa')
    act(() => finishSpeech())
    wait(DEMO_REST)
    expect(tiles()).toHaveLength(4)
  })
})
