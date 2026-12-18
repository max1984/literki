import { emojiCount } from '../data/emoji'

/**
 * Obrazek-emoji w kafelku. Kilka obrazków (liczba mnoga, np. „koty” 🐱🐱)
 * dostaje mniejszą czcionkę i nigdy nie łamie się do drugiej linii, żeby
 * zmieścić się w kafelku także na najwęższym iPhonie.
 */
export function EmojiPicture({ emoji }: { emoji: string }) {
  const count = emojiCount(emoji)
  return (
    <span
      className="inline-block whitespace-nowrap leading-none"
      style={{ fontSize: count > 1 ? `${Math.max(0.5, 1.4 / count)}em` : undefined }}
    >
      {emoji}
    </span>
  )
}
