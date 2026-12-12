/**
 * Data conformance — does this item match a normalized schema?
 *
 * The pure half of what used to be `@uniweb/build`'s `validate-data.js`. It sits
 * here beside `format.js` for one reason: **what normalizes and what conforms
 * must speak one definition of each kind**, and that agreement is mechanical
 * (see the coverage guard at the bottom), not a convention someone remembers.
 * Splitting the pair across packages is what let this package's own `validate()`
 * drift into a second, wrong reader of the same vocabulary.
 *
 * `@uniweb/build` re-exports these, so `uniweb validate` and this package's
 * `validate()` run the same code on the same normalized shape. The build keeps
 * the half that needs a disk — pairing a site's data files with the schemas its
 * sections bind, and attributing findings back to sections.
 *
 * Facet-driven: each declared facet (required / type / enum / format / nested
 * object+array) contributes its own check, so a new facet in the
 * schema model is covered without restructuring this function.
 *
 * This is a pre-live dev/CI gate, not a render-time guard. The runtime stays
 * tolerant (apply defaults, ignore the rest); a wrong value is best caught
 * before a site is live — so this returns findings and the caller decides
 * whether they fail a build (CI treats them as errors).
 */

import { richTextLength, isRichTextDocument } from './rich-text-length.js'
import { SCALAR_KINDS, enumValues } from './format.js'
import { matchesPattern } from './pattern.js'

// ── The layout of one record ──────────────────────────────────────────────────
//
// ⭐ A RECORD HAS TWO SHAPES, and each has one definition here:
//
//   in a FILE      — FLAT when the schema has one top-level section holding one record
//                    (the `fields:` shorthand, or a `sections:` schema whose only section
//                    is single): the record's keys are that section's fields. Otherwise
//                    BY SECTION: each top-level section under its own name — an object
//                    for a single section, a list of records for a `many` one, an object
//                    of child sections for a binder — the stored entity's own shape.
//                    The push reads it and the pull writes it (`@uniweb/build`
//                    `uwx/record-layout.js`); ⛔ the flat form for a schema with more than
//                    one section is retired (2026-09-22 [Diego]).
//
//   DELIVERED      — what a component receives: the brief's fields at the top and every
//                    other section under its own name. It is what a host's records
//                    service answers — MEASURED 2026-09-24 on a local backend: a list
//                    answers the brief's fields and `$uuid`/`$name`; `whole: true` adds
//                    `body: { … }` beside them — and what a static build hands a
//                    component too, so one component renders on both. A schema with no
//                    brief is delivered by section.
//
// ⚠️ THE DELIVERED SHAPE PUTS TWO NAMESPACES IN ONE OBJECT — the brief's fields and the
// names of its sibling sections. Sections are field namespaces, so a brief field may
// share its name with a sibling section, and then this shape cannot hold both:
// `toDeliveredRecord` keeps the section, `deliveredFields` describes the section, and
// `validateItem` fails the record it delivered. A FILE by section keeps them apart.
// (Read once as a shape a file could adopt; it cannot, for this reason.)

// Keys a record carries of its own, beside its sections. ⚠️ Nothing stops a schema from
// declaring a field or a section of the same name, and then the two meet: in a flat file
// at the same level, in a file by section beside the section. Not "never a field of any",
// as this read until 2026-09-26. `slug` is how a reader hands a record's name — its file's —
// beside its data; ⛔ since 2026-09-27 a record FILE may not state one (`@uniweb/build`
// refuses it where the file is read), so it never arrives as the author's.
const RECORD_OWN_KEYS = new Set(['slug', 'draft'])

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
 * How one record of a schema is laid out (see the header above).
 *
 * @param {Object} schema - a normalized data schema
 * @returns {{ flat: boolean, sections: Array<[string, Object]>, brief: string|null }|null}
 *   `sections` — the top-level sections in declared order (empty for the `fields:`
 *   shorthand); null when the schema declares neither fields nor sections.
 */
export function recordLayout(schema) {
  if (!schema || typeof schema !== 'object') return null
  if (schema.fields) return { flat: true, sections: [], brief: null }
  if (!schema.sections) return null
  const sections = Object.entries(schema.sections).filter(([, s]) => s && typeof s === 'object')
  if (sections.length === 0) return null
  const flat = sections.length === 1 && sections[0][1].kind !== 'multi'
  return { flat, sections, brief: briefSectionName(schema) }
}

/**
 * Validate one DELIVERED record — what a component receives — against a normalized
 * data schema: a flat record's fields; otherwise the brief's fields at the top and each
 * other section under its own name.
 *
 * Operates on the *normalized* schema (canonical kinds + `required` / `enum` /
 * `format` / nested `fields` / `items`) — the shape `dataSchemas[ref]`
 * carries. Pass an authored schema through `validateAndNormalizeSchema` first;
 * the friendly vocabulary (`many:`, `number`, `richtext`) is not read here.
 *
 * A section other than the brief may be ABSENT: a list delivers briefs. An absent
 * one is not checked; a present one is,
 * child sections included.
 *
 * A schema whose root is a LIST describes an entity whose content is that list —
 * `{ items: [...] }`, one entity. ⚠️ A VALUE delivered under a key — a data block's
 * array, a query's records — is the bare list: check it whole with `validateBound`,
 * never element by element here. A key's whole value, as its declaration says it is —
 * a list or one record, briefs or whole — is `validateKeyValue`'s.
 *
 * To check a record AS STORED (a key declared `whole: true`), use `validateStoredRecord`; as a
 * FILE holds it, `validateRecordFile`. ⛔ Until 2026-09-24 a
 * `sections`-form schema was not checked at all — "deferred", even one with nothing but
 * a brief.
 *
 * @param {Object} schema - a normalized data schema (`{ fields }` or `{ sections }`)
 * @param {*} item - the delivered record
 * @param {{ readRichText?: (markdown: string) => object }} [options] - `readRichText` reads a
 *   rich-text field written as markdown into its document, so its `max_length` is counted
 * @returns {Array<{ field: string, rule: string, message: string }>}
 */
export function validateItem(schema, item, options = {}) {
  const layout = recordLayout(schema)
  if (!layout) return []
  if (schema.fields) return validateFields(schema.fields, item, '', options)
  const record = isPlainObject(item) ? item : {}
  if (layout.flat) return validateSectionRecord(layout.sections[0][1], record, '', options)
  const out = []
  for (const [name, section] of layout.sections) {
    if (name === layout.brief) {
      out.push(...validateSectionRecord(section, record, '', options))
      continue
    }
    if (record[name] == null) continue
    out.push(...validateSection(section, record[name], name, options))
  }
  return out
}

/**
 * Validate one record as a FILE holds it — the shape a push reads (see the header): a
 * flat record for a schema of one single section, by section otherwise.
 *
 * Checked as a push sends it: the brief always (an absent one is empty, and its
 * `required` fields are owed), another single section only when the record writes it,
 * each list's records, and the records nested in them. A field written at the top of a
 * record that a schema of several sections declares is the retired flat form — reported
 * under the rule `section`, naming where it goes, since a push refuses it.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record - the record, as its file holds it (a markdown body already in its
 *   content body field)
 * @param {{ readRichText?: (markdown: string) => object }} [options] - `readRichText` reads a
 *   rich-text field written as markdown into its document (content-reader's
 *   `markdownToProseMirror`), so its `max_length` is counted as a push would send it
 * @returns {Array<{ field: string, rule: string, message: string }>}
 */
