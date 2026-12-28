/**
 * What stands for an entry of each shared type where nothing draws it: the browser's tab, the preview of a
 * link to its page, a search result, `llms.txt`. A type says it (`preview`), or goes by the names such a
 * field usually has: `title` or `name`, `description`, `summary` or `excerpt`, `image`. An entry with no line is then
 * described by the first words of its text, which the build finds (`foundation/entity-previews.js`,
 * @uniweb/build, whose test holds each type's).
 */
import { describe, expect, it } from 'vitest'
import { schemas as academic } from '../src/academic/index.js'
import { briefSection } from '../src/brief.js'
import { validateAndNormalizeSchema } from '../src/format.js'
import { schemas as standard } from '../src/index.js'

const TYPES = Object.entries({ '@std': standard, '@academic': academic }).flatMap(([scope, types]) =>
  Object.entries(types).map(([name, schema]) => [`${scope}/${name}`, validateAndNormalizeSchema(schema, `${scope}/${name}`)])
)

/** `[title, description, picture]` of a type, each its fields in order, `*` before a picture a wide frame would cut. */
function shownBy(schema) {
  const { preview = {} } = schema
  const fields = briefSection(schema)?.fields ?? {}
  const named = (...names) => names.filter((name) => fields[name] && !['markdown', 'richtext'].includes(fields[name].format)).slice(0, 1).join()
  return [
    preview.title?.join(' + ') ?? named('title', 'name'),
    preview.description?.join(', ') ?? named('description', 'summary', 'excerpt'),
    preview.image?.join(', ') ?? (preview.thumbnail ? `*${preview.thumbnail.join(', ')}` : named('image')),
  ]
}

describe('what stands for an entry of each shared type', () => {
  it('⭐ is this', () => {
    expect(Object.fromEntries(TYPES.filter(([, schema]) => schema.linkable !== false).map(([ref, schema]) => [ref, shownBy(schema)]))).toEqual({
      '@std/person': ['name', 'shortBio, bio, role', '*avatar'],
      '@std/article': ['title', 'excerpt', 'image'],
      '@std/issue': ['title', 'summary', '*cover'],
      '@std/event': ['title', 'shortDescription', 'image'],
      '@std/project': ['title', 'summary, tagline', 'image, thumbnail'],
      '@std/opportunity': ['title', 'summary', ''],
      '@std/publication': ['title', '', 'image'],
      '@std/scene': ['name', 'description', ''],
      '@std/service': ['name', 'summary', 'image'],
      '@std/location': ['name', 'summary', 'image'],
      '@std/session': ['name', '', ''],
      '@std/product': ['name', 'summary', 'image'],
      '@std/testimonial': ['name', 'quote', '*avatar'],
      '@std/position': ['title', 'summary', ''],
      '@std/qualification': ['title', '', ''],
      '@std/task': ['title', '', ''],
      '@std/offer': ['title', 'summary', 'image'],
      '@academic/profile': ['first_name + family_name', 'short_bio, position_title', '*photo'],
      '@academic/project': ['title', 'summary', 'cover'],
      '@academic/group': ['name', 'summary', 'photo'],
      '@academic/unit': ['name', '', 'image'],
      '@academic/publication': ['title', '', 'image'],
      '@academic/report': ['name', 'description', ''],
    })
  })

  // A type that gains such a field later is shown by it only once it says so.
  it.each(TYPES)('%s leaves out no line or picture it has', (ref, schema) => {
    if (schema.linkable === false) return
    const fields = Object.entries(briefSection(schema)?.fields ?? {})
    const [title, description, picture] = shownBy(schema)
    expect(title).not.toBe('')
    if (fields.some(([name]) => /^(summary|tagline|short.*)$/i.test(name) && name !== 'short_name')) expect(description).not.toBe('')
    if (fields.some(([, field]) => field.type === 'file' && !field.mime_types)) expect(picture).not.toBe('')
  })
})
