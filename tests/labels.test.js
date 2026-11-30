/**
 * What an editor shows an author for a type's settings and a foundation's variables, in the author's
 * language: the foundation's own words first, then the standard's for a value that is one of the
 * standard's, then the value.
 */
import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import {
  LABEL_LOCALES,
  familyDefinition,
  familyLabel,
  groupDescription,
  groupLabel,
  localize,
  sectionTitle,
  settingLabels,
  siteTagLabel,
  variableLabels,
} from '../src/labels.js'
import { FAMILIES, GROUPS } from '../src/families.js'
import { SITE_TAGS } from '../src/site-tags.js'
import { normalizeParams } from '../src/foundation.js'
import { LOOKS } from '../src/looks.js'
import en from '../src/locales/en.json' with { type: 'json' }
import fr from '../src/locales/fr.json' with { type: 'json' }
import es from '../src/locales/es.json' with { type: 'json' }
import de from '../src/locales/de.json' with { type: 'json' }
import zh from '../src/locales/zh.json' with { type: 'json' }

const hero = (params) => ({ name: 'Hero', params })
const labelsOf = (result) => result.options.map((o) => o.label)

describe('localize', () => {
  it('gives a string as written, and a map in the author\'s language', () => {
    expect(localize('Arrangement', 'fr')).toBe('Arrangement')
    const words = { en: 'Glow', fr: 'Lueur' }
    expect(localize(words, 'fr')).toBe('Lueur')
    expect(localize(words, 'fr-CA')).toBe('Lueur')
    expect(localize(words, 'de')).toBe('Glow')
    expect(localize({ fr: 'Lueur' }, 'de')).toBe('Lueur')
    expect(localize('', 'en')).toBeNull()
    expect(localize(undefined, 'en')).toBeNull()
  })
})

describe('settingLabels', () => {
  it("labels a standard value the type left unlabeled with the standard's words, in the author's language", () => {
    const result = settingLabels(hero({ layout: { options: ['over', 'beside', 'split'] } }), { locale: 'fr' }).layout
    expect(result.label).toBe(fr['setting.layout.label'])
    expect(labelsOf(result)).toEqual([fr['family.hero.layout.over.label'], fr['family.hero.layout.beside.label'], 'split'])
  })

  it('reads the registered schema the same: a label equal to its value is no label', () => {
    const params = normalizeParams({ layout: { options: ['over', 'beside'] }, columns: { options: [2, 3] } })
    expect(labelsOf(settingLabels(hero(params), { locale: 'fr' }).layout)).toEqual([
      fr['family.hero.layout.over.label'],
      fr['family.hero.layout.beside.label'],
    ])
  })

  it('compares values as strings, so numbers find the standard', () => {
    const result = settingLabels({ name: 'Points', family: 'features', params: { columns: { options: [2, 3] } } }, { locale: 'fr' }).columns
    expect(result.label).toBe(fr['setting.columns.label'])
    expect(labelsOf(result)).toEqual([fr['setting.columns.2.label'], fr['setting.columns.3.label']])
    expect(result.options.map((o) => o.value)).toEqual([2, 3])
  })

  it("gives the foundation's own words first: a string as written, a map in the author's language", () => {
    const result = settingLabels(
      hero({
        layout: {
          label: { en: 'Picture', fr: 'Image' },
          options: [{ value: 'over', label: 'Big picture' }, { value: 'beside', label: { en: 'Side', fr: 'Côté' } }, { value: 'text' }],
        },
      }),
      { locale: 'fr' },
    ).layout
    expect(result.label).toBe('Image')
    expect(labelsOf(result)).toEqual(['Big picture', 'Côté', fr['family.hero.layout.text.label']])
  })

  it("reads words the type copied from the standard's English as the standard's, in the author's language", () => {
    const result = settingLabels(
      hero({
        layout: {
          label: en['setting.layout.label'].toUpperCase(),
          options: [
            { value: 'over', label: `  ${en['family.hero.layout.over.label']} ` },
            { value: 'beside', label: { en: en['family.hero.layout.beside.label'] } },
            { value: 'media-right', label: en['family.hero.layout.beside.label'] },
          ],
        },
      }),
      { locale: 'fr' },
    ).layout
    expect(result.label).toBe(fr['setting.layout.label'])
    // A value of its own keeps its words, whatever they are: words alone follow nothing.
    expect(labelsOf(result)).toEqual([
      fr['family.hero.layout.over.label'],
      fr['family.hero.layout.beside.label'],
      en['family.hero.layout.beside.label'],
    ])
    const own = settingLabels(hero({ layout: { label: en['setting.layout.label'], options: ['media-right'] } }), { locale: 'fr' })
    expect(own.layout.label).toBe(en['setting.layout.label'])
  })

  it('follows nothing by a name alone: values of its own keep their words', () => {
    const result = settingLabels(hero({ layout: { options: ['media-right', 'media-left'] } }), { locale: 'fr' }).layout
    expect(result.label).toBe('Layout')
    expect(labelsOf(result)).toEqual(['media-right', 'media-left'])
    // A type of no family has no standard settings.
    expect(labelsOf(settingLabels({ name: 'Banner', params: { side: { options: ['right'] } } }, { locale: 'fr' }).side)).toEqual(['right'])
  })

  it('reads English for a language with no file, and names a setting nothing labels', () => {
    const result = settingLabels(hero({ layout: { options: ['over'] }, textScale: { type: 'number' } }), { locale: 'pt' })
    expect(labelsOf(result.layout)).toEqual([en['family.hero.layout.over.label']])
    expect(result.textScale).toEqual({ label: 'Text scale', options: null })
    expect(settingLabels(null)).toEqual({})
    expect(settingLabels({ name: 'Hero' })).toEqual({})
  })
})