export function validateRecordFile(schema, record, options = {}) {
  const layout = recordLayout(schema)
  if (!layout) return []
  if (schema.fields) return validateFields(schema.fields, record, '', options)
  const rec = isPlainObject(record) ? record : {}
  if (layout.flat) return validateSectionRecord(layout.sections[0][1], rec, '', options)
  const out = []
  for (const { key, sections } of misplacedFields(schema, rec)) {
    out.push(
      violation(
        key,
        'section',
        `this schema's records are written by section — put '${key}' under ${sections.map((n) => `"${n}:"`).join(' or ')}`
      )
    )
  }
  for (const [name, section] of layout.sections) {
    if (name !== layout.brief && rec[name] == null) continue
    out.push(...validateSection(section, rec[name], name, options))
  }
  return out
}

/**
 * The keys of a record FILE written in the retired flat form — at the top of a record
 * whose schema is written by section, while a top-level single section declares them as
 * fields — each with the sections it belongs under. Empty for a record written by
 * section, and for a schema whose records are flat. A key no section declares is not
 * one of these: it is only undeclared.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record - the record, as its file holds it
 * @returns {Array<{ key: string, sections: string[] }>}
 */
export function misplacedFields(schema, record) {
  const layout = recordLayout(schema)
  if (!layout || layout.flat || !isPlainObject(record)) return []
  const names = new Set(layout.sections.map(([n]) => n))
  const out = []
  for (const key of Object.keys(record)) {
    if (names.has(key) || RECORD_OWN_KEYS.has(key) || key.startsWith('$')) continue
    const sections = layout.sections
      .filter(([, s]) => s.kind !== 'multi' && s.fields && Object.prototype.hasOwnProperty.call(s.fields, key))
      .map(([n]) => n)
    if (sections.length) out.push({ key, sections })
  }
  return out
}

/**
 * The keys of a record FILE that its data schema has no place for, each by its path in the file
 * (`order`, `details.color`, `sessions[1].note`), with the names the schema has at that place.
 *
 * A push cannot send these, and the next pull would write the file without them, so it refuses a
 * record holding one (`@uniweb/build` `uwx/records.js`), and `uniweb validate` reports them, which
 * the push and the publish run first. This follows the push's reading of a file: a single section
 * is a record of its fields and child sections, a list one is a list of them, a binder holds its
 * child sections, an `object` field is a record of its fields and a list of objects a list of
 * them, and a `tree` list's records nest under `children`. ⛔ Until 2026-11-11 only the push
 * looked, so a site learned at its first push that its records could not sync.
 *
 * None of these is one: a record's own keys (`slug`, `draft`), a `$` key, a key the retired
 * flat form wrote (`misplacedFields`), a value of the wrong shape for its section
 * (`validateRecordFile`), or anything inside a leaf's value (an image's, a `json` field's).
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record - the record, as its file holds it
 * @returns {Array<{ path: string, declared: string[] }>} `declared` — the names the schema
 *   has where the key was written: the fields there, and the child sections
 */
export function undeclaredFields(schema, record) {
  return splitUndeclared(schema, record).undeclared
}

/**
 * A record FILE without the keys its data schema has no place for (`undeclaredFields`): the record
 * a host delivers, since a push cannot send such a key. A static build delivers this, so a
 * component receives one shape on both lanes [Diego, 2026-11-11: "drop it, one shape on both
 * lanes"]. Everything else is kept as written, in the same order: the record's own keys, `$` keys,
 * a key the retired flat form wrote, a value of the wrong shape, a leaf's value. ⛔ Until 2026-11-11
 * a static build delivered every key, and a component reading one worked on a static site only.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record - the record, as its file holds it
 * @returns {*} a copy without those keys (anything but a record, as it came)
 */
export function withoutUndeclared(schema, record) {
  return splitUndeclared(schema, record).record
}

// One walk for both: what a record file holds that its schema has no place for, and the record
// without it, so what is reported and what is left out cannot differ.
function splitUndeclared(schema, record) {
  const layout = recordLayout(schema)
  if (!layout || !isPlainObject(record)) return { undeclared: [], record }
  const out = []
  if (schema.fields) return { undeclared: out, record: keepRecord(schema.fields, null, record, '', { top: true }, out) }
  if (layout.flat) {
    const section = layout.sections[0][1]
    return { undeclared: out, record: keepRecord(section.fields, section.sections, record, '', { top: true }, out) }
  }
  const names = new Set(layout.sections.map(([n]) => n))
  const misplaced = new Set(misplacedFields(schema, record).map((m) => m.key))
  const declared = layout.sections.map(([n]) => n)
  const kept = {}
  for (const [key, value] of Object.entries(record)) {
    if (key.startsWith('$') || RECORD_OWN_KEYS.has(key) || misplaced.has(key)) kept[key] = value
    else if (names.has(key)) kept[key] = keepSection(schema.sections[key], value, key, out)
    else out.push({ path: key, declared })
  }
  return { undeclared: out, record: kept }
}

// One record of a section or an `object` field: each key a field or a child section, a field
// that holds records read the same way. `top` — the record itself, whose own keys are not
// fields; `reserved` — the one key a tree list's records nest under.
function keepRecord(fields, sections, record, prefix, { top = false, reserved = null } = {}, out) {
  const fieldMap = fields || {}
  const sectionMap = sections || {}
  const declared = [...Object.keys(fieldMap), ...Object.keys(sectionMap)]
  const kept = {}
  for (const [key, value] of Object.entries(record)) {
    const path = `${prefix}${key}`
    if (key.startsWith('$') || key === reserved || (top && RECORD_OWN_KEYS.has(key))) kept[key] = value
    else if (Object.prototype.hasOwnProperty.call(fieldMap, key)) kept[key] = keepField(asFieldDef(fieldMap[key]), value, path, out)
    else if (Object.prototype.hasOwnProperty.call(sectionMap, key)) kept[key] = keepSection(sectionMap[key], value, path, out)
    else out.push({ path, declared })
  }
  return kept
}

// A section's value: a record for a single one, a list of records for a `many` one, an object of
// child sections for a binder. A value of the wrong shape is `validateRecordFile`'s to report.
function keepSection(section, value, path, out) {
  if (!section || typeof section !== 'object') return value
  if (section.kind === 'multi') return keepList(section.fields, section.sections, section.nestable === true, value, path, out)
  if (!isPlainObject(value)) return value
  if (section.kind === 'binder') return keepRecord(null, section.sections, value, `${path}.`, {}, out)
  return keepRecord(section.fields, section.sections, value, `${path}.`, {}, out)
}

// A field whose value holds records — an `object`, or a list of objects — the way a push lowers
// it, to a section. Any other field is a leaf, and what its value holds is not a key of the record.
function keepField(def, value, path, out) {
  if (def.type === 'object' && def.fields) return isPlainObject(value) ? keepRecord(def.fields, null, value, `${path}.`, {}, out) : value
  const items = def.type === 'array' && def.items !== undefined ? asFieldDef(def.items) : null
  if (items?.type === 'object' && items.fields) return keepList(items.fields, null, def.nestable === true, value, path, out)
  return value
}

function keepList(fields, sections, nests, value, path, out) {
  if (!Array.isArray(value)) return value
  return value.map((item, i) => {
    if (!isPlainObject(item)) return item
    const at = `${path}[${i}]`
    const kept = keepRecord(fields, sections, item, `${at}.`, { reserved: nests ? TREE_CHILDREN_KEY : null }, out)
    if (nests && Array.isArray(item[TREE_CHILDREN_KEY])) {
      kept[TREE_CHILDREN_KEY] = keepList(fields, sections, true, item[TREE_CHILDREN_KEY], `${at}.${TREE_CHILDREN_KEY}`, out)
    }
    return kept
  })
}

