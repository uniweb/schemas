import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import {
  FAMILIES,
  GROUPS,
  SETTINGS,
  getFamily,
  getGroup,
  isFamily,
  normalizeName,
  resolveFamily,
} from '../src/families.js'
import { renderFamiliesJson, renderLocaleJson, FAMILIES_JSON, LOCALE_EN } from '../scripts/gen-vocabulary.mjs'
import { ALIASES, AMBIGUOUS, SHAPE_SUFFIXES, suggestFamily } from '../src/family-aliases.js'
import { schemas } from '../src/index.js'

describe('the list', () => {
  it('has unique ids and unique labels', () => {
    // ⛔ A duplicate LABEL is the dangerous one: the list still loads, and two
    // rows read identically in the picker with no error anywhere.
    expect(new Set(FAMILIES.map(f => f.id)).size).toBe(FAMILIES.length)
    expect(new Set(FAMILIES.map(f => f.label)).size).toBe(FAMILIES.length)
    expect(new Set(GROUPS.map(g => g.id)).size).toBe(GROUPS.length)
  })

  it('puts every family in a declared group', () => {
    const groups = new Set(GROUPS.map(g => g.id))
    for (const f of FAMILIES) expect(groups.has(f.group), f.id).toBe(true)
  })

  it('leaves no group empty', () => {
    for (const g of GROUPS) {
      expect(FAMILIES.some(f => f.group === g.id), g.id).toBe(true)
    }
  })

  it('uses kebab ids that survive their own normalization', () => {
    // ⛔ THE BUG THIS CATCHES IS REAL, not hypothetical. The illustration
    // catalog mixed `cardgrid` with `header-nav`; a component named `CardGrid`
    // normalizes to `card-grid` and would have missed the concatenated id
    // silently — exactly the names most likely to be right.
    for (const f of FAMILIES) expect(normalizeName(f.id), f.id).toBe(f.id)
  })

  it('writes no slash in a label', () => {
    // A picker heading cannot hedge between two readings; the catalog's
    // "Quote / Estimate" is what forced the `estimate` rename.
    for (const f of FAMILIES) expect(f.label, f.id).not.toContain('/')
  })
})

