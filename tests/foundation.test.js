import { describe, test, expect } from 'vitest'
import {
  FOUNDATION_SCHEMA_FORMAT,
  normalizeFoundationSchema,
  normalizeData,
  normalizeParams,
  normalizePlaceholders,
  qualifyRef,
  schemaDeclarationOf,
} from '../src/foundation.js'

// A built schema as the build writes it — format 2: `content` and `children` lowered, a
// `'md:<tag>'` key of `data:` lowered to `<tag>: {}`, everything else as written.
const built = () => ({
  _self: { name: '@acme/marketing', version: '1.0.0', schemaFormat: 2, data: { profile: {} } },
  _layouts: { Default: { name: 'Default', data: { menu: '@std/nav' }, params: { sticky: { type: 'boolean' } } } },
  Team: {
    name: 'Team',
    path: 'sections/Team',
    data: { team: '@/member', posts: { schema: '@std/article', whole: true }, lead: { schema: '@/member', single: true } },
  },
  Faq: {
    name: 'Faq',
    path: 'sections/Faq',
    content: [{ key: 'faq', kind: 'concept', label: 'Questions', min: 2 }],
    data: { faq: {} },
  },
  Article: { name: 'Article', path: 'sections/Article', content: [], data: { article: { schema: '@/post' } } },
  Hero: {
    name: 'Hero',
    path: 'sections/Hero',
    params: { variant: { type: 'select', options: ['glass', { value: 'gradient', label: 'Gradient' }] } },
    data: false,
  },
})

describe('normalizeFoundationSchema — format 3', () => {
  const out = normalizeFoundationSchema(built(), { scope: '@acme' })

  test('says it is format 3', () => {
    expect(FOUNDATION_SCHEMA_FORMAT).toBe(3)
    expect(out._self.schemaFormat).toBe(3)
  })

  test('a ref is { kind: schema } — @/x in the FOUNDATION\'s scope, a standard ref as written, both flags written', () => {
    expect(out.Team.data).toEqual({
      team: { kind: 'schema', schema: '@acme/member', single: false, whole: false },
      posts: { kind: 'schema', schema: '@std/article', single: false, whole: true },
      lead: { kind: 'schema', schema: '@acme/member', single: true, whole: false },
    })
    expect(out.Article.data.article).toEqual({ kind: 'schema', schema: '@acme/post', single: false, whole: false })
  })

  test('a value registered before `single` held a list: absent is false, written out', () => {
    const older = { _self: { schemaFormat: 3 }, Team: { name: 'Team', data: { posts: { kind: 'schema', schema: '@std/article', whole: true } } } }
    expect(normalizeFoundationSchema(older).Team.data.posts).toEqual({ kind: 'schema', schema: '@std/article', single: false, whole: true })
  })

  test('the scope is the foundation\'s, whatever it is — never @std by default', () => {
    const other = normalizeFoundationSchema(built(), { scope: 'globex' })
    expect(other.Team.data.team.schema).toBe('@globex/member')
    expect(other.Team.data.posts.schema).toBe('@std/article')
  })

  test('without a scope, @/x stays as written', () => {
    expect(normalizeFoundationSchema(built()).Team.data.team.schema).toBe('@/member')
  })

  test('a concept block\'s key is { kind: concept }; a key with no schema is { kind: untyped }', () => {
    expect(out.Faq.data).toEqual({ faq: { kind: 'concept' } })
    expect(out._self.data).toEqual({ profile: { kind: 'untyped' } })
  })

  test('a component that declares no key has no data, however that was spelled', () => {
    expect('data' in out.Hero).toBe(false)
    const empty = normalizeFoundationSchema({ ...built(), Hero: { name: 'Hero', data: {} } })
    expect('data' in empty.Hero).toBe(false)
  })

  test('a select\'s options are { value, label } — the shorthand says the two are one', () => {
    expect(out.Hero.params.variant.options).toEqual([
      { value: 'glass', label: 'glass' },
      { value: 'gradient', label: 'Gradient' },
    ])
  })

  test('layouts and the foundation\'s own data are normalized as an entry is', () => {
    expect(out._layouts.Default.data).toEqual({ menu: { kind: 'schema', schema: '@std/nav', single: false, whole: false } })
    expect(out._layouts.Default.params).toEqual({ sticky: { type: 'boolean' } })
  })

  test('content as format 2 has it: [] takes no content, absent is unknown', () => {
    expect(out.Article.content).toEqual([])
    expect('content' in out.Team).toBe(false)
  })

  test('is idempotent', () => {
    expect(normalizeFoundationSchema(out, { scope: '@acme' })).toEqual(out)
  })

  test('changes nothing it was given', () => {
    const input = built()
    const copy = JSON.parse(JSON.stringify(input))
    normalizeFoundationSchema(input, { scope: '@acme' })
    expect(input).toEqual(copy)
  })

  test('leaves the keys beside the entries where they are', () => {
    const withSchemas = normalizeFoundationSchema({ ...built(), dataSchemas: { '@/member': { fields: {} } } }, { scope: '@acme' })
    expect(withSchemas.dataSchemas).toEqual({ '@/member': { fields: {} } })
    expect(withSchemas._self.name).toBe('@acme/marketing')
  })
})

