import { describe, expect, it } from 'vitest'
import { forSpeech } from './pronunciation'

describe('forSpeech', () => {
  it('sylaby „lo” i „sa” nie mogą brzmieć jak skróty', () => {
    expect(forSpeech('lo', 'pl-PL')).toBe('loo')
    expect(forSpeech('sa', 'pl-PL')).toBe('ssa')
  })

  it('nie rusza tych samych liter wewnątrz wyrazów ani w innych językach', () => {
    expect(forSpeech('lody', 'pl-PL')).toBe('lody')
    expect(forSpeech('sa', 'it-IT')).toBe('sa')
  })

  it('angielskie A czyta jako nazwę litery, a resztę zdań bez zmian', () => {
    expect(forSpeech('A is for apple', 'en-GB')).toBe('"a" is for apple')
    expect(forSpeech('B is for ball', 'en-GB')).toBe('b is for ball')
  })
})