describe('icons', () => {
  it('names one for every family, as a framework icon name', () => {
    // `family-name`, the spelling a standard schema's `icon` is checked against
    // (`format.js`). Whether the corpus HAS the icon is a cross-package question,
    // answered by a test outside this package, as it is for those schemas.
    for (const f of FAMILIES) expect(f.icon, f.id).toMatch(/^[a-z][a-z0-9]*-[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })

  it('gives no two families the same icon', () => {
    // ⛔ The same danger as a duplicate label: two rows that look alike in the
    // picker, with no error anywhere.
    expect(new Set(FAMILIES.map(f => f.icon)).size).toBe(FAMILIES.length)
  })

  it.each([
    ['article', 'article'],
    ['profile', 'person'],
    ['products', 'product'],
    ['services', 'service'],
    ['jobs', 'position'],
    ['jobs', 'opportunity'],
    ['schedule', 'event'],
    ['testimonials', 'testimonial'],
    ['bibliography', 'publication'],
    ['canvas', 'scene'],
  ])("'%s' shows %s records, so it names that schema's icon", (family, schema) => {
    // ⭐ One thing, one icon: a testimonial in a list of records and a
    // Testimonials section in the picker are drawn the same.
    expect(getFamily(family).icon).toBe(schemas[schema].icon)
  })
})

describe('definitions', () => {
  it('defines every family in a phrase that reads after its name: lower case first, no period last', () => {
    for (const f of FAMILIES) {
      expect(typeof f.definition, f.id).toBe('string')
      expect(f.definition, f.id).toMatch(/^[a-z]/)
      expect(f.definition, f.id).not.toMatch(/[.\s]$/)
    }
  })

  it('tells apart the families that overlap', () => {
    const overlapping = ['spotlight', 'story', 'features', 'card-grid', 'steps', 'process', 'roadmap']
    const definitions = overlapping.map((id) => getFamily(id).definition)
    expect(new Set(definitions).size).toBe(overlapping.length)
  })
})

describe('settings', () => {
  const withSettings = FAMILIES.filter((f) => f.settings.length)

  it('gives the twelve families most foundations have their settings, and the rest an empty list', () => {
    expect(withSettings.map((f) => f.id).sort()).toEqual(
      ['card-grid', 'contact', 'cta', 'faq', 'features', 'footer', 'header', 'hero', 'rich-text', 'spotlight', 'team', 'testimonials'],
    )
    for (const f of FAMILIES) expect(Array.isArray(f.settings), f.id).toBe(true)
  })

  it('starts each with its arrangement, `layout`, whose values are its own', () => {
    for (const f of withSettings) {
      const [layout] = f.settings
      expect(layout.name, f.id).toBe('layout')
      expect(layout.label, f.id).toBe(SETTINGS.find((s) => s.name === 'layout').label)
      expect(layout.options.length, f.id).toBeGreaterThan(1)
    }
  })

  it('takes every other setting whole from the shared list, so it means the same in every family', () => {
    for (const f of withSettings) {
      for (const setting of f.settings.slice(1)) {
        expect(SETTINGS, `${f.id}: ${setting.name}`).toContain(setting)
        expect(setting.name).not.toBe('layout')
      }
    }
  })

  it('labels every value, and repeats none within a setting', () => {
    const settings = [...SETTINGS.filter((s) => s.options), ...withSettings.flatMap((f) => f.settings)]
    for (const setting of settings) {
      const values = setting.options.map((o) => o.value)
      expect(new Set(values).size, setting.name).toBe(values.length)
      for (const o of setting.options) {
        expect(typeof o.value).toBe('string')
        expect(o.label, `${setting.name}: ${o.value}`).toMatch(/\S/)
      }
    }
  })

  it('writes values as a section holds them: kebab words, or a number of columns', () => {
    for (const setting of [...SETTINGS.filter((s) => s.options), ...withSettings.flatMap((f) => f.settings)]) {
      for (const { value } of setting.options) expect(value, setting.name).toMatch(/^([a-z]+(-[a-z]+)*|[0-9]+)$/)
    }
  })
})

describe('normalizeName', () => {
  it.each([
    ['CardGrid', 'card-grid'],
    ['SearchModal', 'search-modal'],
    ['Hero', 'hero'],
    ['FAQ', 'faq'],
    ['APIReference', 'api-reference'],
    ['code_block', 'code-block'],
    ['card-grid', 'card-grid'],
    ['Logo Cloud', 'logo-cloud'],
    [undefined, ''],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeName(input)).toBe(expected)
  })
})

describe('resolveFamily', () => {
  it('resolves a conventional name with no declaration', () => {
    expect(resolveFamily({ name: 'Hero' })).toMatchObject({
      id: 'hero',
      label: 'Hero',
      group: 'opening',
      icon: 'lu-captions',
      source: 'name',
    })
  })

  it('resolves a multi-word name through normalization', () => {
    expect(resolveFamily({ name: 'CardGrid' })).toMatchObject({ id: 'card-grid', source: 'name' })
  })

  it('lets a declaration beat the name', () => {
    // The whole point of the field: ProfileHero is a fine name and is not on
    // the list, so the component says which family it is.
    expect(resolveFamily({ name: 'ProfileHero', family: 'profile' })).toMatchObject({
      id: 'profile',
      icon: 'lu-user',
      source: 'declared',
    })
  })

  it('lets a declaration beat a name that WOULD have matched', () => {
    expect(resolveFamily({ name: 'Hero', family: 'statement' })).toMatchObject({
      id: 'statement',
      source: 'declared',
    })
  })

  it('reports an unrecognized declaration instead of throwing', () => {
    // §1: an unrecognized value is legal — it falls back, it does not fail.
    // `unknown` carries the string so doctor can offer a near miss.
    expect(resolveFamily({ name: 'Hero', family: 'heros' })).toEqual({
      id: null,
      label: null,
      group: null,
      icon: null,
      source: null,
      unknown: 'heros',
    })
  })

  it('returns a miss for a name nobody standardized', () => {
    // No icon either: the editor draws its generic one, as it draws its
    // generic illustration.
    expect(resolveFamily({ name: 'MemberBand' })).toEqual({
      id: null,
      label: null,
      group: null,
      icon: null,
      source: null,
      unknown: null,
    })
  })

  it('does NOT resolve an alias', () => {
    // ⛔ Aliases are doctor's, never the resolver's. An alias here would be a
    // silent guess: map `Banner -> hero` and a cookie-notice Banner gets a
    // confidently wrong picture with no signal. If this test ever goes green
    // for the wrong reason, §4 of the contract has been undone.
    for (const name of ['Banner', 'CallToAction', 'Navbar', 'FeatureGrid']) {
      expect(resolveFamily({ name }).id, name).toBeNull()
    }
  })

  it('survives junk input', () => {
    for (const bad of [null, undefined, 'Hero', 42, {}]) {
      expect(resolveFamily(bad).id).toBeNull()
    }
  })
})

describe('the page-role regrouping', () => {
  it('retires `building` — every group is a role the section takes on the page', () => {
    // ⛔ `building` ("you supply the substance") described the AUTHOR'S effort,
    // not the section's role, so it sorted by uncertainty of role rather than by
    // role. A group that is not a page role breaks the axis the rest rely on.
    expect(getGroup('building')).toBeUndefined()
    expect(GROUPS.map(g => g.id)).toContain('organizing')
  })

  it('places each former member by its dominant role', () => {
    expect(getFamily('canvas').group).toBe('opening')
    expect(getFamily('app').group).toBe('acting')
    for (const id of ['grid', 'tabs', 'accordion']) {
      expect(getFamily(id).group, id).toBe('organizing')
    }
  })

  it('keeps `scene` reachable as a guess, never as a family', () => {
    // `scene` named the renderer, not the section. It is no longer a family —
    // the resolver refuses it — but doctor still points a component named
    // `Scene` at `canvas`.
    expect(isFamily('scene')).toBe(false)
    expect(resolveFamily({ name: 'Scene' }).id).toBeNull()
    expect(suggestFamily('Scene', FAMILIES.map(f => f.id)).id).toBe('canvas')
  })
})

describe('lookups', () => {
  it('finds a family and a group by id', () => {
    expect(getFamily('toc')).toEqual({
      id: 'toc',
      label: 'Table of Contents',
      group: 'navigating',
      icon: 'lu-table-of-contents',
      definition: "the page's headings in a list, to jump to each",
      settings: [],
    })
    expect(getGroup('organizing').label).toBe('Organizing')
    expect(isFamily('app')).toBe(true)
    expect(isFamily('generic')).toBe(false) // a picker state, never a family
  })
})

describe('locales/en.json', () => {
  it('matches the labels it is generated from', () => {
    // ⛔ Same invalidation as families.json: it is checked in so a consumer can
    // read it straight from the package, which makes it a cache.
    expect(readFileSync(LOCALE_EN, 'utf8')).toBe(renderLocaleJson())
  })

  it('keys every family and group by ID, never by label', () => {
    // ⭐ A label may be reworded; an id may not. A locale file keyed on the
    // English string would break the day anyone improves the wording.
    const en = JSON.parse(readFileSync(LOCALE_EN, 'utf8'))
    // The file also carries the site tags; `site-tags.test.js` counts those.
    const ours = Object.keys(en).filter(k => /^(family|group)\./.test(k))
    const arrangements = FAMILIES.flatMap(f => f.settings.filter(s => s.name === 'layout').flatMap(s => s.options))
    expect(ours).toHaveLength(FAMILIES.length * 2 + arrangements.length + GROUPS.length * 2)
    for (const f of FAMILIES) {
      expect(en[`family.${f.id}.label`], f.id).toBe(f.label)
      expect(en[`family.${f.id}.definition`], f.id).toBe(f.definition)
      for (const o of f.settings.find(s => s.name === 'layout')?.options || []) {
        expect(en[`family.${f.id}.layout.${o.value}.label`], `${f.id}: ${o.value}`).toBe(o.label)
      }
    }
    for (const s of SETTINGS) {
      expect(en[`setting.${s.name}.label`], s.name).toBe(s.label)
      for (const o of s.options || []) expect(en[`setting.${s.name}.${o.value}.label`], `${s.name}: ${o.value}`).toBe(o.label)
    }
    for (const g of GROUPS) {
      expect(en[`group.${g.id}.label`], g.id).toBe(g.label)
      expect(en[`group.${g.id}.description`], g.id).toBe(g.description)
    }
  })

  it('ends every key in a leaf, never in a bare id', () => {
    // ⛔ Many i18n pipelines auto-nest on the dot. `group.opening` holding a
    // string beside `group.opening.description` holding another collides there
    // — one name would have to be both a string and an object.
    const en = JSON.parse(readFileSync(LOCALE_EN, 'utf8'))
    for (const k of Object.keys(en)) expect(k, k).toMatch(/\.(label|description|definition)$/)
  })
})

describe('every locale', () => {
  const dir = new URL('../src/locales/', import.meta.url)
  const en = JSON.parse(readFileSync(new URL('en.json', dir), 'utf8'))
  const locales = readdirSync(dir).filter(f => f.endsWith('.json'))

  it('carries a description for every group, since it is rendered', () => {
    // `description` is the subtitle under a group heading, not a code comment,
    // so it is user-facing text and belongs in every locale.
    for (const g of GROUPS) expect(typeof g.description, g.id).toBe('string')
  })

  it('ships at least English and French', () => {
    expect(locales).toEqual(expect.arrayContaining(['en.json', 'fr.json']))
  })

  it.each(locales)('%s carries exactly the English keys', file => {
    // ⛔ A MISSING KEY IS SILENT: the editor falls back to the English string
    // and the interface is half-translated with nothing reporting it. An EXTRA
    // key is a translation of something that no longer exists — the shape a
    // locale file takes after a family is renamed and nobody updated it.
    const loc = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))
    expect(Object.keys(loc).sort()).toEqual(Object.keys(en).sort())
    for (const [k, v] of Object.entries(loc)) {
      expect(typeof v, k).toBe('string')
      expect(v.trim(), k).not.toBe('')
    }
  })
})