/**
 * The field map of a DELIVERED record — the brief's fields at the top, each other
 * top-level section as one field under its name (an object for a single section, a list
 * of objects for a `many` one). A flat schema's fields as they are. Starter content reads it
 * to sample a record (`./starter/sample-record.js`). ⛔ Until 2026-10-05 the runtime filled
 * field defaults from it; it fills none now.
 *
 * ⚠️ A schema whose root is a list returns its ENTITY's map (`{ items: [...] }`). The
 * value a key receives from a data block is the bare list — a caller filling that
 * reads `rootListSection(schema)` first.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Object|null}
 */
export function deliveredFields(schema) {
  const layout = recordLayout(schema)
  if (!layout) return null
  if (schema.fields) return schema.fields
  if (layout.flat) return sectionFieldMap(layout.sections[0][1])
  const out = {}
  const brief = layout.sections.find(([n]) => n === layout.brief)?.[1]
  if (brief) Object.assign(out, sectionFieldMap(brief))
  for (const [name, section] of layout.sections) {
    if (name !== layout.brief) out[name] = sectionAsField(section)
  }
  return Object.keys(out).length ? out : null
}

/**
 * A record as its FILE holds it → the record DELIVERED to a component: the brief
 * section's fields lifted to the top, every other section kept under its name, the
 * record's own keys (`slug`, …) kept. A flat record, a schema with no brief, or a record
 * with no brief section to lift, is returned as it is.
 *
 * @param {Object} schema - a normalized data schema
 * @param {Object} record
 * @returns {Object}
 */
export function toDeliveredRecord(schema, record) {
  const layout = recordLayout(schema)
  if (!layout || layout.flat || !layout.brief || !isPlainObject(record)) return record
  const brief = record[layout.brief]
  if (!isPlainObject(brief)) return record
  const own = {}
  const sections = {}
  const names = new Set(layout.sections.map(([n]) => n))
  for (const [key, value] of Object.entries(record)) {
    if (key === layout.brief) continue
    if (names.has(key)) sections[key] = value
    else own[key] = value
  }
  return { ...own, ...brief, ...sections }
}

// The name the `fields:` shorthand's one section takes where a record is stored and answered —
// `brief` (ruled 2026-09-22 [Diego]; `@uniweb/build`'s lowering, `SHORTHAND_SECTION`, names it).
const SHORTHAND_SECTION = 'brief'

// The name of the section a schema's brief is — the shorthand's `brief`, a flat schema's one
// section, else the section marked `brief: true` (or the first single one). Null with none.
function briefNameOf(schema, layout) {
  if (schema.fields) return SHORTHAND_SECTION
  if (layout.flat) return layout.sections[0][0]
  return layout.brief
}

/**
 * The field map of a BRIEF as a component receives it (ruled 2026-09-27 [Diego]) — the brief
 * section's fields at the top, its child sections as fields beside them; a flat schema's fields as
 * they are. A schema with no brief is answered whole, so its brief is its whole record
 * (`wholeFieldMap`). A static build reads it to build each brief of a list. ⛔ Until 2026-10-05 the
 * runtime filled a key's field defaults from it when its component expects briefs.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Object|null}
 */
export function briefFieldMap(schema) {
  const layout = recordLayout(schema)
  if (!layout) return null
  if (schema.fields) return schema.fields
  const name = briefNameOf(schema, layout)
  const brief = name ? layout.sections.find(([n]) => n === name)?.[1] : null
  if (!brief) return wholeFieldMap(schema)
  const out = sectionFieldMap(brief)
  return Object.keys(out).length ? out : null
}

/**
 * The field map of a WHOLE record — the record as stored (ruled 2026-09-27 [Diego]): one field per
 * top-level section, under its name, the brief included — an object for a single section, a list
 * for a `many` one. The `fields:` shorthand's one section is `brief`. ⛔ Until 2026-10-05 the runtime
 * filled a key's field defaults from it when its component declared whole records (then `'@x/y/*'`;
 * `whole: true` since 2026-10-07).
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Object|null}
 */
export function wholeFieldMap(schema) {
  const layout = recordLayout(schema)
  if (!layout) return null
  if (schema.fields) return { [SHORTHAND_SECTION]: { type: 'object', fields: schema.fields } }
  const out = Object.fromEntries(layout.sections.map(([name, section]) => [name, sectionAsField(section)]))
  return Object.keys(out).length ? out : null
}

/**
 * A record as its FILE holds it → the record AS STORED: each top-level section under its name
 * beside the record's own `$` keys — what a records service answers for `whole: true`, and what a
 * static build writes to a record's own file. A flat file's fields go under its one section
 * (`brief` for the `fields:` shorthand); a file by section is stored already, less what no section
 * declares. The record's own keys that are not `$` keys (`slug`, `draft`) are not part of it.
 *
 * @param {Object} schema - a normalized data schema
 * @param {Object} record - the record as its file holds it
 * @returns {Object}
 */
export function toStoredRecord(schema, record) {
  const layout = recordLayout(schema)
  if (!layout || !isPlainObject(record)) return record
  const own = {}
  const rest = {}
  for (const [key, value] of Object.entries(record)) {
    if (key.startsWith('$')) own[key] = value
    else if (!RECORD_OWN_KEYS.has(key)) rest[key] = value
  }
  if (schema.fields || layout.flat) return { ...own, [briefNameOf(schema, layout)]: rest }
  const out = { ...own }
  for (const [name] of layout.sections) if (rest[name] !== undefined) out[name] = rest[name]
  return out
}

/**
 * Where a query's PATH reads a record AS STORED — the records service's rule (ruled 2026-09-27
 * [Diego]): a bare field is the brief's; a dotted path whose first step
 * names a top-level section is that section's; one whose first step names none is the brief's — a
 * field of it, or a section nested in it. So where a section shares a brief field's name, `details`
 * is the brief's field and `details.pages` the section's, and `brief.details` names the field
 * through the brief section's own name. A `$` key is the record's own; a schema with no brief
 * reads a path as written.
 *
 * @param {Object} schema - a normalized data schema
 * @param {string} path - a `where` key or a `sort` field
 * @returns {string} the path in the stored record
 */
export function storedPath(schema, path) {
  if (typeof path !== 'string' || path === '' || path.startsWith('$')) return path
  const layout = recordLayout(schema)
  const brief = layout ? briefNameOf(schema, layout) : null
  if (!brief) return path
  const dot = path.indexOf('.')
  if (dot !== -1) {
    const first = path.slice(0, dot)
    const sections = schema.fields ? [SHORTHAND_SECTION] : layout.sections.map(([name]) => name)
    if (sections.includes(first)) return path
  }
  return `${brief}.${path}`
}

/**
 * A record AS STORED → the MERGED view: the brief's fields at the top and every other section under
 * its name (`toDeliveredRecord`'s shape) — what a static build's record translation walks
 * (`@uniweb/build`'s `i18n/records.js`). ⚠️ Internal to a build — a component never receives it, and
 * a query is evaluated over the stored record (`storedPath`) — and lossy exactly where a brief field
 * shares a sibling section's name, which is why nothing is delivered in it.
 *
 * @param {Object} schema - a normalized data schema
 * @param {Object} stored
 * @returns {Object}
 */
export function mergedFromStored(schema, stored) {
  const layout = recordLayout(schema)
  if (!layout || !isPlainObject(stored)) return stored
  const name = briefNameOf(schema, layout)
  if (!name) return stored
  const own = {}
  const sections = {}
  for (const [key, value] of Object.entries(stored)) {
    if (key === name) continue
    if (key.startsWith('$')) own[key] = value
    else sections[key] = value
  }
  return { ...own, ...(isPlainObject(stored[name]) ? stored[name] : {}), ...sections }
}

