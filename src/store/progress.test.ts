import { describe, expect, it } from 'vitest'
import { normalize } from './progress'

describe('normalize', () => {
  it('turns haptics on for saves made before the setting existed', () => {
    const old = { settings: { theme: 'dark', sound: false, unlockAll: false, coords: true } }
    const p = normalize(old)
    expect(p.settings.haptics).toBe(true)
    expect(p.settings.sound).toBe(false)
  })
})
