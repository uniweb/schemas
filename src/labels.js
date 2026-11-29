/**
 * What an editor shows an author for a section type's settings and a foundation's variables, in the
 * author's language.
 *
 * A label is the first of these that has one:
 *   1. the foundation's own: a string, shown as written in every language, or an `{ en, fr, … }` map,
 *      shown in the author's language (the component-metadata reference, § Localized labels);
 *   2. the standard's, translated: a choice whose value is one of its type's family's standard values
 *      for that setting (`./families`), or a step of a variable declared as a standard look (`./looks`);
 *   3. the value itself, or the setting's name in words.
 *
 * Nothing is declared to follow a standard, and nothing marks a setting that does. A choice is found by
 * its value, compared as strings, and a name alone follows nothing. A label equal to its value counts
 * as none, since the registered schema writes a bare option out labeled with itself (`normalizeParams`,
 * `./foundation`).
 *
 * The framework's words are translated in `./locales/*`; a language with no file reads English.
 */
import en from './locales/en.json' with { type: 'json' }
import fr from './locales/fr.json' with { type: 'json' }
import { getFamily, resolveFamily } from './families.js'
import { getLook } from './looks.js'

const MESSAGES = { en, fr }

/** The languages the framework's own words are translated into. */
export const LABEL_LOCALES = Object.keys(MESSAGES)

/** `fr-CA` reads `fr`; a language with no file reads `en`. */
function languageOf(locale) {
  const tag = String(locale ?? 'en').trim().toLowerCase()
  if (MESSAGES[tag]) return tag
  const base = tag.split(/[-_]/)[0]
  return MESSAGES[base] ? base : 'en'
}

/** The framework's words for `key` in `locale`, else in English, else `fallback`. */
function message(key, locale, fallback) {
  return MESSAGES[languageOf(locale)][key] ?? MESSAGES.en[key] ?? fallback
}

/**
 * Words a developer wrote, in the author's language: a string as written, or an `{ en, fr, … }` map's
 * entry for `locale`, else for its language (`fr` for `fr-CA`), else English, else its first.
 *
 * @param {string|Object<string,string>|null|undefined} text
 * @param {string} [locale='en']
 * @returns {string|null} `null` when there are no words
 */
export function localize(text, locale = 'en') {
  if (typeof text === 'string') return text.trim() ? text : null
  if (!text || typeof text !== 'object' || Array.isArray(text)) return null
  const byTag = {}
  for (const [tag, words] of Object.entries(text)) {
    if (typeof words === 'string' && words.trim()) byTag[tag.toLowerCase()] = words
  }
  const tag = String(locale ?? 'en').trim().toLowerCase()
  return byTag[tag] ?? byTag[tag.split(/[-_]/)[0]] ?? byTag.en ?? Object.values(byTag)[0] ?? null
}

/** A setting's or a variable's name in words, when nothing labels it: `textScale` → "Text scale". */
function nameInWords(name) {
  const words = String(name)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** An option's value, and the words its developer labeled it with: a label equal to its value is none. */
function ownOption(option) {
  if (option === null || typeof option !== 'object' || Array.isArray(option)) return { value: option, own: null }
  const { value, label } = option
  return { value, own: typeof label === 'string' && label === String(value) ? null : label }
}

/**
 * A section type's settings, as an editor shows them to an author: each setting's label, and its
 * choices, each with its label.
 *
 * @param {object} entry - a section type's schema entry: its `meta.js`, the build's or the registered
 *   one. Its family is the one it declares, else the one its name is (`resolveFamily`).
 * @param {{ locale?: string }} [options] - the author's language (`en`, `fr`, `fr-CA`, …)
 * @returns {Object<string, { label: string, options: Array<{ value: *, label: string }>|null }>}
 *   keyed by setting; `options` is `null` for a setting that offers no list
 */
export function settingLabels(entry, { locale = 'en' } = {}) {
  const params = entry && typeof entry === 'object' ? entry.params : null
  if (!params || typeof params !== 'object' || Array.isArray(params)) return {}
  const family = resolveFamily(entry).id
  const standards = new Map((getFamily(family)?.settings ?? []).map((setting) => [setting.name, setting]))
  const out = {}
  for (const [name, param] of Object.entries(params)) {
    const spec = param && typeof param === 'object' ? param : {}
    const standard = standards.get(name)
    const key = (value) => (name === 'layout' ? `family.${family}.layout.${value}.label` : `setting.${name}.${value}.label`)
    let follows = false
    const options = Array.isArray(spec.options)
      ? spec.options.map((option) => {
          const { value, own } = ownOption(option)
          const known = standard?.options.find((o) => String(o.value) === String(value))
          if (known) follows = true
          const label = localize(own, locale) ?? (known ? message(key(known.value), locale, known.label) : String(value))
          return { value, label }
        })
      : null
    const label =
      localize(spec.label, locale) ?? (follows ? message(`setting.${name}.label`, locale, standard.label) : nameInWords(name))
    out[name] = { label, options }
  }
  return out
}

const isNumber = (v) => (typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)))

/**
 * Whether a variable with a standard look's name is declared as that look: a number its sizes are
 * multiplied by, 1 being its own design. A default, when it gives one, is 1, and each option is a
 * number. One of that name declared otherwise, such as a length, is the foundation's own.
 */
function declaredAsLook(d) {
  if (d.default !== undefined && d.default !== null && d.default !== '' && !(isNumber(d.default) && Number(d.default) === 1)) return false
  if (Array.isArray(d.options) && !d.options.every((o) => isNumber(o !== null && typeof o === 'object' ? o.value : o))) return false
  return true
}

/**
 * A foundation's variables, which a site sets in `theme.yml` under `vars:`, as an editor shows them to
 * an author: each one's label, its description, and its choices with their labels. A variable declared
 * as a standard look (`./looks`) takes the standard's words where it gives none of its own, its steps
 * matched by number (`0.5` and `'0.50'` are both Sharp), and the standard's steps where it declares
 * none.
 *
 * @param {object} vars - a foundation's `vars` as declared in its `main.js` (`_self.vars` in its schema)
 * @param {{ locale?: string }} [options] - the author's language
 * @returns {Object<string, { label: string, description: string|null, options: Array<{ value: *, label: string }>|null }>}
 */
export function variableLabels(vars, { locale = 'en' } = {}) {
  if (!vars || typeof vars !== 'object' || Array.isArray(vars)) return {}
  const out = {}
  for (const [name, declared] of Object.entries(vars)) {
    const d = declared !== null && typeof declared === 'object' && !Array.isArray(declared) ? declared : { default: declared }
    const look = getLook(name)
    const standard = look && declaredAsLook(d) ? look : null
    const stepOf = (value) => standard?.options.find((o) => Number(o.value) === Number(value)) ?? null
    const stepLabel = (step) => message(`look.${name}.${step.id}.label`, locale, step.label)
    let options = null
    if (Array.isArray(d.options) && d.options.length) {
      options = d.options.map((option) => {
        const { value, own } = ownOption(option)
        const step = stepOf(value)
        return { value, label: localize(own, locale) ?? (step ? stepLabel(step) : String(value)) }
      })
    } else if (standard) {
      options = standard.options.map((step) => ({ value: step.value, label: stepLabel(step) }))
    }
    out[name] = {
      label: localize(d.label, locale) ?? (standard ? message(`look.${name}.label`, locale, standard.label) : nameInWords(name)),
      description: localize(d.description, locale) ?? (standard ? message(`look.${name}.description`, locale, standard.description) : null),
      options,
    }
  }
  return out
}