describe('an inline data shape — one tagged form each', () => {
  const norm = (value) => normalizeData({ key: value }, { scope: '@acme' }).key

  test('a field map is normalized as a data schema file is: shorthand written out, aliases folded', () => {
    expect(
      norm({
        label: { type: 'string' },
        icon: 'string',
        count: { type: 'number', default: 0 },
        links: { type: 'array', items: { type: 'object', fields: { label: 'string', href: 'url' } } },
      })
    ).toEqual({
      kind: 'fields',
      fields: {
        label: { type: 'string' },
        icon: { type: 'string' },
        count: { type: 'decimal', default: 0 },
        links: {
          type: 'array',
          items: { type: 'object', fields: { label: { type: 'string' }, href: { type: 'string', format: 'url' } } },
        },
      },
    })
  })

  test('a field map written as a whole schema is the same shape', () => {
    expect(norm({ fields: { icon: 'string' } })).toEqual({ kind: 'fields', fields: { icon: { type: 'string' } } })
  })

  test('a Model a field names is qualified too', () => {
    expect(norm({ author: { ref: '@/person' }, topic: { options: '@/topics' } }).fields).toEqual({
      author: { type: 'ref', ref: '@acme/person' },
      topic: { type: 'string', options: '@acme/topics' },
    })
  })

  test('a field map that is not a valid data schema is refused, naming where', () => {
    expect(() =>
      normalizeData({ articles: { content: { type: 'object', default: null } } }, { owner: 'Article' })
    ).toThrow(/Article: data\.articles is an inline field map that is not a valid data schema: object field 'content'/)
  })

  test('a form keeps its fields, options and conditions written out, all the way down', () => {
    expect(
      norm({
        name: 'Side',
        fields: [
          { id: 'for', type: 'select', options: ['scholar', { label: 'News', value: 'news' }] },
          { id: 'dept', type: 'text', condition: { for: 'scholar' } },
          { id: 'head', type: 'text', condition: { for: { $in: ['news'] } } },
          { id: 'place', type: 'nestedObject', fields: [{ id: 'kind', type: 'select', options: ['a'] }] },
        ],
      })
    ).toEqual({
      kind: 'form',
      name: 'Side',
      fields: [
        { id: 'for', type: 'select', options: [{ value: 'scholar', label: 'scholar' }, { label: 'News', value: 'news' }] },
        { id: 'dept', type: 'text', condition: { for: { $eq: 'scholar' } } },
        { id: 'head', type: 'text', condition: { for: { $in: ['news'] } } },
        { id: 'place', type: 'nestedObject', fields: [{ id: 'kind', type: 'select', options: [{ value: 'a', label: 'a' }] }] },
      ],
    })
  })

  test('a composite form is a form', () => {
    expect(norm({ isComposite: true, childSchema: { fields: [{ id: 'n', type: 'select', options: ['x'] }] } })).toEqual({
      kind: 'form',
      isComposite: true,
      childSchema: { fields: [{ id: 'n', type: 'select', options: [{ value: 'x', label: 'x' }] }] },
    })
  })

  // ⭐ The ONE test of what makes a `data:` value a form. `@uniweb/core` carried the same three
  // markers as `isRichSchema` until 2026-10-05, when its last readers went (the runtime stopped
  // filling field defaults) and the editor, its last outside reader, read `kind` instead.
  test('each of the three markers alone makes a form — a fields LIST, isComposite, childSchema', () => {
    expect(norm({ fields: [{ id: 'a', type: 'text' }] }).kind).toBe('form')
    expect(norm({ isComposite: true }).kind).toBe('form')
    expect(norm({ childSchema: { fields: [{ id: 'n', type: 'text' }] } }).kind).toBe('form')
  })

  test('CONTROL — a field map is not a form, keyed or written as a whole schema', () => {
    expect(norm({ label: { type: 'string' }, href: { type: 'string' } }).kind).toBe('fields')
    expect(norm({ name: 'person', fields: { name: { type: 'string' } } }).kind).toBe('fields')
  })

  test('null is untyped; a value that is no schema at all is refused', () => {
    expect(norm(null)).toEqual({ kind: 'untyped' })
    expect(() => normalizeData({ inherit: ['a'] })).toThrow(/data\.inherit is not a schema/)
  })

  test('an unlowered concept key — a format-1 entry — is lowered, the bare declaration winning', () => {
    expect(normalizeData({ 'md:faq': 'Questions [2+]' })).toEqual({ faq: { kind: 'concept' } })
    expect(normalizeData({ 'md:faq': 'Questions', faq: '@/qa' }, { scope: 'acme' })).toEqual({
      faq: { kind: 'schema', schema: '@acme/qa', single: false, whole: false },
    })
  })
})

