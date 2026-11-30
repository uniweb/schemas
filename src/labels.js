/**
 * What an editor shows an author, in the author's language: a section type's title, its family and
 * group in a section picker, its settings, a foundation's variables, and a site's tags. The editor
 * draws these; the words and the rules that choose them are the framework's.
 *
 * A setting's or a variable's label is the first of these that has one:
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
 * Where a standard applies, words a foundation wrote that are the standard's English, word for word
 * (case and spacing aside), are the standard's, and read in the author's language. So a foundation can
 * copy the standard's words, and whoever reads its schema reads them, while its authors read them in
 * their own language. Words alone follow nothing: they count only where the value or the declaration
 * already does. A section type's title is read the same way against its family's name.
 *
 * The framework's words are translated in `./locales/*`; a language with no file reads English.
 */
import en from './locales/en.json' with { type: 'json' }
import fr from './locales/fr.json' with { type: 'json' }
import es from './locales/es.json' with { type: 'json' }
import de from './locales/de.json' with { type: 'json' }
import zh from './locales/zh.json' with { type: 'json' }
import { inferTitle } from './component.js'
import { getFamily, getGroup, resolveFamily } from './families.js'
import { getLook } from './looks.js'
import { getSiteTag } from './site-tags.js'

const MESSAGES = { en, fr, es, de, zh }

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

/** Words as an author reads them, to compare: case, and spacing around and between words, aside. */
const plain = (words) => words.trim().replace(/\s+/g, ' ').toLowerCase()

/**
 * The words for a place a standard has words for, in the author's language: the foundation's own,
 * unless they are the standard's English word for word, which then read as the standard's do; the
 * standard's, where the foundation wrote none.
 *
 * @param {*} own - what the foundation wrote there: a string, an `{ en, fr, … }` map, or nothing
 * @param {string} locale
 * @param {string} key - the standard's words in `./locales/*`
 * @param {string} [english] - the standard's English as its module holds it, for a key no file has
 * @returns {string|undefined}
 */
function standardWords(own, locale, key, english) {
  const mine = localize(own, locale)
  const standard = MESSAGES.en[key] ?? english
  if (mine && !(typeof standard === 'string' && plain(mine) === plain(standard))) return mine
  return message(key, locale, english)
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

/**
 * A family's name, in the author's language: `familyLabel('hero', { locale: 'fr' })` is "Bannière
 * principale".
 *
 * @param {string} id - a family's id, as `resolveFamily` gives it
 * @param {{ locale?: string }} [options]
 * @returns {string|null} `null` for an id no family has
 */
export function familyLabel(id, { locale = 'en' } = {}) {
  const family = getFamily(id)
  return family ? message(`family.${family.id}.label`, locale, family.label) : null
}

/**
 * What a family is, in the author's language: the phrase that tells it apart from the families near
 * it, which reads after its name.
 *
 * @param {string} id
 * @param {{ locale?: string }} [options]
 * @returns {string|null}
 */
export function familyDefinition(id, { locale = 'en' } = {}) {
  const family = getFamily(id)
  return family ? message(`family.${family.id}.definition`, locale, family.definition) : null
}

/**
 * A group's name in a section picker, in the author's language: `groupLabel('opening', { locale: 'fr' })`
 * is "Ouverture".
 *
 * @param {string} id - a group's id, as a family's `group` names it
 * @param {{ locale?: string }} [options]
 * @returns {string|null} `null` for an id no group has
 */
export function groupLabel(id, { locale = 'en' } = {}) {
  const group = getGroup(id)
  return group ? message(`group.${group.id}.label`, locale, group.label) : null
}

/**
 * A group's role on a page, in one line and in the author's language: the subtitle under its heading.
 *
 * @param {string} id
 * @param {{ locale?: string }} [options]
 * @returns {string|null}
 */
export function groupDescription(id, { locale = 'en' } = {}) {
  const group = getGroup(id)
  return group ? message(`group.${group.id}.description`, locale, group.description) : null
}

/**
 * A site tag's label, in the author's language: `siteTagLabel('store', { locale: 'fr' })` is "Boutique
 * en ligne". An id is matched exactly, after trimming, as `resolveSiteTags` matches it.
 *
 * @param {string} id - a tag a site declares in `site.yml`
 * @param {{ locale?: string }} [options]
 * @returns {string|null} `null` for a tag the list doesn't have, which is legal and has no standard label
 */
export function siteTagLabel(id, { locale = 'en' } = {}) {
  const tag = typeof id === 'string' ? getSiteTag(id.trim()) : undefined
  return tag ? message(`site-tag.${tag.id}.label`, locale, tag.label) : null
}

/**
 * The title an editor shows for a section type, in the author's language:
 *   1. its own `title`, a string as written in every language or an `{ en, fr, … }` map in the
 *      author's; an entry built before titles stopped being filled in from the name marks such a
 *      title `titleInferred: true`, and it counts as none;
 *   2. else its family's name (the family it declares, else the one its name is);
 *   3. else its name in words: `TeamRoster` is "Team Roster" (`inferTitle`).
 *
 * A title that is its family's English name, word for word, is the family's name: `title: 'Hero'` on
 * a hero reads "Bannière principale" in French.
 *
 * @param {object} entry - a section type's schema entry
 * @param {{ locale?: string }} [options]
 * @returns {string}
 */
export function sectionTitle(entry, { locale = 'en' } = {}) {
  if (!entry || typeof entry !== 'object') return ''
  const own = entry.titleInferred === true ? null : entry.title
  const family = getFamily(resolveFamily(entry).id)
  if (family) return standardWords(own, locale, `family.${family.id}.label`, family.label)
  return localize(own, locale) ?? (typeof entry.name === 'string' ? inferTitle(entry.name) : '')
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
          const label = known ? standardWords(own, locale, key(known.value), known.label) : (localize(own, locale) ?? String(value))
          return { value, label }
        })
      : null
    const label = follows
      ? standardWords(spec.label, locale, `setting.${name}.label`, standard.label)
      : (localize(spec.label, locale) ?? nameInWords(name))
    out[name] = { label, options }
  }
  return out
}

