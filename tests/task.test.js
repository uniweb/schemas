/**
 * `@std/task`: something to be done, its card in `brief`, its notes and its steps apart, and a part
 * done on its own a task of its own that names its `parent`.
 */
import { describe, it, expect } from 'vitest'
import { validateItem, validateStoredRecord } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'

const task = validateAndNormalizeSchema(schemas.task, '@std/task')

const NOTES = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'The bakery opens at seven.' }] }] }

describe('@std/task', () => {
  it('is a standard schema, its card in `brief`, with its notes and its checklist kept out of a list', () => {
    expect(Object.keys(task.sections)).toEqual(['brief', 'notes', 'checklist'])
    expect(task.sections.brief.brief).toBe(true)
    expect(task.sections.checklist.kind).toBe('multi')
    const brief = task.sections.brief.fields
    expect(brief.parent).toMatchObject({ type: 'ref', ref: '@std/task' })
    expect(brief.status.translatable).toBe(false)
    expect(brief.priority.translatable).toBe(false)
    // Who does a task is whom it is shared with, never a field.
    expect(Object.keys(brief)).toEqual(['title', 'status', 'priority', 'due', 'tags', 'parent'])
  })

  it('takes a task with its notes and steps, a part of one done on its own, and one with only its title', () => {
    const course = {
      brief: { title: 'Plan the bread course', status: 'in-progress', priority: 'high', due: '2026-12-18', tags: ['courses'] },
      notes: { content: NOTES },
      checklist: [{ title: 'Pick the recipes', done: true }, { title: 'Book the kitchen' }],
    }
    expect(validateStoredRecord(task, course)).toEqual([])
    expect(validateStoredRecord(task, { brief: { title: 'Book the kitchen', parent: 'plan-the-bread-course' } })).toEqual([])
    expect(validateItem(task, { title: 'Water the plants' })).toEqual([])
  })

  it('refuses a task with no title, a status, a priority or a day written another way, and a step with no title', () => {
    expect(validateStoredRecord(task, { brief: { status: 'todo' } })).toEqual([expect.objectContaining({ field: 'brief.title', rule: 'required' })])
    expect(validateItem(task, { title: 'Ship it', status: 'blocked' })).toEqual([expect.objectContaining({ field: 'status', rule: 'enum' })])
    expect(validateItem(task, { title: 'Ship it', priority: 'p1' })).toEqual([expect.objectContaining({ field: 'priority', rule: 'enum' })])
    expect(validateItem(task, { title: 'Ship it', due: 'next week' })).toEqual([expect.objectContaining({ field: 'due', rule: 'format' })])
    expect(validateStoredRecord(task, { brief: { title: 'Ship it' }, checklist: [{ done: false }] })).toEqual([
      expect.objectContaining({ field: 'checklist[0].title', rule: 'required' }),
    ])
  })
})