describe('variableLabels', () => {
  it("gives a look declared as the standard's number the standard's words and steps", () => {
    const { shape } = variableLabels({ shape: { default: '1' } }, { locale: 'fr' })
    expect(shape.label).toBe(fr['look.shape.label'])
    expect(shape.description).toBe(fr['look.shape.description'])
    expect(shape.options.map((o) => o.value)).toEqual(['0', '0.5', '1', '2'])
    expect(labelsOf(shape)).toEqual(['square', 'sharp', 'soft', 'round'].map((id) => fr[`look.shape.${id}.label`]))
  })

  it('matches a declared step by number, and keeps a step of its own as written', () => {
    const { shape } = variableLabels({ shape: { default: 1, options: [0, '0.50', { value: '3', label: 'Pill' }] } }, { locale: 'fr' })
    expect(labelsOf(shape)).toEqual([fr['look.shape.square.label'], fr['look.shape.sharp.label'], 'Pill'])
  })

  it("reads words a foundation copied from the standard's English as the standard's, in the author's language", () => {
    const { shape } = variableLabels(
      {
        shape: {
          default: '1',
          label: en['look.shape.label'],
          description: en['look.shape.description'],
          options: [{ value: '0', label: en['look.shape.square.label'].toLowerCase() }, { value: '2', label: 'Pill' }],
        },
      },
      { locale: 'fr' },
    )
    expect(shape).toEqual({
      label: fr['look.shape.label'],
      description: fr['look.shape.description'],
      options: [
        { value: '0', label: fr['look.shape.square.label'] },
        { value: '2', label: 'Pill' },
      ],
    })
    // Its own French wins, and a variable of that name declared otherwise keeps its words as written.
    expect(variableLabels({ shape: { label: { en: en['look.shape.label'], fr: 'Arrondis' } } }, { locale: 'fr' }).shape.label).toBe('Arrondis')
    expect(variableLabels({ space: { default: '4rem', label: en['look.space.label'] } }, { locale: 'fr' }).space.label).toBe(en['look.space.label'])
  })

  it('gives a look a foundation adds to, declared with 0 as its default, the standard\'s words and steps', () => {
    const result = variableLabels({ 'type-weight': { type: 'select', default: '0' }, 'type-letters': { options: ['-0.0250', 0, '0.025'] } }, { locale: 'fr' })
    expect(result['type-weight'].label).toBe(fr['look.type-weight.label'])
    expect(result['type-weight'].options.map((o) => o.value)).toEqual(['-100', '0', '100', '200'])
    expect(labelsOf(result['type-weight'])).toEqual(['lighter', 'standard', 'bolder', 'heaviest'].map((id) => fr[`look.type-weight.${id}.label`]))
    expect(labelsOf(result['type-letters'])).toEqual(['tight', 'normal', 'open'].map((id) => fr[`look.type-letters.${id}.label`]))
    // Its default is where the foundation keeps its design: 1 there is a weight of its own, as 0 is for a size.
    expect(variableLabels({ 'type-weight': { default: '1' } }, { locale: 'fr' })['type-weight'].label).toBe('Type weight')
    expect(variableLabels({ shape: { default: '0' } }, { locale: 'fr' }).shape.label).toBe('Shape')
  })

  it("keeps a weight or a letter-spacing of its own, under a standard name, as the foundation's own", () => {
    const result = variableLabels({ 'type-weight': { default: '700', options: ['500', '700', '900'] }, 'type-letters': { default: '-0.01em' } }, { locale: 'fr' })
    expect(result['type-weight']).toEqual({
      label: 'Type weight',
      description: null,
      options: [
        { value: '500', label: '500' },
        { value: '700', label: '700' },
        { value: '900', label: '900' },
      ],
    })
    expect(result['type-letters']).toEqual({ label: 'Type letters', description: null, options: null })
  })

  it("keeps a variable of a standard name declared otherwise as the foundation's own", () => {
    const result = variableLabels({ space: { default: '4rem' }, depth: { default: '0.5' } }, { locale: 'fr' })
    expect(result.space).toEqual({ label: 'Space', description: null, options: null })
    expect(result.depth).toEqual({ label: 'Depth', description: null, options: null })
  })

  it("gives a foundation's own variable its own words", () => {
    const { glow } = variableLabels(
      { glow: { label: { en: 'Glow', fr: 'Lueur' }, description: 'How strong the glow is', options: [{ value: '0', label: { en: 'None', fr: 'Aucune' } }, '1'] } },
      { locale: 'fr' },
    )
    expect(glow).toEqual({ label: 'Lueur', description: 'How strong the glow is', options: [{ value: '0', label: 'Aucune' }, { value: '1', label: '1' }] })
    expect(variableLabels([])).toEqual({})
  })
})