// ⭐ The grammar of a key typed by a schema — two flags, independent (ruled 2026-10-07 [Diego]).
describe('a key typed by a schema — schemaDeclarationOf', () => {
  test('a ref string is the short form of { schema }: a list of briefs', () => {
    expect(schemaDeclarationOf('@std/article')).toEqual({ schema: '@std/article', single: false, whole: false })
    expect(schemaDeclarationOf({ schema: '@std/article' })).toEqual({ schema: '@std/article', single: false, whole: false })
  })

  test('single and whole are independent — all four combinations', () => {
    const flags = (value) => {
      const { single, whole } = schemaDeclarationOf({ schema: '@std/article', ...value })
      return [single, whole]
    }
    expect(flags({})).toEqual([false, false])
    expect(flags({ single: true })).toEqual([true, false])
    expect(flags({ whole: true })).toEqual([false, true])
    expect(flags({ single: true, whole: true })).toEqual([true, true])
  })

  test('an object whose schema is not a ref is an inline shape, not this — null', () => {
    expect(schemaDeclarationOf({ schema: 'string', title: 'string' })).toBe(null)
    expect(schemaDeclarationOf({ title: 'string' })).toBe(null)
    expect(schemaDeclarationOf({})).toBe(null)
    expect(schemaDeclarationOf(null)).toBe(null)
  })

  test('/* is retired, and the refusal names what to write', () => {
    expect(() => schemaDeclarationOf('@std/article/*')).toThrow(/`\/\*` is retired: write \{ schema: '@std\/article', whole: true \}/)
    expect(() => schemaDeclarationOf({ schema: '@/member/*' })).toThrow(/`\/\*` is retired/)
  })

  test('a property other than schema, single and whole is refused, and so is a flag that is no boolean', () => {
    expect(() => schemaDeclarationOf({ schema: '@std/article', many: true })).toThrow(/takes `schema`, `single` and `whole` — not `many`/)
    expect(() => schemaDeclarationOf({ schema: '@std/article', one: true, label: 'x' })).toThrow(/not `one`, `label`/)
    expect(() => schemaDeclarationOf({ schema: '@std/article', single: 'yes' })).toThrow(/`single` is true or false/)
  })

  test('register refuses each, naming the key; a reader of an older version gets untyped and why', () => {
    expect(() => normalizeData({ post: '@std/article/*' }, { owner: 'Post' })).toThrow(/Post: data\.post: `\/\*` is retired/)
    expect(() => normalizeData({ post: { schema: '@std/article', many: true } })).toThrow(/data\.post: a key typed by a schema takes/)
    const read = normalizeData({ post: '@std/article/*' }, { strict: false })
    expect(read.post).toEqual({ kind: 'untyped', problems: [expect.stringMatching(/`\/\*` is retired/)] })
  })
})