/**
 * The MERGED view → the record AS STORED (`mergedFromStored`, backwards): the brief section's
 * declared fields gathered under its name, every other declared section under its own, the `$`
 * keys beside them, anything else left out.
 *
 * @param {Object} schema - a normalized data schema
 * @param {Object} merged
 * @returns {Object}
 */
export function storedFromMerged(schema, merged) {
  const layout = recordLayout(schema)
  if (!layout || !isPlainObject(merged)) return merged
  const name = briefNameOf(schema, layout)
  if (!name) return merged
  const briefDef = schema.fields ? { fields: schema.fields } : layout.sections.find(([n]) => n === name)?.[1]
  const briefKeys = new Set(Object.keys(briefDef ? sectionFieldMap(briefDef) : {}))
  const sectionNames = new Set(layout.sections.map(([n]) => n).filter((n) => n !== name))
  const own = {}
  const brief = {}
  const sections = {}
  for (const [key, value] of Object.entries(merged)) {
    if (key.startsWith('$')) own[key] = value
    else if (sectionNames.has(key)) sections[key] = value
    else if (briefKeys.has(key)) brief[key] = value
  }
  return { ...own, [name]: brief, ...sections }
}

/**
 * The schema's content body field — the one a markdown record's body fills: a markup
 * `text` field (`format: markdown`) or a `format: richtext` json field, declared
 * directly on a top-level single section (the brief or another). `section` is where the
 * field sits in the DELIVERED record: null when at the top (a flat schema, or the
 * brief), else the section's name. `fileSection` is where it sits in the record's FILE:
 * null when the file is flat, else the section's name — the brief's included. Null when
 * the schema declares none.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {{ section: string|null, fileSection: string|null, key: string, field: Object }|null}
 */
export function contentBodyField(schema) {
  const layout = recordLayout(schema)
  if (!layout) return null
  const find = (fields) => Object.entries(fields || {}).find(([, f]) => isContentBody(f))
  if (schema.fields) {
    const hit = find(schema.fields)
    return hit ? { section: null, fileSection: null, key: hit[0], field: hit[1] } : null
  }
  for (const [name, section] of layout.sections) {
    if (section.kind === 'multi') continue
    const hit = find(section.fields)
    if (hit) {
      return {
        section: layout.flat || name === layout.brief ? null : name,
        fileSection: layout.flat ? null : name,
        key: hit[0],
        field: hit[1],
      }
    }
  }
  return null
}

const isContentBody = (f) =>
  !!f && typeof f === 'object' &&
  ((f.type === 'text' && f.format === 'markdown') ||
    (f.type === 'json' && f.format === 'richtext'))

/**
 * Every reference a record holds — a `ref` field, or each element of a list of them, at
 * any depth — with its path, the data schema it points at (as the schema names it,
 * `@/speaker`) and the value written there. Read as the record's FILE holds it (flat, or
 * by section); `delivered: true` reads it as a component receives it.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record
 * @param {{ delivered?: boolean }} [opts]
 * @returns {Array<{ path: string, ref: string, value: * }>}
 */
export function referencesOf(schema, record, { delivered = false } = {}) {
  const out = []
  mapRefs(recordFieldMap(schema, delivered), record, '', (value, at) => {
    out.push({ path: at.path, ref: at.ref, value })
    return value
  })
  return out
}

/**
 * The record with each reference replaced by `fn(value, { path, ref })` — a list of them
 * element by element, an element `fn` answers `undefined` for left out. The record
 * itself is not changed: only what holds a changed reference is copied.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} record
 * @param {(value: *, at: { path: string, ref: string }) => *} fn
 * @param {{ delivered?: boolean }} [opts] - as `referencesOf`
 * @returns {*}
 */
export function mapReferences(schema, record, fn, { delivered = false } = {}) {
  return mapRefs(recordFieldMap(schema, delivered), record, '', fn)
}

// The field map one record is read by: as delivered (`deliveredFields`), or as its file
// holds it — the one section's fields when flat, else each section as one field.
function recordFieldMap(schema, delivered) {
  if (delivered) return deliveredFields(schema)
  const layout = recordLayout(schema)
  if (!layout) return null
  if (schema.fields) return schema.fields
  if (layout.flat) return sectionFieldMap(layout.sections[0][1])
  return Object.fromEntries(layout.sections.map(([name, section]) => [name, sectionAsField(section)]))
}

function mapRefs(fields, value, prefix, fn) {
  if (!fields || !isPlainObject(value)) return value
  let out = value
  const set = (key, v) => {
    if (out === value) out = { ...value }
    if (v === undefined) delete out[key]
    else out[key] = v
  }
  for (const [key, def] of Object.entries(fields)) {
    const v = value[key]
    if (v == null || !def || typeof def !== 'object') continue
    const path = prefix ? `${prefix}.${key}` : key
    if (def.type === 'ref') {
      const next = fn(v, { path, ref: def.ref })
      if (next !== v) set(key, next)
    } else if (def.type === 'array' && def.items?.type === 'ref' && Array.isArray(v)) {
      const next = v.map((x, i) => fn(x, { path: `${path}[${i}]`, ref: def.items.ref }))
      if (next.some((x, i) => x !== v[i])) set(key, next.filter((x) => x !== undefined))
    } else if (def.type === 'object' && def.fields) {
      const next = mapRefs(def.fields, v, path, fn)
      if (next !== v) set(key, next)
    } else if (def.type === 'array' && def.items?.type === 'object' && def.items.fields && Array.isArray(v)) {
      const next = v.map((x, i) => mapRefs(def.items.fields, x, `${path}[${i}]`, fn))
      if (next.some((x, i) => x !== v[i])) set(key, next)
    }
  }
  return out
}

// A section's own fields and its child sections, as one field map.
function sectionFieldMap(section) {
  const out = { ...(section.fields || {}) }
  for (const [name, child] of Object.entries(section.sections || {})) out[name] = sectionAsField(child)
  return out
}

// A section as the one field it is inside a record. `section: true` marks it: a section
// is present in a record or not at all — a list delivers briefs — so nothing fills an
// absent one from its defaults.
function sectionAsField(section) {
  const record = { type: 'object', fields: sectionFieldMap(section), section: true }
  return section.kind === 'multi' ? { type: 'array', items: record } : record
}

// A section's value in a record written by section. An absent single section is an
// empty record — its `required` fields are still owed; an absent list or binder is
// an empty one.
function validateSection(section, value, path, options = {}) {
  if (section.kind === 'multi') {
    if (value == null) return []
    if (!Array.isArray(value)) {
      return [violation(path, 'type', `expected a list of records, got ${typeName(value)}`)]
    }
    return validateRecords(section, value, path, options)
  }
  if (value != null && !isPlainObject(value)) {
    const expected = section.kind === 'binder' ? 'an object of sections' : 'a record'
    return [violation(path, 'type', `expected ${expected}, got ${typeName(value)}`)]
  }
  if (section.kind === 'binder') {
    const out = []
    for (const [name, child] of Object.entries(section.sections || {})) {
      out.push(...validateSection(child, value?.[name], `${path}.${name}`, options))
    }
    return out
  }
  return validateSectionRecord(section, value || {}, path, options)
}

// One record of a section: its own fields, and each child section under its key —
// "a nested section is an inline field on the parent's records"
// (docs/reference/entity-content.md).
function validateSectionRecord(section, record, path, options = {}) {
  const out = validateFields(section.fields || {}, record, path, options)
  for (const [name, child] of Object.entries(section.sections || {})) {
    out.push(...validateSection(child, isPlainObject(record) ? record[name] : undefined, `${path}.${name}`, options))
  }
  return out
}