describe("a section picker's words", () => {
  it("names each family and says what it is, in the author's language", () => {
    expect(familyLabel('hero', { locale: 'fr' })).toBe(fr['family.hero.label'])
    expect(familyLabel('hero')).toBe(en['family.hero.label'])
    expect(familyDefinition('spotlight', { locale: 'fr' })).toBe(fr['family.spotlight.definition'])
    expect(familyLabel('hero', { locale: 'pt' })).toBe(en['family.hero.label'])
    expect(familyLabel('not-a-family')).toBeNull()
    expect(familyDefinition('not-a-family')).toBeNull()
  })

  it("names each group and its role, in the author's language", () => {
    expect(groupLabel('opening', { locale: 'fr' })).toBe(fr['group.opening.label'])
    expect(groupDescription('opening', { locale: 'fr' })).toBe(fr['group.opening.description'])
    expect(groupLabel('not-a-group')).toBeNull()
  })

  it('has words for every family and group in every language it ships', () => {
    for (const locale of LABEL_LOCALES) {
      for (const family of FAMILIES) {
        expect(familyLabel(family.id, { locale }), `${locale} ${family.id}`).toBeTruthy()
        expect(familyDefinition(family.id, { locale }), `${locale} ${family.id}`).toBeTruthy()
      }
      for (const group of GROUPS) {
        expect(groupLabel(group.id, { locale }), `${locale} ${group.id}`).toBeTruthy()
        expect(groupDescription(group.id, { locale }), `${locale} ${group.id}`).toBeTruthy()
      }
    }
  })
})

