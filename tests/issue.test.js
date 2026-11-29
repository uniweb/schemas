/**
 * `@std/issue`: one issue of a periodical, as its cover gives it, flat, with the articles in it placed
 * by the site's records folder rather than named in a field.
 */
import { describe, it, expect } from 'vitest'
import { validateBound } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'

const issue = validateAndNormalizeSchema(schemas.issue, '@std/issue')

describe('@std/issue', () => {
  it('is a standard schema, flat, its number and volume the same in every language', () => {
    expect(issue.sections).toBeUndefined()
    const fields = issue.fields
    expect(fields.title).toMatchObject({ required: true })
    expect(fields.number.translatable).toBe(false)
    expect(fields.volume.translatable).toBe(false)
    expect(fields.date).toMatchObject({ type: 'date' })
    expect(Object.keys(fields)).not.toContain('articles')
  })

  it("takes a magazine's issue, a journal's, and one with only its title", () => {
    const magazine = {
      number: '12',
      title: 'The Light Issue',
      date: '2026-10-01',
      period: 'Autumn 2026',
      summary: 'Northern light, a lighthouse keeper and a kitchen at dawn.',
      cover: '/images/issues/no-12.webp',
    }
    expect(validateBound(issue, magazine)).toEqual([])
    expect(validateBound(issue, { volume: '4', number: '2', title: 'Language and health', date: '2026-06-01', url: 'https://example.com/v4n2.pdf' })).toEqual([])
    expect(validateBound(issue, { title: 'A special issue' })).toEqual([])
  })

  it('refuses an issue with no title, and a date or a link written another way', () => {
    expect(validateBound(issue, { number: '3' })).toEqual([expect.objectContaining({ field: 'title', rule: 'required' })])
    expect(validateBound(issue, { title: 'The Work Issue', date: 'Spring 2026' })).toEqual([expect.objectContaining({ field: 'date' })])
    expect(validateBound(issue, { title: 'The Work Issue', url: 'the shop' })).toEqual([expect.objectContaining({ field: 'url' })])
  })
})