// ⭐ A READER OF AN OLDER VERSION never gets an exception: it was registered before anything checked
// its inline maps, so one may not be a valid data schema. `register` is strict; a reader is not.
describe('read mode — strict: false', () => {
  const older = () => ({
    _self: { name: '@acme/old', schemaFormat: 2 },
    Article: {
      name: 'Article',
      data: {
        articles: { title: 'string', author: { ref: '@/person' }, content: { type: 'object', default: null } },
        junk: 3,
      },
    },
  })

  test('CONTROL — strict, what register runs, refuses it', () => {
    expect(() => normalizeFoundationSchema(older(), { scope: 'acme' })).toThrow(/data\.articles is an inline field map/)
  })

  test('normalizes field by field, keeps a refused field as written, and says why', () => {
    const out = normalizeFoundationSchema(older(), { scope: 'acme', strict: false })
    expect(out.Article.data.articles).toEqual({
      kind: 'fields',
      fields: {
        title: { type: 'string' },
        author: { type: 'ref', ref: '@acme/person' },
        content: { type: 'object', default: null },
      },
      problems: [expect.stringMatching(/object field 'content' must declare its 'fields'/)],
    })
    expect(out.Article.data.junk).toEqual({ kind: 'untyped', problems: [expect.stringMatching(/data\.junk is not a schema/)] })
  })

  test('is idempotent, problems kept', () => {
    const once = normalizeFoundationSchema(older(), { scope: 'acme', strict: false })
    expect(normalizeFoundationSchema(once, { scope: 'acme', strict: false })).toEqual(once)
  })

  test('a valid schema reads the same in either mode — no problems key', () => {
    const valid = { _self: {}, Team: { name: 'Team', data: { team: '@/member', links: { href: 'url' } } } }
    expect(normalizeFoundationSchema(valid, { scope: 'acme', strict: false })).toEqual(normalizeFoundationSchema(valid, { scope: 'acme' }))
  })
})

describe('a format-1 schema — each entry its meta.js as written', () => {
  const out = normalizeFoundationSchema(
    {
      _self: { name: '@acme/old', version: '0.1.0' },
      Article: { name: 'Article', content: {}, data: { 'md:faq': 'Questions' } },
      Hero: { name: 'Hero', content: { title: 'Headline [1]' }, children: true },
    },
    { scope: 'acme' }
  )

  test('is lowered first, as the build lowers one', () => {
    expect(out.Hero.content).toEqual([{ element: 'title', kind: 'heading', label: 'Headline', min: 1, max: 1 }])
    expect(out.Hero.children).toEqual({})
    expect(out.Article.data).toEqual({ faq: { kind: 'concept' } })
  })

  test('its empty content map stays unknown — format 1 wrote {} where nothing was declared', () => {
    expect(out.Article.content).toEqual([{ key: 'faq', kind: 'concept', label: 'Questions' }])
    const bare = normalizeFoundationSchema({ _self: {}, Article: { name: 'Article', content: {} } })
    expect('content' in bare.Article).toBe(false)
  })
})

describe('the parts', () => {
  test('qualifyRef — @/x into a scope written either way; anything else as given', () => {
    expect(qualifyRef('@/member', '@acme')).toBe('@acme/member')
    expect(qualifyRef('@/member', 'acme')).toBe('@acme/member')
    expect(qualifyRef('@std/person', '@acme')).toBe('@std/person')
    expect(qualifyRef('@/member')).toBe('@/member')
  })

  test('normalizeParams — only options move; a param that is not an object is left alone', () => {
    expect(normalizeParams({ key: 'front-matter', size: { type: 'select', options: [1, 2] } })).toEqual({
      key: 'front-matter',
      size: { type: 'select', options: [{ value: 1, label: '1' }, { value: 2, label: '2' }] },
    })
  })
})

