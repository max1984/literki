import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, fireEvent, cleanup, screen } from '@testing-library/react'
import { useProgress } from './store/progress'

vi.mock('./audio/useSpeech', () => ({ useSpeech: () => ({ speak: vi.fn() }) }))

const { default: App } = await import('./App')

describe('nawigacja App', () => {
  beforeEach(() => {
    useProgress.setState({ learnedLetters: [], learnedSyllables: [], learnedWords: [], learnedEnglishWords: [] })
  })
  afterEach(() => cleanup())

  it('start → menu → każdy poziom → Wróć do menu', async () => {
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    await screen.findByText('Wybierz poziom')

    for (const [menuLabel, levelTitle] of [
      ['Litery', 'Poziom 1 · Litery'],
      ['Głoski i sylaby', 'Poziom 2 · Sylaby'],
      ['Sylaby i wyrazy', 'Poziom 3 · Wyrazy'],
      ['Angielski', 'Poziom 4 · Angielski'],
      ['Czytam sam!', 'Poziom 5 · Czytam sam!'],
      ['ABC po angielsku', 'Poziom 6 · ABC po angielsku'],
    ]) {
      fireEvent.click(screen.getByText(menuLabel))
      await screen.findByText(levelTitle)
      fireEvent.click(screen.getByText('← Wróć'))
      await screen.findByText('Wybierz poziom')
    }
  })

  it('menu pokazuje liczbę zdobytych gwiazdek z postępu', async () => {
    useProgress.setState({ learnedLetters: ['a', 'b'], learnedWords: ['sowa'] })
    render(<App />)
    fireEvent.click(screen.getByText('Zacznij! 🎉'))
    expect(await screen.findByText('Zdobyte gwiazdki: 3')).toBeTruthy()
  })
})
