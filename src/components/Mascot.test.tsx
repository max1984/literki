import { describe, it, expect, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { Mascot } from './Mascot'

const shown = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-accessory]')].map((g) => g.getAttribute('data-accessory'))

describe('Mascot', () => {
  afterEach(() => cleanup())

  it('draws no accessories by default', () => {
    const { container } = render(<Mascot />)
    expect(shown(container)).toEqual([])
  })

  it('draws exactly the accessories it is given', () => {
    const { container } = render(<Mascot accessories={['glasses', 'crown']} />)
    expect(shown(container).sort()).toEqual(['crown', 'glasses'])
  })

  it('uses the requested size', () => {
    const { container } = render(<Mascot size={74} />)
    expect(container.querySelector('svg')?.getAttribute('width')).toBe('74')
  })
})
