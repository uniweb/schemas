/**
 * What a standard type calls itself and its fields, for whoever fills one in: a label and a line of
 * help, in English in the type's file and in other languages in `src/locales/standard/`. An editor
 * shows them as the form's words, so one left out reads as the field's key, in English, inside a form
 * in another language.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { validateItem } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'
import { LABEL_LOCALES } from '../src/labels.js'
import { STANDARD_LOCALE_EN, renderStandardLocaleJson, wordsOf } from '../scripts/gen-vocabulary.mjs'

const named = Object.entries(schemas).filter(([, schema]) => schema.label)

/** The words a type has to have: all but a section's description, which is given where it helps. */
const REQUIRED = /^model\.|\.label$|\.field\.[^.]+\.description$/

describe.each(named)('@std/%s, named', (name, schema) => {
  const words = wordsOf(schema)
  const written = Object.keys(words).filter((path) => words[path] !== undefined)

  it('labels itself, its sections, its fields and their choices, with help under each field', () => {
    for (const path of Object.keys(words)) if (REQUIRED.test(path)) expect(words[path], path).toMatch(/\S/)
  })

  it('says all of it in French, and in any other language all of it or nothing', () => {
    expect(Object.keys(schema.i18n)).toContain('fr')
    for (const [language, labels] of Object.entries(schema.i18n)) {
      expect(LABEL_LOCALES).toContain(language)
      expect(Object.keys(labels).sort(), language).toEqual([...written].sort())
      for (const [path, text] of Object.entries(labels)) expect(text, `${language} ${path}`).toMatch(/\S/)
    }
  })
})

describe('src/locales/standard', () => {
  const dir = new URL('../src/locales/standard/', import.meta.url)
  const files = readdirSync(dir).filter((file) => file.endsWith('.json'))

  it('en.json is what the types say, as the script writes it', () => {
    expect(readFileSync(STANDARD_LOCALE_EN, 'utf8')).toBe(renderStandardLocaleJson())
  })

  it.each(files)('%s names nothing that is not a type', (file) => {
    // A key left behind by a renamed type reaches nobody, and nothing else would say so.
    const types = Object.keys(schemas)
    const keys = Object.keys(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))
    expect(keys.filter((key) => !types.includes(key.split('.')[0]))).toEqual([])
  })

  it.each(files.filter((file) => file !== 'en.json'))('%s reaches the types', (file) => {
    // Each file is imported by name (`src/standard-translations.js`), so a new one has to be added there.
    const language = file.replace('.json', '')
    const [key, text] = Object.entries(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))[0]
    const [type, ...path] = key.split('.')
    expect(schemas[type].i18n[language]?.[path.join('.')]).toBe(text)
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

  it('calls its revision and its keywords what an editor’s own words can’t be mistaken for', () => {
    // Beside them an editor says when the article was last updated, and offers a site's own tags.
    expect(brief.updated.label).toBe('Revision date')
    expect(brief.tags.label).toBe('Keywords')
  })
})