// ⭐ A SECTION TYPE'S `sticky` IN ONE SHAPE — `{ default }`, with `top` when the type has one
// (2026-10-20 [Diego]), so a reader asks `entry.sticky?.default === true` and keeps no copy of the
// grammar. ⛔ Until then format 3 carried it as declared: `true` and `{ default: true }` both.
describe("a section type's sticky — { default }, with `top` when it has one", () => {
  const withSticky = () => ({
    _self: { name: '@acme/site', schemaFormat: 2 },
    _layouts: { Default: { name: 'Default', sticky: 'header' } },
    Header: { name: 'Header', sticky: true },
    Subnav: { name: 'Subnav', sticky: { default: true, top: ' var(--header-height) ' } },
    Panel: { name: 'Panel', sticky: { top: '4rem' } },
    Banner: { name: 'Banner', sticky: false },
    Hero: { name: 'Hero' },
  })
  const out = normalizeFoundationSchema(withSticky(), { scope: 'acme' })

  test('writes `default` always, and `top` only where the type has one', () => {
    expect(out.Header.sticky).toEqual({ default: true })
    expect(out.Subnav.sticky).toEqual({ default: true, top: 'var(--header-height)' })
    expect(out.Panel.sticky).toEqual({ default: false, top: '4rem' })
    expect(out.Banner.sticky).toEqual({ default: false })
  })

  test('CONTROL — a type that declares none keeps none: absence is not filled in', () => {
    expect('sticky' in out.Hero).toBe(false)
  })

  test("a layout's `sticky` is not framework's, and is left as written", () => {
    expect(out._layouts.Default.sticky).toBe('header')
  })

  test('a version registered in format 3 before reads the same — normalized again, idempotent', () => {
    const before = { _self: { schemaFormat: 3 }, Header: { name: 'Header', sticky: true } }
    expect(normalizeFoundationSchema(before).Header.sticky).toEqual({ default: true })
    expect(normalizeFoundationSchema(out, { scope: 'acme' })).toEqual(out)
  })

  test('strict — what register runs — refuses a shape no section type may declare, naming it', () => {
    const bad = { _self: {}, Header: { name: 'Header', sticky: 'yes' } }
    expect(() => normalizeFoundationSchema(bad)).toThrow(/^Header: Invalid 'sticky'/)
  })

  test('read mode keeps it as written, which reads as off', () => {
    const bad = { _self: {}, Header: { name: 'Header', sticky: 'yes' } }
    expect(normalizeFoundationSchema(bad, { strict: false }).Header.sticky).toBe('yes')
  })
})

// A section type's `area` — `true`, an area's name or a list (2026-11-05) — is carried as declared,
// since `describePlacement` reads every form, and strict refuses what `areaNames` cannot read.
describe("a section type's area — as declared, and checked", () => {
  const withAreas = () => ({
    _self: { name: '@acme/site', schemaFormat: 2 },
    _layouts: { Docs: { name: 'Docs', areas: ['header', 'left'], area: 7 } },
    Header: { name: 'Header', area: 'header' },
    Nav: { name: 'Nav', area: ['left', 'right'] },
    Banner: { name: 'Banner', area: true },
    Hero: { name: 'Hero' },
  })

  test('carries each form as declared, and adds none where none is declared', () => {
    const out = normalizeFoundationSchema(withAreas(), { scope: 'acme' })
    expect(out.Header.area).toBe('header')
    expect(out.Nav.area).toEqual(['left', 'right'])
    expect(out.Banner.area).toBe(true)
    expect('area' in out.Hero).toBe(false)
  })

  test("a layout's own keys are not checked as a section type's", () => {
    expect(normalizeFoundationSchema(withAreas(), { scope: 'acme' })._layouts.Docs.area).toBe(7)
  })

  test('strict — what register runs — refuses a value no section type may declare, naming it', () => {
    const bad = { _self: {}, Header: { name: 'Header', area: '' } }
    expect(() => normalizeFoundationSchema(bad)).toThrow(/^Header: Invalid 'area'/)
  })

  test('read mode keeps it as written, which reads as no area', () => {
    const bad = { _self: {}, Header: { name: 'Header', area: 3 } }
    expect(normalizeFoundationSchema(bad, { strict: false }).Header.area).toBe(3)
  })
})

// ⭐ `underHeader` AND `height` (2026-11-06): a type whose sections can lie under the header, and a
// header type's height for the first paint. Kept as declared, checked by their one rule.
describe("a section type's underHeader and height", () => {
  const out = normalizeFoundationSchema({
    _self: { name: '@acme/site', schemaFormat: 2 },
    Hero: { name: 'Hero', underHeader: true },
    Header: { name: 'Header', sticky: true, height: ' var(--header-height) ' },
    Plain: { name: 'Plain' },
  }, { scope: 'acme' })

  test('keeps each as its rule reads it', () => {
    expect(out.Hero.underHeader).toBe(true)
    expect(out.Header.height).toBe('var(--header-height)')
  })

  test('CONTROL — a type that declares neither keeps neither', () => {
    expect('underHeader' in out.Plain).toBe(false)
    expect('height' in out.Plain).toBe(false)
  })

  test('strict refuses a value no type may declare, naming the type', () => {
    expect(() => normalizeFoundationSchema({ _self: {}, Hero: { name: 'Hero', underHeader: 'yes' } })).toThrow(/^Hero: Invalid 'underHeader'/)
    expect(() => normalizeFoundationSchema({ _self: {}, Header: { name: 'Header', height: '4rem; x' } })).toThrow(/^Header: Invalid 'height'/)
  })
})

