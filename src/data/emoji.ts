/** Number of visible pictures in an emoji string („🐱🐱” → 2, „☁️” → 1). */
export function emojiCount(emoji: string): number {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter().segment(emoji)].length
  }
  return Array.from(emoji.replace(/️/g, '')).length
}
