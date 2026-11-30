import { describe, it, expect } from 'vitest'
import { LOOKS, getLook, isLook } from '../src/looks.js'

describe('the standard look variables', () => {
  it('names the seven a foundation may declare', () => {
    expect(LOOKS.map((look) => look.name)).toEqual(['shape', 'depth', 'space', 'type-headings', 'type-lines', 'type-weight', 'type-letters'])
  })

  it('defaults each to where a foundation keeps its own design, one of its steps: 1 for a size, 0 for a weight or a letter-spacing', () => {
    const SIZES = ['shape', 'depth', 'space', 'type-headings', 'type-lines']
    for (const look of LOOKS) {
      expect(look.default, look.name).toBe(SIZES.includes(look.name) ? '1' : '0')
      expect(look.options.map((o) => o.value), look.name).toContain(look.default)
    }
  })

  it('gives each step a number, in ascending order: from 0 up for a size it multiplies, either side of 0 for what it adds to', () => {
    for (const look of LOOKS) {
      const numbers = look.options.map((o) => Number(o.value))
      for (const n of numbers) expect(Number.isFinite(n) && (look.default === '0' || n >= 0), `${look.name}: ${n}`).toBe(true)
      expect(numbers, look.name).toEqual([...numbers].sort((a, b) => a - b))
      expect(new Set(numbers).size, look.name).toBe(numbers.length)
    }
  })

  it("moves a heading's weight by whole steps of a typeface's weights, and its letter-spacing by a fraction of an em", () => {
    expect(getLook('type-weight').options.map((o) => o.value)).toEqual(['-100', '0', '100', '200'])
    expect(getLook('type-weight').options.map((o) => o.label)).toEqual(['Lighter', 'Standard', 'Bolder', 'Heaviest'])
    expect(getLook('type-letters').options.map((o) => o.value)).toEqual(['-0.025', '0', '0.025'])
    expect(getLook('type-letters').options.map((o) => o.label)).toEqual(['Tight', 'Normal', 'Open'])
  })

  it('keys each step by an id of its own, never by its label, since the locales use it', () => {
    for (const look of LOOKS) {
      const ids = look.options.map((o) => o.id)
      expect(new Set(ids).size, look.name).toBe(ids.length)
      for (const id of ids) expect(id, look.name).toMatch(/^[a-z]+$/)
    }
  })

  it('labels every variable and step, and describes every variable', () => {
    for (const look of LOOKS) {
      expect(look.label, look.name).toMatch(/\S/)
      expect(look.description, look.name).toMatch(/\S/)
      for (const step of look.options) expect(step.label, `${look.name}: ${step.id}`).toMatch(/\S/)
    }
  })

  it('finds a variable by its name, and nothing by another', () => {
    expect(getLook('shape').options.map((o) => o.label)).toEqual(['Square', 'Sharp', 'Soft', 'Round'])
    expect(isLook('type-lines')).toBe(true)
    expect(isLook('corners')).toBe(false)
    expect(getLook('density')).toBeUndefined()
  })
})
