import { describe, expect, it } from 'vitest'
import { FACT_TOPICS, FACTS, factsFor } from './facts'

describe('FACTS', () => {
  it('ma unikalne id, także między tematami', () => {
    const ids = FACTS.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('każdy temat w FACT_TOPICS ma przynajmniej kilka ciekawostek', () => {
    for (const topic of FACT_TOPICS) expect(factsFor(topic).length).toBeGreaterThanOrEqual(6)
  })

  it('każda ciekawostka należy do jednego z FACT_TOPICS', () => {
    for (const fact of FACTS) expect(FACT_TOPICS).toContain(fact.topic)
  })

  it('źródło jest adresem https, nie placeholderem', () => {
    for (const fact of FACTS) expect(fact.source, fact.id).toMatch(/^https:\/\/.+\..+/)
  })

  it('tekst jest zwięzły (do czytania na głos dziecku), bez skrótów jednostek', () => {
    for (const fact of FACTS) {
      expect(fact.text.length, fact.id).toBeLessThanOrEqual(200)
      expect(fact.text, fact.id).not.toMatch(/\d/) // liczby wypisane słownie, nie cyframi
    }
  })

  it('emoji nie jest puste', () => {
    for (const fact of FACTS) expect(fact.emoji.length, fact.id).toBeGreaterThan(0)
  })
})
