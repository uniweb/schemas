/**
 * `@std/offer`: a deal a business offers, its own card, every field with a home in schema.org's
 * `Offer`.
 */
import { describe, it, expect } from 'vitest'
import { validateBound } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas, isStandardSchema } from '../src/index.js'

const offer = validateAndNormalizeSchema(schemas.offer, '@std/offer')

describe('@std/offer', () => {
  it('is a standard schema, the record its own card', () => {
    expect(isStandardSchema('offer')).toBe(true)
    expect(offer.sections).toBeUndefined()
    expect(offer.fields.title).toMatchObject({ required: true })
    expect(Object.keys(offer.fields)).toEqual(['title', 'summary', 'details', 'image', 'link', 'from', 'until'])
  })

  it('takes an offer with its terms and dates, and one that is only its title', () => {
    expect(validateBound(offer, {
      title: 'Kids paddle free',
      summary: 'Under-12s, with two paying adults',
      details: 'In June and September. Book a day ahead.',
      link: 'https://example.com/book',
      from: '2027-06-01',
      until: '2027-09-30',
    })).toEqual([])
    expect(validateBound(offer, { title: 'Shipping included' })).toEqual([])
  })

  it('refuses an offer with no title, and a date written another way', () => {
    expect(validateBound(offer, { summary: 'On six bottles or more' })).toEqual([expect.objectContaining({ field: 'title', rule: 'required' })])
    expect(validateBound(offer, { title: 'Ten percent off', until: 'the end of June' })).toEqual([expect.objectContaining({ field: 'until' })])
  })
})
