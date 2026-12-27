/**
 * The academic types: a person's profile, a research project, a research group, an academic unit, a
 * publication and a report's definition. What each needs before it can be saved, and how they name each other and the entries
 * they list.
 */
import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as academic from '../src/academic/index.js'
import { validateStoredRecord } from '../src/conform.js'
import { collectNestedRefs, validateAndNormalizeSchema } from '../src/format.js'

const types = Object.fromEntries(
  Object.entries(academic.schemas).map(([name, schema]) => [name, validateAndNormalizeSchema(schema, `@academic/${name}`)])
)
const rules = (name, record) => validateStoredRecord(types[name], record).map((f) => `${f.field}:${f.rule}`)

describe('the academic types', () => {
  it('are the files of src/academic, each under its own name', () => {
    const files = readdirSync(new URL('../src/academic/', import.meta.url)).filter((file) => file !== 'index.js')
    expect(files.map((file) => file.replace('.js', '')).sort()).toEqual(academic.getSchemaNames().sort())
    for (const name of academic.getSchemaNames()) expect(academic.getSchema(name).name).toBe(name)
    expect(academic.getSchema('constructor')).toBeUndefined()
  })

  it('start from little: a family name, a title, a name, and a unit from its name and its kind', () => {
    expect(rules('profile', { brief: { family_name: 'Suharto' } })).toEqual([])
    expect(rules('project', { brief: { title: 'Rivers' } })).toEqual([])
    expect(rules('group', { brief: { name: 'River Lab' } })).toEqual([])
    expect(rules('unit', { brief: { name: 'Department of Biology', kind: 'department' } })).toEqual([])
    expect(rules('profile', { brief: { first_name: 'Ada' } })).toEqual(['brief.family_name:required'])
    expect(rules('unit', { brief: { name: 'Biology' } })).toEqual(['brief.kind:required'])
  })

  it('name other types in full, since `@/` means the foundation that reads them', () => {
    const refs = Object.fromEntries(Object.entries(types).map(([name, type]) => [name, [...collectNestedRefs(type)].sort()]))
    expect(refs).toEqual({
      profile: ['@academic/publication', '@academic/unit', '@std/article'],
      project: ['@academic/group', '@academic/profile', '@academic/publication', '@academic/unit', '@std/article'],
      group: ['@academic/profile', '@academic/publication', '@academic/unit', '@std/article'],
      unit: ['@academic/unit'],
      publication: [],
      report: ['@academic/report'],
    })
  })

  it.each(['profile', 'project', 'group'])('%s lists publications and articles, one link an item and none twice', (name) => {
    for (const [section, field, ref] of [['publications', 'publication', '@academic/publication'], ['articles', 'article', '@std/article']]) {
      const { kind, fields, constraints } = types[name].sections[section]
      expect(kind).toBe('multi')
      expect(Object.keys(fields)).toEqual([field])
      expect(fields[field]).toMatchObject({ type: 'ref', ref, required: true })
      expect(constraints).toEqual([{ kind: 'unique_field', field }])
    }
  })

  // In the brief, so a card can say where someone works and a site can ask for a unit's people.
  it.each(['profile', 'project', 'group'])('%s names its unit in its brief, and may have none', (name) => {
    expect(types[name].sections.brief.fields.unit).toMatchObject({ type: 'ref', ref: '@academic/unit' })
    expect(types[name].sections.brief.fields.unit.required).toBeFalsy()
  })

  it('a person may belong to a second unit, in their brief beside the first', () => {
    const { unit, second_unit } = types.profile.sections.brief.fields
    expect(second_unit).toMatchObject({ type: unit.type, ref: unit.ref })
    expect(second_unit.required).toBeFalsy()
  })

  it('a position elsewhere names its unit by a link, never as text, and one unit may hold two', () => {
    const { kind, fields, constraints } = types.profile.sections.appointments
    expect(kind).toBe('multi')
    expect(fields.unit).toMatchObject({ type: 'ref', ref: '@academic/unit', required: true })
    expect(constraints).toBeUndefined()
    expect(types.unit.sections.brief.fields.kind.enum.map((kind) => kind.value)).toContain('research_centre')
  })

  // ⛔ 1.10.0 left the rule out, for a site that keeps such entries itself. These types aren't for one.
  it('⛔ a person names only units they are placed in, and any unit for a position elsewhere', () => {
    const held = Object.entries(types).flatMap(([name, { sections }]) =>
      Object.entries(sections).flatMap(([section, { constraints = [] }]) =>
        constraints.filter(({ kind }) => kind === 'requires_direct_membership').map(({ field }) => `${name}.${section}.${field}`)
      )
    )
    expect(held).toEqual(['profile.brief.unit', 'profile.brief.second_unit'])
  })

  // A link carries its target's brief and nothing under it, so a reference is made from these alone.
  it("a publication's brief is its citation: plain fields, the same in every language", () => {
    const { brief, about } = types.publication.sections
    const citation = ['title', 'authors', 'date', 'type', 'published_in', 'volume', 'issue', 'pages', 'publisher', 'language', 'doi', 'url']
    expect(Object.keys(brief.fields)).toEqual(expect.arrayContaining(citation))
    expect(brief.sections).toBeUndefined()
    for (const name of ['title', 'authors', 'published_in', 'publisher']) expect(brief.fields[name].localized ?? false, name).toBe(false)
    expect(Object.keys(about.fields)).toEqual(['abstract'])
  })

  // Nobody types a full name beside its parts: the schema says which fields make it.
  it('a person is called by their first and family names, and every other type has a title or a name', () => {
    expect(types.profile.preview.title).toEqual(['first_name', 'family_name'])
    for (const name of ['project', 'group', 'unit', 'publication']) {
      const { fields } = types[name].sections.brief
      expect(Boolean(fields.title || fields.name), name).toBe(true)
    }
  })

  it('a publication starts from its title, and its DOI is the identifier alone', () => {
    expect(rules('publication', { brief: { title: 'Deep learning' } })).toEqual([])
    expect(rules('publication', { brief: { title: 'Deep learning', doi: '10.1038/nature14539' } })).toEqual([])
    expect(rules('publication', { brief: { title: 'Deep learning', doi: 'https://doi.org/10.1038/nature14539' } })).toEqual(['brief.doi:pattern'])
  })

  it('a project names a person once, and a group may name one for two periods', () => {
    expect(types.project.sections.members.constraints).toEqual([{ kind: 'unique_field', field: 'member' }])
    expect(types.group.sections.members.constraints).toEqual([{ kind: 'field_order', before: 'start_date', after: 'end_date' }])
  })

  it('speak of the person and never to them, since someone else may fill in their profile', () => {
    for (const [name, schema] of Object.entries(academic.schemas)) {
      const english = JSON.stringify({ ...schema, i18n: null })
      expect(english, name).not.toMatch(/\byours?\b|\byou\b/i)
      expect(JSON.stringify(schema.i18n.fr), name).not.toMatch(/\b(vous|votre|vos)\b/i)
    }
  })

  it('a project lists its funders, each on its own', () => {
    const { funding_sources } = types.project.sections.brief.fields
    expect(funding_sources).toMatchObject({ type: 'array', items: { type: 'string' } })
    expect(rules('project', { brief: { title: 'Rivers', funding_sources: ['A research council', 'A foundation'] } })).toEqual([])
  })

  it('a report starts from a name, and keeps the names in each of its lists unique', () => {
    expect(rules('report', { info: { name: 'Activity' } })).toEqual([])
    for (const list of ['words', 'blocks', 'questions', 'choices']) {
      expect(types.report.sections[list].constraints, list).toEqual([{ kind: 'unique_field', field: 'name' }])
    }
  })

  it('an ORCID iD and an hour have to read as one', () => {
    const contact = (orcid) => rules('profile', { brief: { family_name: 'Ada' }, contact: { orcid } })
    expect(contact('0000-0002-1825-0097')).toEqual([])
    expect(contact('0000-0002-1825-009')).toEqual(['contact.orcid:pattern'])
    const hours = (start_time) => rules('profile', { brief: { family_name: 'Ada' }, office_hours: [{ day: 'monday', start_time }] })
    expect(hours('14:30')).toEqual([])
    expect(hours('2:30pm')).toEqual(['office_hours[0].start_time:pattern'])
  })
})