/**
 * The section whose records ARE the whole value — i.e. the schema's root is a
 * LIST, not a record.
 *
 * `@std/nav` is the shape: one `many` section, no singles, no brief, and the
 * authored content is a bare array of items. `@std/form` is the same shape once a
 * form's title and description move out of the data block and into the section's
 * markdown, where they belong.
 *
 * Requires EXACTLY ONE section, and that it be `multi`. Two multi sections and no
 * singles would leave "which one is the value?" unanswerable, so it is not a
 * root-list — better to check nothing than to guess.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Object|null} the section, or null when the root is not a list
 */
export function rootListSection(schema) {
  if (!schema || typeof schema !== 'object' || !schema.sections) return null
  const entries = Object.entries(schema.sections)
  if (entries.length !== 1) return null
  const section = entries[0][1]
  return section && section.kind === 'multi' && section.fields ? section : null
}

/**
 * Validate a value against a schema's root — a list schema's list, or ONE record.
 *
 * It dispatches on the schema's root shape:
 *
 *   root is a LIST    → the value is an array of that section's records
 *   root is a RECORD  → the value is one record (`validateItem`)
 *
 * ⚠️ For the value a `data:` key HOLDS, call `validateKeyValue`, which reads the key's declaration
 * too: a key typed by a record schema holds a LIST of its records unless it is declared
 * `single: true` (ruled 2026-10-07 [Diego]), so the root alone does not say how many there are.
 * ⛔ Until 2026-10-07 this was called for every tagged data block, and a block under a list key had
 * to hold one record.
 *
 * WHY THIS IS NOT `validateItem`. That one takes ONE delivered RECORD — for a
 * list-rooted schema, one entity, the list under its section's key. This takes the VALUE
 * a key receives, which for a list-rooted schema is the bare array. So a caller holding a
 * list of items — a query's records — passes the whole list here, never each element to
 * `validateItem`: that would treat each as an entity of the list schema, which is the
 * opposite of what it says. Two questions, two functions.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} value - the whole bound value
 * @returns {Array<{ field: string, rule: string, message: string }>}
 */
export function validateBound(schema, value) {
  const list = rootListSection(schema)
  if (list) {
    if (!Array.isArray(value)) {
      return [violation('', 'type', `expected a list of records, got ${typeName(value)}`)]
    }
    return validateRecords(list, value, '')
  }
  return validateItem(schema, value)
}

/**
 * ⭐ THE VALUE A `data:` KEY HOLDS, checked as the key declares it — how many records, and how much
 * of each (ruled 2026-10-07 [Diego]):
 *
 *   a list schema (`@std/nav`)      its list — the key takes no flag (`validateBound`)
 *   a record schema                 a LIST of its records, or ONE with `single: true`
 *   …each record                    its brief (`validateItem`), or as stored with `whole: true`
 *                                   (`validateStoredRecord`)
 *
 * What a tagged data block is checked by — the build's `validate`, a push, and an editor holding a
 * block — so one rule says what a block under a key must hold.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} value - the key's whole value
 * @param {{ single?: boolean, whole?: boolean }} [declaration] - the key's flags
 * @returns {Array<{ field: string, rule: string, message: string }>}
 */
export function validateKeyValue(schema, value, { single = false, whole = false } = {}) {
  if (rootListSection(schema)) return validateBound(schema, value)
  const record = whole ? validateStoredRecord : validateItem
  if (single) {
    if (Array.isArray(value)) {
      return [violation('', 'type', 'expected one record — the key is declared `single: true` — got a list')]
    }
    return record(schema, value)
  }
  if (!Array.isArray(value)) {
    return [violation('', 'type', `expected a list of records, got ${typeName(value)} — a key that holds one record is declared \`single: true\``)]
  }
  const out = []
  value.forEach((item, i) => {
    for (const finding of record(schema, item)) {
      out.push({ ...finding, field: finding.field ? `[${i}].${finding.field}` : `[${i}]` })
    }
  })
  return out
}

/**
 * Validate one record AS STORED — what a key declared `whole: true` receives: each top-level section
 * under its own name, the brief's included (`toStoredRecord`; ruled 2026-09-27 [Diego]). The brief
 * is checked always, since its `required` fields are owed; any other section only when the record
 * holds it, as `validateItem` checks a brief's.
 *
 * @param {Object} schema - a normalized data schema
 * @param {*} item - the record as stored
 * @returns {Array<{ field: string, rule: string, message: string }>}
 */
export function validateStoredRecord(schema, item) {
  const layout = recordLayout(schema)
  if (!layout) return []
  const record = isPlainObject(item) ? item : {}
  if (schema.fields) return validateFields(schema.fields, record[SHORTHAND_SECTION], SHORTHAND_SECTION)
  const brief = briefNameOf(schema, layout)
  const out = []
  for (const [name, section] of layout.sections) {
    if (name !== brief && record[name] == null) continue
    out.push(...validateSection(section, record[name], name))
  }
  return out
}

/**
 * The key a `tree` section's records nest under.
 *
 * A self-nesting section declares no parent/child field — the link is internal to
 * the registry (`parent_item_id`) — so on the authoring side the recursion is a
 * reserved key on each record, and this is it. The convention is stated in
 * `@std/nav`, which is the shape's original user; naming it here rather than
 * inlining the string is what lets the checker walk it.
 */
const TREE_CHILDREN_KEY = 'children'

/**
 * Check a list of records against a section, descending into a `tree` section's
 * children.
 *
 * The descent is the point. `tree: true` says the records nest under each other,
 * and until this existed the checker walked only the top level — so a nav two
 * levels deep had its whole second level unverified, and `tree` bought the wire
 * shape while buying nothing from validation. A finding names its full path
 * (`[1].children[0].label`) because "a label is missing" is unactionable on a
 * menu with thirty entries.
 *
 * Only a `nestable` section recurses. On any other section a `children` key is
 * just an undeclared field, and undeclared fields are ignored — the same
 * tolerance every other record gets.
 */
function validateRecords(section, records, prefix, options = {}) {
  const out = []
  records.forEach((record, i) => {
    const path = `${prefix}[${i}]`
    out.push(...validateSectionRecord(section, record, path, options))

    if (!section.nestable || !isPlainObject(record)) return
    const children = record[TREE_CHILDREN_KEY]
    if (children === undefined || children === null) return

    const childPath = `${path}.${TREE_CHILDREN_KEY}`
    if (!Array.isArray(children)) {
      out.push(violation(childPath, 'type', `expected array, got ${typeName(children)}`))
      return
    }
    out.push(...validateRecords(section, children, childPath, options))
  })
  return out
}

/**
 * Whether ONE ENTITY of a normalized schema can be checked from a file: any schema
 * that declares fields or sections (`validateItem`) — a list-rooted one included,
 * whose entity is written by section.
 *
 * ⛔ Until 2026-09-24 this was `!!schema.fields`, and `@uniweb/build` deferred every
 * sections-form schema on it — "rich", even one holding nothing but a brief. The same
 * day it still answered "no" for a list-rooted schema; there was never a reason to.
 */
export function isStaticallyCheckable(schema) {
  if (!schema || typeof schema !== 'object') return false
  return !!(schema.fields || schema.sections)
}

