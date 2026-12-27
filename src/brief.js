/**
 * WHICH SECTION IS A SCHEMA'S BRIEF — its card, the part a reference, a link and a list carry. One rule,
 * for every reader of a schema: the file and delivered layouts (`./conform.js`), what an entry is called
 * (`title`, `./format.js`), and `@uniweb/build`'s lowering and foundation entry.
 *
 * ⛔ Imports nothing: `./conform.js` imports `./format.js`, and both read this.
 *
 * @module
 */

/**
 * The name the `fields:` shorthand's one section takes where a record is stored and answered (ruled
 * 2026-09-22 [Diego]; `@uniweb/build`'s lowering, `SHORTHAND_SECTION`, names it).
 */
export const SHORTHAND_SECTION = 'brief'

/**
 * The path of the section a schema marks `brief: true`, at any depth (`personal/identity`), or
 * null when it marks none.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {string|null}
 */
export function markedBriefPath(schema) {
  const find = (sections, prefix) => {
    for (const [name, section] of Object.entries(sections || {})) {
      if (!section || typeof section !== 'object') continue
      if (section.brief === true) return `${prefix}${name}`
      const nested = find(section.sections, `${prefix}${name}/`)
      if (nested) return nested
    }
    return null
  }
  return schema && typeof schema === 'object' ? find(schema.sections, '') : null
}

/**
 * The top-level section that is a schema's brief — its card, the part a reference and a list
 * carry: the one marked `brief: true`, else the first top-level single section not marked
 * `brief: false`. That is the rule `@uniweb/build`'s lowering applies, so every reader agrees
 * on it. The `fields:` shorthand's one section is its brief, and has no name here (it is
 * `brief` on the wire). Null when the schema has none — a list at its root, say — and when
 * its brief sits inside another section, whose record is then read by section: never another
 * section taken for it. ⛔ Until 2026-10-29 a brief marked below the top was not seen here,
 * and the first top-level single section was named instead.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {string|null}
 */
export function briefSectionName(schema) {
  if (!schema || typeof schema !== 'object' || !schema.sections) return null
  const marked = markedBriefPath(schema)
  if (marked) return marked.includes('/') ? null : marked
  const entries = Object.entries(schema.sections).filter(([, s]) => s && typeof s === 'object')
  return entries.find(([, s]) => (s.kind || 'single') === 'single' && s.brief !== false)?.[0] ?? null
}

/**
 * Where a schema's brief sits in a record held whole, as the names of the sections down to it:
 * `['brief']` for the `fields:` shorthand, `['personal', 'identity']` for a brief inside another
 * section. Null when the schema has none.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {string[]|null}
 */
export function briefPath(schema) {
  if (schema?.fields) return [SHORTHAND_SECTION]
  const marked = markedBriefPath(schema)
  if (marked) return marked.split('/')
  const name = briefSectionName(schema)
  return name === null ? null : [name]
}

/**
 * A schema's brief itself, wherever it sits: the section, with its `fields` by name. The `fields:`
 * shorthand is its own. Null when the schema has none.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {{ fields?: Object }|null}
 */
export function briefSection(schema) {
  if (schema?.fields) return schema
  return briefPath(schema)?.reduce((at, name) => at.sections[name], schema) ?? null
}
