import { describe, it, expect, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { EmojiPicture } from './EmojiPicture'
import { emojiCount } from '../data/emoji'

describe('EmojiPicture', () => {
  afterEach(() => cleanup())

  it('counts pictures, not code points', () => {
    expect(emojiCount('🐱')).toBe(1)
    expect(emojiCount('☁️')).toBe(1)
    expect(emojiCount('🐱🐱')).toBe(2)
    expect(emojiCount('0️⃣')).toBe(1)
  })

  it('shrinks and never wraps several pictures', () => {
    const { container } = render(<EmojiPicture emoji="👞👞" />)
    const span = container.querySelector('span')!
    expect(span.style.fontSize).toBe('0.7em')
    expect(span.className).toContain('whitespace-nowrap')
  })

  it('keeps a single picture at full size', () => {
    const { container } = render(<EmojiPicture emoji="🦙" />)
    expect(container.querySelector('span')!.style.fontSize).toBe('')
  })
})