describe('families.json', () => {
  it('matches the module it is generated from', () => {
    // ⛔ It is checked in so consumers can read it straight from the package,
    // which makes it a cache — this is its invalidation.
    expect(readFileSync(FAMILIES_JSON, 'utf8')).toBe(renderFamiliesJson())
  })
})

describe('family-aliases', () => {
  const ids = FAMILIES.map(f => f.id)

  it('points every alias at a family that exists', () => {
    // ⭐ THE REASON THIS FILE LIVES BESIDE THE LIST. While the table sat in the
    // CLI, removing a family here left an alias pointing at a dead id and no
    // test on either side of the package boundary could see it — `doctor --fix`
    // would have written a family nothing knows.
    for (const [alias, target] of Object.entries(ALIASES)) {
      expect(isFamily(target), `${alias} -> ${target}`).toBe(true)
    }
  })

  it('wastes no alias on a name the resolver already matches', () => {
    // A dead row: step 1 is exact and runs first, so an alias spelled like a
    // family id can never be reached.
    for (const alias of Object.keys(ALIASES)) {
      expect(isFamily(alias), `${alias} is already a family id`).toBe(false)
    }
  })

  it('normalizes every alias and suffix to its own key', () => {
    // A key that does not survive normalizeName() is unreachable: lookups are
    // done on the normalized name.
    for (const alias of Object.keys(ALIASES)) expect(normalizeName(alias), alias).toBe(alias)
    for (const suffix of SHAPE_SUFFIXES) expect(normalizeName(suffix), suffix).toBe(suffix)
  })

  it('bars an ambiguous STEM reached through the suffix rule', () => {
    // ⛔ THE BUG THIS EXISTS FOR, found 2026-09-15 by feeding the matcher names
    // it had never been shown. `CardList` stripped to `card`, hit the `cards`
    // alias, and came back FIXABLE — while `card` is on the ambiguous list
    // precisely as "a container word that names no shape". The guard read the
    // FULL name and the match used the STEM, so they checked different strings.
    //
    // ⚠️ The suite did not catch it because the test below feeds only bare
    // ambiguous names, which the guard handles. A fixture authored to match the
    // matcher can only confirm that the matcher matches itself.
    for (const name of ['CardList', 'CardBand', 'PanelGrid', 'SectionList', 'PageList']) {
      expect(suggestFamily(name, ids).fixable, name).toBe(false)
    }
  })

  it('lets an EXPLICIT alias beat the stem it contains', () => {
    // ⭐ The line between the two. `showcase` alone is ambiguous — features?
    // gallery? spotlight? — so it is refused. `showcase-grid` is a row somebody
    // WROTE in the table, which is a decision rather than a guess, and a
    // decision is allowed to be more specific than the word it contains.
    expect(suggestFamily('ShowcaseGrid', ids)).toMatchObject({
      id: 'card-grid',
      via: 'alias',
      fixable: true,
    })
    expect(suggestFamily('Showcase', ids).fixable).toBe(false)
  })

  it('bars every ambiguous name from --fix, however it is reached', () => {
    // ⛔ The discipline. A wrong auto-fix is worse than a fallback: a developer
    // approves it once and it is wrong in their source forever.
    for (const name of AMBIGUOUS.keys()) {
      const s = suggestFamily(name, ids)
      expect(s.fixable, name).toBe(false)
      expect(s.ambiguous, name).toBeTruthy()
    }
  })

  it('composes the alias table with the suffix rule', () => {
    // Why the table stays small: one subject reaches every shape of the word.
    for (const n of ['SponsorStrip', 'SponsorBand', 'SponsorGrid']) {
      expect(suggestFamily(n, ids).id, n).toBe('logo-cloud')
    }
    expect(suggestFamily('CtaBand', ids).via).toBe('suffix')
  })

  it('reads `<Singular>List` as a collection, not as the singular', () => {
    // ⛔ Measured on real foundations: the suffix rule strips `List` and lands
    // on `article`, which is ONE article. A list of them is a card grid. An
    // explicit row beats the rule, which is why step 2 runs before step 3.
    expect(suggestFamily('ArticleList', ids).id).toBe('card-grid')
    expect(suggestFamily('PostList', ids).id).toBe('card-grid')
    // and the collective subjects still strip correctly — `features` and
    // `stats` ARE the collection, so there is nothing to correct
    expect(suggestFamily('FeatureGrid', ids).id).toBe('features')
    expect(suggestFamily('StatsGrid', ids).id).toBe('stats')
  })

  it('suggests a near miss but never fixes one', () => {
    expect(suggestFamily('heros', ids)).toMatchObject({ id: 'hero', via: 'near', fixable: false })
  })
})

describe('the resolver stays exact', () => {
  it('imports nothing from family-aliases', async () => {
    // ⛔ THE BOUNDARY IS BEHAVIOURAL, NOT PHYSICAL — the two modules are
    // neighbours now, so this is the thing that keeps them apart. An alias
    // reaching `resolveFamily` would be a SILENT wrong illustration, forever,
    // because a wrong picture is not an error.
    const src = readFileSync(new URL('../src/families.js', import.meta.url), 'utf8')
    expect(src).not.toMatch(/family-aliases/)
  })

  it('still refuses every alias', () => {
    for (const alias of ['banner', 'call-to-action', 'navbar', 'logos']) {
      expect(resolveFamily({ name: alias }).id, alias).toBeNull()
    }
  })
})
