/**
 * What a standard type calls itself and its fields, for whoever fills one in: a label and a line of
 * help, in each language the framework's words come in. An editor shows them as the form's words, so
 * one left out reads as the field's key, in English, inside a form in another language.
 */
import { describe, expect, it } from 'vitest'
import { validateItem } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'
import { LABEL_LOCALES } from '../src/labels.js'

/** Every label and help text a schema writes in place, by the path its `i18n` names it by. */
function wordsOf(schema) {
  const words = {}
  const take = (path, node, keys) => {
    for (const key of keys) if (node?.[key]) words[`${path}.${key}`] = node[key]
  }
  const fields = (path, map) => {
    for (const [name, field] of Object.entries(map || {})) take(`section.${path}.field.${name}`, field, ['label', 'description'])
  }
  const sections = (map, prefix = '') => {
    for (const [name, section] of Object.entries(map || {})) {
      take(`section.${prefix}${name}`, section, ['label', 'description'])
      fields(`${prefix}${name}`, section.fields)
      sections(section.sections, `${prefix}${name}/`)
    }
  }
  take('model', schema, ['label', 'plural', 'description'])
  fields('brief', schema.fields)
  sections(schema.sections)
  return words
}

const named = Object.entries(schemas).filter(([, schema]) => schema.i18n)

describe.each(named)('@std/%s, named in each language', (name, schema) => {
  const words = wordsOf(schema)

  it('labels itself and every field, with help under each field', () => {
    expect(words['model.label']).toMatch(/\S/)
    const keys = (map, path) => Object.keys(map || {}).map((field) => `section.${path}.field.${field}`)
    const all = [...keys(schema.fields, 'brief'), ...Object.entries(schema.sections || {}).flatMap(([section, s]) => keys(s.fields, section))]
    expect(all.length).toBeGreaterThan(0)
    for (const field of all) {
      expect(words[`${field}.label`], field).toMatch(/\S/)
      expect(words[`${field}.description`], field).toMatch(/\S/)
    }
  })

  it('has each of those words in every language the package ships, and no other', () => {
    expect(['en', ...Object.keys(schema.i18n)].sort()).toEqual([...LABEL_LOCALES].sort())
    for (const [language, labels] of Object.entries(schema.i18n)) {
      expect(Object.keys(labels).sort(), language).toEqual(Object.keys(words).sort())
      for (const [path, text] of Object.entries(labels)) expect(text, `${language} ${path}`).toMatch(/\S/)
    }
  })
})

describe('@std/article', () => {
  const article = validateAndNormalizeSchema(schemas.article, '@std/article')
  const brief = article.sections.brief.fields

  it('starts from a title alone, and limits the length of nothing', () => {
    // An editor that saves as the person writes meets either as a refused save.
    expect(validateItem(article, { title: 'Opening day' })).toEqual([])
    expect(Object.keys(brief).filter((field) => brief[field].required)).toEqual(['title'])
    for (const section of Object.values(article.sections)) {
      for (const [name, field] of Object.entries(section.fields)) expect(field, name).not.toHaveProperty('max_length')
    }
  })

  it('names no sort date for now', () => {
    // On a type that names one, a backend's filter by a whole day leaves out the articles of that day.
    expect(article).not.toHaveProperty('sortDate')
  })

  it('is named in each language, its revision and its keywords apart from an editor’s own words', () => {
    expect(named.map(([name]) => name)).toContain('article')
    // Beside them an editor says when the article was last updated, and offers a site's own tags.
    expect(brief.updated.label).toBe('Revision date')
    expect(brief.tags.label).toBe('Keywords')
  })
})