/**
 * The field names a record's LEAN shape carries — the fields of the section
 * marked `brief: true`.
 *
 * ⭐ A brief is a data schema stating what its own summary is: the card, the row,
 * the thing a list shows. Paired with `flatRecordFields` (everything a flat record
 * can carry) it answers "which fields belong only on the focused record?" without
 * a site listing them by hand per collection, in build config, with nothing
 * checking the list against the shape it describes.
 *
 * `format.js` guarantees at most one brief section and that it is single, so
 * there is nothing to disambiguate here.
 *
 * Returns null — "this schema states no lean shape" — when there is no brief.
 * ⛔ Null is NOT an empty set. An empty set would say the lean shape is nothing,
 * and a caller stripping to it empties every record. A root list (`@std/nav`) is
 * the ordinary case for null, and the right response is to leave records whole.
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Set<string>|null} the brief's field names, or null when none
 */
export function briefFields(schema) {
  if (!schema || typeof schema !== 'object' || !schema.sections) return null
  for (const section of Object.values(schema.sections)) {
    if (!section || section.brief !== true) continue
    const names = Object.keys(section.fields || {})
    return names.length ? new Set(names) : null
  }
  return null
}


/**
 * ⛔ THE RETIRED FLAT FORM, for a schema of several sections (2026-09-22 [Diego]). A
 * record file is flat only when its schema has one top-level section holding one
 * record; every other is written by section (`recordLayout`, `validateRecordFile`), and
 * a component receives the brief's fields at the top (`deliveredFields`). Kept, and still
 * exported, because it names that form's surface exactly — nothing in this package or
 * the build reads it any more.
 *
 * The field map ONE FLAT RECORD is checked against — the surface a single source
 * file (a `.md` with frontmatter, a `.yml`, one `.json` object) can populate.
 *
 *   fields-form    → the field map as declared
 *   sections-form  → the union of every SINGLE section's fields, in declared
 *                    order, first occurrence winning a name collision
 *
 * The sections rule is not invented here: it is the convention
 * `recordsToEntities` implements when it turns a site's record files into
 * entities (`@uniweb/build`, `src/uwx/records.js`) — "a record
 * maps to the Model's SINGLE sections in declared order — the brief (the card)
 * plus any sibling single sections". `multi` sections are skipped there as they
 * are here, because both functions describe the same FLAT-RECORD shape: one file
 * whose frontmatter keys are field names.
 *
 * ⛔ TWO CORRECTIONS, because this paragraph carried both and one of them had
 * been relied on:
 *
 * 1. It used to add "with field names unique across a Model's sections". That is
 *    FALSE, and it was never the design: sections are namespaces for groups of
 *    fields, so two of them may declare the same field name. A flat record is
 *    what cannot tell them apart — where a name is
 *    declared in two sections the mapper writes the same value into both, each
 *    encoded per its own field's type. The merge below inherits the ambiguity and
 *    keeps the first occurrence, which is a choice, not a guarantee.
 *
 * 2. It used to say repeating items "cannot be expressed by one flat record".
 *    True of a flat record and misleading as a statement about records, which
 *    need not be flat: a Model whose only section is `many` is a supported shape
 *    whose content is a bare array — see `rootListSection` above, and `@std/nav`.
 *    `flatRecordFields` returns null for exactly those, which is the honest
 *    answer to "what is this schema's flat surface?", not a limitation of theirs.
 *
 * `isStaticallyCheckable` admits every schema a record can be checked against —
 * ⛔ it used to answer "no" for every sections-form schema, deferring them, and
 * this comment called that deliberate (until 2026-09-24).
 *
 * @param {Object} schema - a normalized data schema
 * @returns {Object|null} a field map, or null when the schema declares no
 *   flat-record surface at all (e.g. `@std/nav`, whose only section is a list)
 */
export function flatRecordFields(schema) {
  if (!schema || typeof schema !== 'object') return null
  if (schema.fields) return schema.fields
  if (!schema.sections) return null

  const out = {}
  for (const section of Object.values(schema.sections)) {
    if (!section || section.kind === 'multi') continue
    for (const [name, def] of Object.entries(section.fields || {})) {
      if (!(name in out)) out[name] = def
    }
  }
  return Object.keys(out).length ? out : null
}

/** A rich-text field: `json` with `format: richtext`, or the friendly `richtext`. */
const isRichText = (def) => def?.type === 'richtext' || (def?.type === 'json' && def?.format === 'richtext')

function validateFields(fields, obj, prefix, options = {}) {
  const out = []
  const record = isPlainObject(obj) ? obj : {}
  for (const [name, rawDef] of Object.entries(fields)) {
    const def = asFieldDef(rawDef)
    const path = prefix ? `${prefix}.${name}` : name
    const has = Object.prototype.hasOwnProperty.call(record, name) && record[name] != null

    // required — a promised field with no value. Don't flag a merely-absent
    // optional field: the runtime fills it from `default` (or leaves it unset).
    if (def.required === true && !has) {
      out.push(violation(path, 'required', `missing required field '${path}'`))
      continue
    }
    if (!has) continue

    out.push(...validateValue(def, record[name], path, options))
  }
  return out
}

