import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen, within } from '@testing-library/react'
import { useProgress } from './store/progress'
import { lacksVoice, say, spoken } from './test/speechMock'

vi.mock('./audio/useSpeech', async () => (await import('./test/speechMock')).speechMock())

const { default: App } = await import('./App')

describe('nawigacja App', () => {
  beforeEach(() => {
    // jsdom nie ma canvasu; pole do pisania ma się wtedy po prostu nie rysować.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    useProgress.setState({
      learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [],
      learnedReadingWords: [], learnedEnglishLetters: [], learnedDigraphWords: [], learnedForeignWords: {},
      learnedAlphabet: [], learnedSentences: [], tracedLetters: [], firstHits: {},
    })
  })
  afterEach(() => cleanup())

  it('start → menu → każdy poziom → Wróć do menu', async () => {
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    await screen.findByText('Wybierz poziom')

    for (const [section, menuLabel, levelTitle] of [
      ['Polski', 'Alfabet', 'Poziom 1 · Alfabet'],
      ['Polski', 'Litery', 'Poziom 2 · Litery'],
      ['Polski', 'Pisanie', 'Poziom 3 · Pisanie'],
      ['Polski', 'Głoski i sylaby', 'Poziom 4 · Głoski i sylaby'],
      ['Polski', 'Sylaby i wyrazy', 'Poziom 5 · Sylaby i wyrazy'],
      ['Polski', 'Czytam sam!', 'Poziom 6 · Czytam sam!'],
      ['Polski', 'Dwuznaki', 'Poziom 7 · Dwuznaki'],
      ['Polski', 'Zdania', 'Poziom 8 · Zdania'],
      ['Angielski', 'ABC', 'Angielski · ABC'],
      ['Angielski', 'Słówka', 'Angielski · Słówka'],
      ['Włoski', 'Słówka', 'Włoski · Słówka'],
      ['Japoński', 'Słówka', 'Japoński · Słówka'],
      ['Koreański', 'Słówka', 'Koreański · Słówka'],
    ]) {
      fireEvent.click(within(screen.getByRole('region', { name: section })).getByText(menuLabel))
      await screen.findByText(levelTitle)
      fireEvent.click(screen.getByText('← Wróć'))
      await screen.findByText('Wybierz poziom')
    }
  }, 20000)

  it('poziom otwiera się od góry, a menu wraca w to samo miejsce', async () => {
    const { container } = render(<App />)
    const scroller = container.firstElementChild as HTMLElement
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    await screen.findByText('Wybierz poziom')

    // Koreański jest na samym dole menu: bez zerowania ekran poziomu startował przewinięty, z uciętą literą.
    scroller.scrollTop = 900
    fireEvent.click(within(screen.getByRole('region', { name: 'Koreański' })).getByText('Hangul'))
    await screen.findByText('Koreański · Hangul')
    expect(scroller.scrollTop).toBe(0)

    fireEvent.click(screen.getByText('← Wróć'))
    await screen.findByText('Wybierz poziom')
    expect(scroller.scrollTop).toBe(900)
  })

  it('dziecko, które nie czyta, gra jednym przyciskiem: „Graj” otwiera litery, a sówka mówi, co zrobić', async () => {
    say.mockClear()
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    expect(spoken()).toEqual(['Cześć!', 'Naciśnij duży zielony przycisk i graj ze mną!'])
    fireEvent.click(await screen.findByLabelText('Sówka: co robić?'))
    expect(spoken().at(-1)).toBe('Naciśnij duży zielony przycisk i graj ze mną!')
    fireEvent.click(screen.getByText('Graj!'))
    await screen.findByText('Poziom 2 · Litery')
    // Zaraz po literach coś innego.
    fireEvent.click(screen.getByText('← Wróć'))
    expect(await screen.findByLabelText('Graj: Pisanie')).toBeTruthy()
  })

  it('bez polskiego głosu ekran startowy mówi o tym rodzicowi, a z głosem milczy', () => {
    render(<App />)
    expect(screen.queryByText(/nie ma polskiego głosu/)).toBeNull()
    cleanup()
    lacksVoice.mockImplementation((lang) => lang === 'pl-PL')
    try {
      render(<App />)
      expect(screen.getByText(/nie ma polskiego głosu/)).toBeTruthy()
    } finally {
      lacksVoice.mockImplementation(() => false)
    }
  })

  it('menu pokazuje liczbę zdobytych gwiazdek z postępu', async () => {
    useProgress.setState({ learnedLetters: ['a', 'b'], learnedWords: ['sowa'] })
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    expect(await screen.findByText('Zdobyte gwiazdki: 3')).toBeTruthy()
  })

  it('postęp poziomu 6 (ABC po angielsku) liczy się w menu i w gwiazdkach', async () => {
    useProgress.setState({ learnedLetters: ['a'], learnedEnglishLetters: ['a', 'b', 'c'] })
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    expect(await screen.findByText('Zdobyte gwiazdki: 4')).toBeTruthy()
    expect(screen.getByText('3/26')).toBeTruthy()
  })

  it('menu grupuje poziomy według języka', async () => {
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    await screen.findByText('Wybierz poziom')
    const sections = screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))
    expect(sections).toEqual([
      'Polski', 'Matematyka', 'Angielski', "Alfabet Morse'a", 'Ciekawostki', 'Włoski', 'Japoński', 'Koreański',
    ])
  })
})
