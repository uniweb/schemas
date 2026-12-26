#!/usr/bin/env node
/**
 * Generate the checked-in forms of the standard vocabularies:
 *
 *   src/families.json             from src/families.js
 *   src/site-tags.json            from src/site-tags.js
 *   src/locales/en.json           the English strings of both, and of src/looks.js
 *   src/locales/standard/en.json  the English strings of the standard types, src/standard/*
 *   src/locales/academic/en.json  the English strings of the academic types, src/academic/*
 *
 * ⭐ WHY A SECOND FORM AT ALL. The JS is the source of truth and serves every JS
 * consumer. The JSON subpaths exist for readers that cannot import an ES module,
 * and for any tool that wants a list without a bundler.
 *
 * ⛔ NEVER HAND-EDIT THE OUTPUTS. They are checked in so consumers can read them
 * straight from the package, and the tests regenerate and diff, so drift fails
 * the suite.
 *
 * ⭐ ONE SCRIPT, BECAUSE `en.json` IS ONE FILE. Every vocabulary's strings live in
 * it; a generator per vocabulary would each rewrite the file without the others'
 * keys.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { schemas as academic } from '../src/academic/index.js'
import { FAMILIES, GROUPS, SETTINGS } from '../src/families.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas } from '../src/index.js'
import { LOOKS } from '../src/looks.js'
import { SITE_TAGS } from '../src/site-tags.js'

export function renderFamiliesJson() {
  return JSON.stringify({ groups: GROUPS, families: FAMILIES }, null, 2) + '\n'
}

export function renderSiteTagsJson() {
  return JSON.stringify({ tags: SITE_TAGS }, null, 2) + '\n'
}

/**
 * The English strings, as the source every other locale is keyed against.
 *
 * ⭐ WHY FRAMEWORK SHIPS THESE AT ALL. They are framework's own words —
 * "Spotlight", "Logo Cloud", "Landing Page" — and editors translating them
 * independently would diverge. A vocabulary that differs per editor is not a
 * standard vocabulary, which is the whole reason the lists exist.
 *
 * ⛔ KEY BY ID, NEVER BY LABEL. A label may be reworded; an id may not.
 *
 * ⛔ EVERY KEY ENDS IN A LEAF (`.label`, `.description`), never in the id alone.
 * Many i18n pipelines auto-nest on the dot, and `group.opening` holding a string
 * beside `group.opening.description` holding another would collide there — one
 * name would have to be both a string and an object.
 */
export function renderLocaleJson() {
  const out = {}
  for (const g of GROUPS) {
    out[`group.${g.id}.label`] = g.label
    out[`group.${g.id}.description`] = g.description
  }
  for (const f of FAMILIES) {
    out[`family.${f.id}.label`] = f.label
    out[`family.${f.id}.definition`] = f.definition
    const layout = f.settings.find((s) => s.name === 'layout')
    for (const o of layout?.options || []) out[`family.${f.id}.layout.${o.value}.label`] = o.label
  }
  for (const s of SETTINGS) {
    out[`setting.${s.name}.label`] = s.label
    for (const o of s.options || []) out[`setting.${s.name}.${o.value}.label`] = o.label
  }
  for (const look of LOOKS) {
    out[`look.${look.name}.label`] = look.label
    out[`look.${look.name}.description`] = look.description
    for (const step of look.options) out[`look.${look.name}.${step.id}.label`] = step.label
  }
  for (const t of SITE_TAGS) out[`site-tag.${t.id}.label`] = t.label
  return JSON.stringify(out, null, 2) + '\n'
}

/**
 * Every place a data schema names something for whoever fills it in, by the path its `i18n` names it by,
 * with the words written there, or `undefined`: a label and help on the type, each section and each
 * field, and a label on each choice of a closed set. A group of fields is a section of its own, named
 * by its path (`brief/address`), as it is once registered.
 *
 * @param {object} schema - as authored
 * @returns {Object<string, string|undefined>}
 */
export function wordsOf(schema) {
  const { label, plural, description, fields, sections } = validateAndNormalizeSchema(schema, schema.name)
  const words = { 'model.label': label, 'model.plural': plural, 'model.description': description }
  const take = (path, { label, description }) => {
    words[`${path}.label`] = label
    words[`${path}.description`] = description
  }
  const takeFields = (path, map) => {
    for (const [key, field] of Object.entries(map || {})) {
      const one = field.type === 'array' ? field.items || {} : field
      if (one.type === 'object') {
        take(`section.${path}/${key}`, field)
        takeFields(`${path}/${key}`, one.fields)
        continue
      }
      take(`section.${path}.field.${key}`, field)
      for (const choice of one.enum || []) {
        const { value, label } = choice && typeof choice === 'object' ? choice : { value: choice }
        const token = typeof value === 'string' ? value : JSON.stringify(value)
        words[`section.${path}.field.${key}.option.${token}.label`] = label
      }
    }
  }
  const takeSection = (path, section) => {
    take(`section.${path}`, section)
    takeFields(path, section.fields)
    for (const [name, child] of Object.entries(section.sections || {})) takeSection(`${path}/${name}`, child)
  }
  takeFields('brief', fields)
  for (const [name, section] of Object.entries(sections || {})) takeSection(name, section)
  return words
}

/**
 * The standard types' English, keyed as their translations are (`src/standard-translations.js`).
 *
 * ⛔ A file of its own, not a part of `locales/en.json`: an editor bundles that one (`src/labels.js`),
 * and it reads a type's words from the backend that holds the type.
 */
export const renderStandardLocaleJson = () => renderTypesJson(schemas)

/** The academic types' English, the same way (`src/academic-translations.js`). */
export const renderAcademicLocaleJson = () => renderTypesJson(academic)

function renderTypesJson(types) {
  const out = {}
  for (const [name, schema] of Object.entries(types)) {
    for (const [path, words] of Object.entries(wordsOf(schema))) out[`${name}.${path}`] = words
  }
  return JSON.stringify(out, null, 2) + '\n'
}

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
export const FAMILIES_JSON = join(SRC, 'families.json')
export const SITE_TAGS_JSON = join(SRC, 'site-tags.json')
export const LOCALE_EN = join(SRC, 'locales', 'en.json')
export const STANDARD_LOCALE_EN = join(SRC, 'locales', 'standard', 'en.json')
export const ACADEMIC_LOCALE_EN = join(SRC, 'locales', 'academic', 'en.json')

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(FAMILIES_JSON, renderFamiliesJson())
  writeFileSync(SITE_TAGS_JSON, renderSiteTagsJson())
  mkdirSync(dirname(STANDARD_LOCALE_EN), { recursive: true })
  mkdirSync(dirname(ACADEMIC_LOCALE_EN), { recursive: true })
  writeFileSync(LOCALE_EN, renderLocaleJson())
  writeFileSync(STANDARD_LOCALE_EN, renderStandardLocaleJson())
  writeFileSync(ACADEMIC_LOCALE_EN, renderAcademicLocaleJson())
  console.log(
    `families.json — ${GROUPS.length} groups, ${FAMILIES.length} families\n` +
      `site-tags.json — ${SITE_TAGS.length} tags\n` +
      `locales/en.json — ${Object.keys(JSON.parse(renderLocaleJson())).length} strings\n` +
      `locales/standard/en.json — ${Object.keys(JSON.parse(renderStandardLocaleJson())).length} strings, ` +
      `${Object.keys(schemas).length} types\n` +
      `locales/academic/en.json — ${Object.keys(JSON.parse(renderAcademicLocaleJson())).length} strings, ` +
      `${Object.keys(academic).length} types`
  )
}