describe("the looks' words", () => {
  it('has a label and a description for every look, and a label for every step, in every language it ships', () => {
    for (const [locale, words] of Object.entries({ en, fr, es, de, zh })) {
      expect(LABEL_LOCALES, locale).toContain(locale)
      for (const look of LOOKS) {
        for (const key of [`look.${look.name}.label`, `look.${look.name}.description`, ...look.options.map((o) => `look.${look.name}.${o.id}.label`)]) {
          expect(words[key], `${locale} ${key}`).toMatch(/\S/)
        }
      }
    }
  })
})

describe('siteTagLabel', () => {
  it("labels a site's tag in the author's language, and has no label for a tag the list doesn't have", () => {
    expect(siteTagLabel('store', { locale: 'fr' })).toBe(fr['site-tag.store.label'])
    expect(siteTagLabel(' store ', { locale: 'en' })).toBe(en['site-tag.store.label'])
    expect(siteTagLabel('store', { locale: 'pt' })).toBe(en['site-tag.store.label'])
    expect(siteTagLabel('Store')).toBeNull()
    expect(siteTagLabel('not-a-tag')).toBeNull()
    expect(siteTagLabel(undefined)).toBeNull()
  })

  it('has a label for every tag in every language it ships', () => {
    for (const locale of LABEL_LOCALES) {
      for (const tag of SITE_TAGS) expect(siteTagLabel(tag.id, { locale }), `${locale} ${tag.id}`).toBeTruthy()
    }
  })
})

describe('sectionTitle', () => {
  it('shows a title the developer wrote: a string as written, a map in the author\'s language', () => {
    expect(sectionTitle({ name: 'Hero', title: 'Big opening' }, { locale: 'fr' })).toBe('Big opening')
    expect(sectionTitle({ name: 'Hero', title: { en: 'Opening', fr: 'Ouverture' } }, { locale: 'fr' })).toBe('Ouverture')
  })

  it("else its family's name, the family it declares or the one its name is", () => {
    expect(sectionTitle({ name: 'Hero' }, { locale: 'fr' })).toBe(fr['family.hero.label'])
    expect(sectionTitle({ name: 'Points', family: 'features' }, { locale: 'fr' })).toBe(fr['family.features.label'])
    // An entry built when titles were filled in from the name marks such a title, and it counts as none.
    expect(sectionTitle({ name: 'Hero', title: 'Hero', titleInferred: true }, { locale: 'fr' })).toBe(fr['family.hero.label'])
  })

  it("reads a title that is its family's English name, word for word, as the family's name", () => {
    expect(sectionTitle({ name: 'Hero', title: en['family.hero.label'] }, { locale: 'fr' })).toBe(fr['family.hero.label'])
    expect(sectionTitle({ name: 'Points', family: 'features', title: en['family.features.label'].toLowerCase() }, { locale: 'fr' })).toBe(
      fr['family.features.label'],
    )
    expect(sectionTitle({ name: 'Mystery', title: en['family.hero.label'] }, { locale: 'fr' })).toBe(en['family.hero.label'])
  })

  it('else its name in words', () => {
    expect(sectionTitle({ name: 'TeamRoster' })).toBe('Team Roster')
    expect(sectionTitle({ name: 'Mystery', family: 'not-a-family' })).toBe('Mystery')
    expect(sectionTitle(null)).toBe('')
  })
})

describe('the languages', () => {
  it('are the locale files the package ships', () => {
    const files = readdirSync(new URL('../src/locales/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
    expect([...LABEL_LOCALES].sort()).toEqual(files.sort())
    expect(LABEL_LOCALES[0]).toBe('en')
  })
})
