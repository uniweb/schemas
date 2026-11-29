/**
 * What an editor shows an author for a type's settings and a foundation's variables, in the author's
 * language: the foundation's own words first, then the standard's for a value that is one of the
 * standard's, then the value.
 */
import { describe, it, expect } from 'vitest'
import { LABEL_LOCALES, localize, settingLabels, variableLabels } from '../src/labels.js'
import { normalizeParams } from '../src/foundation.js'
import en from '../src/locales/en.json' with { type: 'json' }
import fr from '../src/locales/fr.json' with { type: 'json' }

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

  it('follows nothing by a name alone: values of its own keep their words', () => {
    const result = settingLabels(hero({ layout: { options: ['media-right', 'media-left'] } }), { locale: 'fr' }).layout
    expect(result.label).toBe('Layout')
    expect(labelsOf(result)).toEqual(['media-right', 'media-left'])
    // A type of no family has no standard settings.
    expect(labelsOf(settingLabels({ name: 'Banner', params: { side: { options: ['right'] } } }, { locale: 'fr' }).side)).toEqual(['right'])
  })

  it('reads English for a language with no file, and names a setting nothing labels', () => {
    const result = settingLabels(hero({ layout: { options: ['over'] }, textScale: { type: 'number' } }), { locale: 'de' })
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

describe('the languages', () => {
  it('are the locale files the package ships', () => {
    expect(LABEL_LOCALES).toEqual(['en', 'fr'])
  })
})