const isNumber = (v) => (typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)))

/**
 * Whether a variable with a standard look's name is declared as that look: a number whose default,
 * when it gives one, is the look's, where the foundation keeps its own design (1 for a size it
 * multiplies, 0 for a weight or a letter-spacing it adds to; `./looks`), and each option a number.
 * One of that name declared otherwise, such as a length, is the foundation's own.
 */
function declaredAsLook(d, look) {
  if (d.default !== undefined && d.default !== null && d.default !== '' && !(isNumber(d.default) && Number(d.default) === Number(look.default))) return false
  if (Array.isArray(d.options) && !d.options.every((o) => isNumber(o !== null && typeof o === 'object' ? o.value : o))) return false
  return true
}

/**
 * A foundation's variables, which a site sets in `theme.yml` under `vars:`, as an editor shows them to
 * an author: each one's label, its description, and its choices with their labels. A variable declared
 * as a standard look (`./looks`) takes the standard's words where it gives none of its own, or gives the
 * standard's English word for word, its steps matched by number (`0.5` and `'0.50'` are both Sharp), and
 * the standard's steps where it declares none.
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
    const standard = look && declaredAsLook(d, look) ? look : null
    const stepOf = (value) => standard?.options.find((o) => Number(o.value) === Number(value)) ?? null
    const stepLabel = (step, own = null) => standardWords(own, locale, `look.${name}.${step.id}.label`, step.label)
    let options = null
    if (Array.isArray(d.options) && d.options.length) {
      options = d.options.map((option) => {
        const { value, own } = ownOption(option)
        const step = stepOf(value)
        return { value, label: step ? stepLabel(step, own) : (localize(own, locale) ?? String(value)) }
      })
    } else if (standard) {
      options = standard.options.map((step) => ({ value: step.value, label: stepLabel(step) }))
    }
    out[name] = {
      label: standard ? standardWords(d.label, locale, `look.${name}.label`, standard.label) : (localize(d.label, locale) ?? nameInWords(name)),
      description:
        (standard ? standardWords(d.description, locale, `look.${name}.description`, standard.description) : localize(d.description, locale)) ??
        null,
      options,
    }
  }
  return out
}