describe("a section type's whenChanged", () => {
  const entry = (whenChanged) => ({ _self: { schemaFormat: 2 }, Levels: { name: 'Levels', whenChanged } })

  test('is kept, trimmed, as a text or one per language', () => {
    expect(normalizeFoundationSchema(entry(' The store holds these too. ')).Levels.whenChanged).toBe('The store holds these too.')
    expect(normalizeFoundationSchema(entry({ en: 'Store too.', fr: ' Aussi la boutique. ' })).Levels.whenChanged)
      .toEqual({ en: 'Store too.', fr: 'Aussi la boutique.' })
  })

  test('strict refuses what the rule refuses, naming the type; read mode keeps it as written', () => {
    const long = entry('x'.repeat(501))
    expect(() => normalizeFoundationSchema(long)).toThrow(/^Levels: Invalid 'whenChanged': at most 500/)
    expect(normalizeFoundationSchema(long, { strict: false }).Levels.whenChanged).toHaveLength(501)
  })

  test("CONTROL — absence is not filled in, and a layout's is left as written", () => {
    const out = normalizeFoundationSchema({ _self: {}, _layouts: { Default: { name: 'Default', whenChanged: 1 } }, Hero: { name: 'Hero' } })
    expect('whenChanged' in out.Hero).toBe(false)
    expect(out._layouts.Default.whenChanged).toBe(1)
  })
})

// `_self.placeholders` — the site values a foundation reads, declared in `main.js`: one field map in
// the shape an inline `data:` map takes, normalized as one is, so an editor reads it through the
// same path (agreed with frontend, 2026-11-11).
describe('placeholders a foundation reads', () => {
  const currency = {
    type: 'string',
    label: 'Currency',
    enum: [{ value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'Pound sterling (£)' }],
    default: 'USD',
  }

  test('normalize to the fields an inline data map gives, picklist labels and nesting kept', () => {
    const out = normalizePlaceholders({ currency, vendor: { type: 'object', fields: { email: { type: 'string', label: 'Vendor email' } } } })
    expect(out.kind).toBe('fields')
    expect(out.fields.currency).toMatchObject({ type: 'string', label: 'Currency', default: 'USD' })
    expect(out.fields.currency.enum).toEqual(currency.enum)
    expect(out.fields.vendor.fields.email).toMatchObject({ type: 'string', label: 'Vendor email' })
    expect(normalizePlaceholders({ currency })).toEqual(normalizeData({ x: { currency } }).x)
  })

  test('ride _self through format 3, and normalizing twice changes nothing', () => {
    const once = normalizeFoundationSchema({ _self: { name: '@acme/shop', placeholders: { currency } } })
    expect(once._self.placeholders).toEqual(normalizePlaceholders({ currency }))
    expect(normalizeFoundationSchema(once)._self.placeholders).toEqual(once._self.placeholders)
  })

  test('refuse a map that is not a valid field map, and read mode keeps what it can', () => {
    expect(() => normalizePlaceholders({ currency: { type: 'money' } })).toThrow(/placeholders is not a valid field map: field 'currency' has unknown type 'money'/)
    expect(() => normalizePlaceholders('currency')).toThrow(/placeholders is a field map/)
    const loose = normalizePlaceholders({ currency: { type: 'money' }, note: { type: 'string' } }, { strict: false })
    expect(loose.problems).toHaveLength(1)
    expect(loose.fields.note).toMatchObject({ type: 'string' })
  })

  test('CONTROL — none declared is none', () => {
    expect(normalizePlaceholders(undefined)).toBeUndefined()
    expect(normalizePlaceholders({})).toBeUndefined()
    expect(normalizeFoundationSchema({ _self: { name: '@acme/shop' } })._self).not.toHaveProperty('placeholders')
  })
})
