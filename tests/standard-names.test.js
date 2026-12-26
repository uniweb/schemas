/**
 * What a standard type calls itself and its fields, for whoever fills one in: a label and a line of
 * help, in English in the type's file and in other languages in `src/locales/<set>/`. An editor
 * shows them as the form's words, so one left out reads as the field's key, in English, inside a form
 * in another language. The academic types follow the same rules (`src/academic/`).
 */
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { schemas as academic } from '../src/academic/index.js'
import { validateItem } from '../src/conform.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'
import { LABEL_LOCALES } from '../src/labels.js'
import {
  ACADEMIC_LOCALE_EN,
  STANDARD_LOCALE_EN,
  renderAcademicLocaleJson,
  renderStandardLocaleJson,
  wordsOf,
} from '../scripts/gen-vocabulary.mjs'

const SETS = [
  { set: 'standard', scope: '@std', types: schemas, en: STANDARD_LOCALE_EN, render: renderStandardLocaleJson },
  { set: 'academic', scope: '@academic', types: academic, en: ACADEMIC_LOCALE_EN, render: renderAcademicLocaleJson },
]

/** The words a type has to have: all but a section's description, which is given where it helps. */
const REQUIRED = /^model\.|\.label$|\.field\.[^.]+\.description$/

const TYPES = SETS.flatMap(({ scope, types }) => Object.entries(types).map(([name, schema]) => [`${scope}/${name}`, schema]))

describe.each(TYPES)('%s', (ref, schema) => {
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

describe.each(SETS)('src/locales/$set', ({ set, types, en, render }) => {
  const dir = new URL(`../src/locales/${set}/`, import.meta.url)
  const files = readdirSync(dir).filter((file) => file.endsWith('.json'))

  it('en.json is what the types say, as the script writes it', () => {
    expect(readFileSync(en, 'utf8')).toBe(render())
  })

  it.each(files)('%s names nothing that is not a type', (file) => {
    // A key left behind by a renamed type reaches nobody, and nothing else would say so.
    const keys = Object.keys(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))
    expect(keys.filter((key) => !Object.keys(types).includes(key.split('.')[0]))).toEqual([])
  })

  it.each(files.filter((file) => file !== 'en.json'))('%s reaches the types', (file) => {
    // Each file is imported by name (`src/<set>-translations.js`), so a new one has to be added there.
    const language = file.replace('.json', '')
    const [key, text] = Object.entries(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))[0]
    const [type, ...path] = key.split('.')
    expect(types[type].i18n[language]?.[path.join('.')]).toBe(text)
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

  it('sorts by its publication date, never by a revision', () => {
    expect(article.sortDate).toBe('date')
    expect(brief.date.type).toBe('date')
  })

  it('calls its revision and its keywords what an editor’s own words can’t be mistaken for', () => {
    // Beside them an editor says when the article was last updated, and offers a site's own tags.
    expect(brief.updated.label).toBe('Revision date')
    expect(brief.tags.label).toBe('Keywords')
  })
})