function validateValue(def, value, path, options = {}) {
  const out = []
  const kind = def.type

  // ref / options — a reference into the entity graph (entity_ref / item_ref). Its
  // target is not checked here: a record file names it by handle, which only a
  // project's records can answer (`referencesOf`, which `uniweb validate` reads), and
  // a delivered one arrives hydrated by whoever delivered it. `required` already ran
  // in validateFields; presence is all this asserts.
  if (kind === 'ref' || def.options !== undefined) return out

  // enum (inline picklist) — the value must be one of the allowed set. Mirrors
  // the runtime, which checks enum membership regardless of the base type, so a
  // wrong-type-and-wrong-value lands as one clear enum finding (not two).
  // ⛔ By VALUE: an entry written `{ value, label }` allows its `value` (`enumValues`). Until
  // 2026-09-26 the entry itself was compared, so every value of such an enum was rejected — and a
  // push, which gates on this check, refused every record holding one.
  if (Array.isArray(def.enum)) {
    const allowed = enumValues(def.enum)
    if (!allowed.includes(value)) {
      out.push(violation(path, 'enum', `${fmt(value)} is not one of [${allowed.map(fmt).join(', ')}]`))
    }
    return out
  }

  if (kind === 'object') {
    if (!isPlainObject(value)) {
      out.push(violation(path, 'type', `expected object, got ${typeName(value)}`))
    } else if (def.fields) {
      out.push(...validateFields(def.fields, value, path, options))
    }
    return out
  }

  if (kind === 'array') {
    if (!Array.isArray(value)) {
      out.push(violation(path, 'type', `expected array, got ${typeName(value)}`))
    } else if (def.items !== undefined) {
      const itemDef = asFieldDef(def.items)
      value.forEach((el, i) => out.push(...validateValue(itemDef, el, `${path}[${i}]`, options)))
    }
    return out
  }

  // scalar kind
  if (!isKind(kind, value)) {
    // A date is text at every precision; a YAML file reads an unquoted `2024` as a number,
    // which a registry refuses ("must be a string").
    if ((kind === 'date' || kind === 'datetime') && typeof value === 'number') {
      out.push(violation(path, 'type', `${fmt(value)} is a number — a date is written as text: '${value}'`))
      return out
    }
    out.push(violation(path, 'type', `expected ${kind}, got ${typeName(value)}`))
    return out
  }

  // date / datetime — the value is the string as written (the build's YAML resolves
  // no timestamps), and it must be one a backend stores: a date at the precision its
  // field declares — a real `YYYY-MM-DD` day (`2024-5-3` too, which a registry stores in
  // full), or with `format: year-month` a month `YYYY-MM`, with `format: year` a year `YYYY`
  // (since 2026-10-15), with `format: partial` any of the three (since 2026-12-12) — and for a
  // datetime an instant, as RFC 3339 writes one (`isIsoDateTime`).
  // ⛔ Until 2026-09-24 any string passed — `joined: March 2021` included, which a backend
  // refuses ("is not a valid date").
  if (kind === 'date') {
    const precision = DATE_PRECISION[def.format] ?? DATE_PRECISION.day
    // A Date object is a day, whatever precision the field declares.
    const fits = value instanceof Date ? precision.takesDay : precision.test(value)
    if (!fits) {
      out.push(violation(path, 'format', `${fmt(value)} is not ${precision.what} (${precision.shape})`))
      return out
    }
  }
  if (typeof value === 'string' && kind === 'datetime' && !isIsoDateTime(value)) {
    out.push(violation(path, 'format', notADateTime(value)))
    return out
  }

  // format — the ones checked against a value: email, url, currency. `markdown`,
  // `richtext`, `scene` and `icon` say what a value is, and a registry checks none of them,
  // so neither does this: a registry holds an icon field's value as written, an icon name
  // or not, and refusing one here would refuse a push of what a pull wrote back.
  if (typeof value === 'string') {
    if (def.format === 'email' && !isEmailish(value)) {
      out.push(violation(path, 'format', `${fmt(value)} is not a valid email`))
    } else if (def.format === 'url' && value !== '' && storedUrl(value) === null) {
      out.push(violation(path, 'format', webAddress(value) === null
        ? `${fmt(value)} is not a web address — write http:// or https:// and a host, as in 'https://example.com/about'`
        : `${fmt(value)} is not an address a browser can open — its host or its port is not valid`))
    } else if (def.format === 'currency' && !/^[A-Z]{3}$/.test(value)) {
      out.push(violation(path, 'format', `${fmt(value)} is not a currency code (ISO 4217, like 'CAD')`))
    }
  }

  // A field's `pattern` (./pattern.js), matched against the whole value as a registry stores it —
  // a url with `https://` in front of an address written without a scheme. An empty value is not
  // checked: presence is `required`'s.
  if (typeof value === 'string' && value !== '' && typeof def.pattern === 'string') {
    const stored = def.format === 'url' ? storedUrl(value) : value
    if (stored !== null && !matchesPattern(def.pattern, stored)) {
      out.push(violation(path, 'pattern', `${fmt(value)} does not match the pattern ${fmt(def.pattern)}`))
    }
  }

  // A field's rules (`FIELD_RULES` in ./format.js) — what a registry checks on every write.
  // `max_length` counts characters, as a registry does: code points, not UTF-16 units.
  if (typeof value === 'string' && !isRichText(def) && def.max_length !== undefined && [...value].length > def.max_length) {
    out.push(violation(path, 'max_length', `${fmt(value)} is ${[...value].length} characters — at most ${def.max_length}`))
  }
  // On a rich text, the characters a reader sees (`./rich-text-length.js`), whether the value is a
  // document or, in a record's file, the markdown a push reads into one — with the reader the caller
  // hands in (`options.readRichText`, content-reader's `markdownToProseMirror`), since this package
  // has no dependencies. Markdown with no reader is not counted.
  if (isRichText(def) && def.max_length !== undefined) {
    const doc = typeof value === 'string' ? options.readRichText?.(value) : value
    const length = isRichTextDocument(doc) ? richTextLength(doc) : null
    if (length !== null && length > def.max_length) {
      out.push(violation(path, 'max_length', `the text is ${length} characters — at most ${def.max_length}`))
    }
  }
  if (typeof value === 'number') {
    if (def.min !== undefined && value < def.min) out.push(violation(path, 'min', `${value} is below ${def.min}`))
    if (def.max !== undefined && value > def.max) out.push(violation(path, 'max', `${value} is above ${def.max}`))
  }
  // A file's type and size can be checked only where the value says them — an asset's
  // `mime` and `size`; a path names neither.
  if (kind === 'file' && isAssetValue(value)) {
    if (Array.isArray(def.mime_types) && typeof value.mime === 'string' && !def.mime_types.some((t) => mimeMatches(t, value.mime))) {
      out.push(violation(path, 'mime_types', `${fmt(value.mime)} is not one of [${def.mime_types.map(fmt).join(', ')}]`))
    }
    if (def.max_size !== undefined && typeof value.size === 'number' && value.size > def.max_size) {
      out.push(violation(path, 'max_size', `${value.size} bytes is above ${def.max_size}`))
    }
  }

  return out
}

/**
 * A value as a registry stores it, which is not always as a file writes it (2026-10-15): a day
 * written short in full (`2024-5-3` → `2024-05-03`), in a field that holds days or any precision
 * (`partial`), and a url with its scheme in small letters, or with `https://` in front of an
 * address written without one (`example.com/cv` → `https://example.com/cv`). Any other value as it
 * is — one a registry refuses included, which `validateItem` reports.
 *
 * @param {Object|string} def - a normalized field definition, or its type
 * @param {*} value - the value as written
 * @returns {*} the value as a registry keeps it
 */
export function storedValue(def, value) {
  const field = asFieldDef(def)
  if (typeof value !== 'string' || value === '') return value
  if (field.type === 'date' && (field.format === undefined || field.format === 'partial')) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value)
    return m && isIsoDate(value) ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : value
  }
  if (field.format === 'url') return storedUrl(value) ?? value
  return value
}

// A date's precision: the day by default, or what its field's `format` declares. `partial` holds
// whichever the author knows: a year, a month or a day, the year always (2026-12-12).
const isYearMonth = (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v)
const isYear = (v) => /^\d{4}$/.test(v)
const DATE_PRECISION = {
  day: { test: (v) => isIsoDate(v), what: 'a date', shape: 'YYYY-MM-DD', takesDay: true },
  'year-month': { test: isYearMonth, what: 'a month', shape: 'YYYY-MM' },
  year: { test: isYear, what: 'a year', shape: 'YYYY' },
  partial: {
    test: (v) => isYear(v) || isYearMonth(v) || isIsoDate(v),
    what: 'a year, a month or a day',
    shape: 'YYYY, YYYY-MM or YYYY-MM-DD',
    takesDay: true,
  },
}

// `image/*` matches any image; anything else matches itself, ignoring case.
function mimeMatches(pattern, mime) {
  const [type, sub] = pattern.toLowerCase().split('/')
  const [mType, mSub] = mime.toLowerCase().split('/')
  return type === mType && (sub === '*' || sub === mSub)
}

// Scalar kinds this checker knows how to verify. Kept in lockstep with the
// normalizer's SCALAR_KINDS by the coverage guard at the bottom of this file —
// adding a kind to the shared vocabulary without teaching the checker throws at
// module load, rather than silently passing everything via the default branch.
const KNOWN_SCALAR_KINDS = new Set([
  'string', 'text', 'file',
  'int', 'decimal', 'bool', 'date', 'datetime', 'json',
])

/**
 * Does a value match a canonical scalar kind?
 */
function isKind(kind, value) {
  switch (kind) {
    case 'string':
    case 'text':
      return typeof value === 'string'
    case 'file':
      // A path or URL — or an ASSET, `{ url, … }`: what a file record holds (`@uniweb/file`), the
      // one form that carries an uploaded asset's identity beside its URL (2026-09-28).
      return typeof value === 'string' || isAssetValue(value)
    case 'int':
      return typeof value === 'number' && Number.isInteger(value)
    case 'decimal':
      return typeof value === 'number' && Number.isFinite(value)
    case 'bool':
      return typeof value === 'boolean'
    case 'date':
    case 'datetime':
      // YAML parses bare dates to Date objects; JSON carries them as strings.
      return typeof value === 'string' || value instanceof Date
    case 'json':
      return true // structured / untyped — no scalar constraint
    default:
      return true // unknown kind → forward-compatible, not a violation
  }
}

