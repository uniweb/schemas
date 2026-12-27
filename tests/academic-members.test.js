/**
 * `members`, in an academic type, is an entry's own people, and an app finds the list by that name.
 *
 * Whoever makes a project or a group in an institution's app becomes its first member. The app reads
 * where from the type alone: a list called `members`, whose items link to a person's profile and
 * require nothing else. With the list renamed, or a role made required, nobody would be added and
 * nothing would say why. A list of other people, such as an event's speakers, takes another name, or
 * whoever posts the event would be put among them.
 */
import { describe, it, expect } from 'vitest'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/academic/index.js'

const lists = Object.entries(schemas)
  .map(([name, schema]) => [name, validateAndNormalizeSchema(schema, `@academic/${name}`).sections?.members])
  .filter(([, members]) => members)

describe('`members` in an academic type', () => {
  it('is on a project and a group', () => {
    expect(lists.map(([name]) => name)).toEqual(expect.arrayContaining(['project', 'group']))
  })

  it.each(lists)('is a list of profiles, with nothing else to fill in: %s', (_name, { kind, fields }) => {
    expect(kind).toBe('multi')
    const required = Object.values(fields).filter((field) => field.required)
    expect(required).toEqual([expect.objectContaining({ type: 'ref', ref: '@academic/profile' })])
  })
})