// A calendar day, `YYYY-MM-DD` — and a real one: `2026-02-30` is not. A month or a day written
// short is a day too: a registry stores `2024-5-3` as `2024-05-03` (since 2026-10-15), and this
// refused it until then.
function isIsoDate(v) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const day = new Date(Date.UTC(y, mo - 1, d))
  return day.getUTCFullYear() === y && day.getUTCMonth() === mo - 1 && day.getUTCDate() === d
}

// ⭐ AN INSTANT, AS RFC 3339 WRITES ONE: a day, `T`, the time to the second (a fraction may
// follow), and its offset from UTC, `Z` or `±HH:MM` — `2027-02-28T17:00:00-05:00`. One rule
// for a site on any host [Diego, 2026-12-09: "we surely want one rule for static hosts and
// Uniweb hosting alike … we want to make sure that static sites can become hosted sites
// easily"], and it is the one a backend stores by: measured on a local engine on 2026-12-09,
// it refused `…T17:00:00` (no offset), `…T17:00Z` and `…T17:00-05:00` (no seconds) and
// `…T17:00:00-0500` (an offset without its colon), and took a small `t` or a space for the
// `T`, a small `z`, a fraction of a second and a leap second (`:60`). So this takes those
// too: a value the backend holds comes back on a pull, and a push must take it again.
// ⛔ Until 2026-12-09 this took a day and a time, its seconds and offset optional, so
// `uniweb validate` and a push's own check passed what the backend then refused, after the
// push had sent the site's pages.
function isIsoDateTime(v) {
  const m = /^(\d{4}-\d{2}-\d{2})[Tt ](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:[Zz]|[+-](\d{2}):(\d{2}))$/.exec(v)
  if (!m || !isIsoDate(m[1])) return false
  const [h, min, s] = [m[2], m[3], m[4]].map(Number)
  if (h > 23 || min > 59 || s > 60) return false
  return m[5] === undefined || (Number(m[5]) < 24 && Number(m[6]) < 60)
}

// What a value that is nearly a datetime should be, so the author is told what to write: its
// seconds, a `T`, or the colon in its offset are added; an offset it lacks is the author's to
// give, since only they know where the time is.
function notADateTime(v) {
  const m = /^(\d{4}-\d{2}-\d{2})[Tt ](\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?(?:([Zz])|([+-]\d{2}):?(\d{2}))?$/.exec(v)
  const time = m && `${m[1]}T${m[2]}${m[3] ?? ':00'}`
  if (m && (m[4] || m[5])) {
    const fixed = `${time}${m[4] ? 'Z' : `${m[5]}:${m[6]}`}`
    if (isIsoDateTime(fixed)) return `${fmt(v)} is to be written '${fixed}' (RFC 3339: a time to the second, and its offset from UTC)`
  } else if (m && isIsoDateTime(`${time}Z`)) {
    return `${fmt(v)} has no offset from UTC: write it '${time}' and the offset where it happens, such as '${time}-05:00', or '${time}Z' for UTC`
  }
  return `${fmt(v)} is not a date and time (RFC 3339: YYYY-MM-DDTHH:MM:SS and its offset from UTC, such as 2027-02-28T17:00:00-05:00)`
}

// A lenient email check — strict enough to catch garbage, loose enough not to flag
// the shapes authors legitimately write. The north star is no false positives.
function isEmailish(v) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim())
}

// ⭐ A WEB ADDRESS, as a registry stores one [ruled 2026-10-15: "Build it with `https://`, and
// limit the schemes"]: `http://` or `https://`, the scheme in any case and stored in small
// letters, then anything without a space; or an address written without a scheme that starts
// with a host name, stored with `https://` in front and the host as written — `example.com`,
// `www.example.com/cv`, `bücher.de`, `example.com:8080/a`, `//example.com/x`. A host name is two
// or more labels between dots, each of letters, digits and `-` in any script but starting and
// ending with no `-`, the last holding a letter; then optionally `:` and a port; then the end,
// `/`, `?` or `#`. Anything else is null: another scheme (`ftp:`, `mailto:`, `javascript:`), a
// path (`/about`), and what starts with no host name (`localhost:3000`, `192.168.0.1/x`,
// `a@example.com`). Agrees with a registry's own answers over a corpus of addresses; past it,
// "letters and digits" is read as Unicode's Alphabetic and Numeric.
// ⭐ AND ONE A BROWSER CAN OPEN (since 2026-10-17): the WHATWG URL parser — `URL`, the same in every
// browser and in Node — accepts the address as stored, so a port above 65535 or not a number, an
// unclosed `[`, a character no host may hold, an empty host, a host ending in a number
// (`example.123`) and an IPv4 address out of range (`1.2.3.999`) are refused, with a scheme or
// without. It only narrows: what passes is kept as written, never as the parser would rewrite it.
// ⛔ Until 2026-10-15 a `format: url` value passed as any `scheme://…`, a path or a bare domain —
// lenient for static sites — so a value `uniweb validate` passed could be refused on a push.
const LABEL = String.raw`[\p{Alphabetic}\p{N}](?:[\p{Alphabetic}\p{N}-]*[\p{Alphabetic}\p{N}])?`
const HOST_START = new RegExp(String.raw`^(?:${LABEL}\.)+(?=[\p{Alphabetic}\p{N}-]*\p{Alphabetic})${LABEL}(?::\d+)?(?:[/?#]|$)`, 'u')
function storedUrl(v) {
  const stored = webAddress(v)
  return stored !== null && opensInBrowser(stored) ? stored : null
}

// The address as a registry would store it — `http://` or `https://`, or a host name with
// `https://` in front — or null when the value is not one, before the parser is asked.
function webAddress(v) {
  if (typeof v !== 'string' || v === '' || /\s/.test(v)) return null
  const scheme = /^(https?):\/\/./i.exec(v)
  if (scheme) return scheme[1].toLowerCase() + v.slice(scheme[1].length)
  const bare = v.startsWith('//') ? v.slice(2) : v
  return HOST_START.test(bare) ? `https://${bare}` : null
}

function opensInBrowser(address) {
  try {
    new URL(address)
    return true
  } catch {
    return false
  }
}

/** An asset value: an object whose `url` is a string — `{ url, name?, mime?, size?, preview?, assetId?, … }`. */
function isAssetValue(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v) && typeof v.url === 'string' && v.url.length > 0
}

function violation(field, rule, message) {
  return { field, rule, message }
}

function asFieldDef(def) {
  // Normalized schemas always carry objects, but tolerate a bare type string
  // (the authoring shorthand) so callers can validate against either form.
  if (typeof def === 'string') return { type: def }
  return def && typeof def === 'object' ? def : { type: undefined }
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)
}

function typeName(v) {
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'array'
  if (v instanceof Date) return 'date'
  return typeof v
}

function fmt(v) {
  if (typeof v === 'string') return `"${v}"`
  if (v instanceof Date) return v.toISOString()
  return String(v)
}

// Coverage guard — see KNOWN_SCALAR_KINDS. Every scalar kind the normalizer can
// emit must be one this checker handles, so the two never drift apart silently.
for (const kind of SCALAR_KINDS) {
  if (!KNOWN_SCALAR_KINDS.has(kind)) {
    throw new Error(
      `conform: scalar kind '${kind}' is in the schema vocabulary but has ` +
        'no conformance predicate. Add a case to isKind() and KNOWN_SCALAR_KINDS.'
    )
  }
}
