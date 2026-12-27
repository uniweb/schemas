/**
 * The academic schemas, `@academic/<name>`: a person's public profile, a research project, a research
 * group, an academic unit, a publication, and a report's definition.
 *
 * ⭐ `@std` holds types any site may use. These have one purpose: an academic institution's own backend,
 * where its people fill them in through an app, and the sites that show what is there, by a query. They
 * aren't for the records a site keeps itself: a university's ordinary site describes its people with
 * `@std/person`, as any site does. So nothing here is weighed by what such a site would need.
 *
 * They follow the same rules as `@std`'s: a file for each type, in the same format, naming other types in
 * full (`@academic/profile`, `@std/article`), its words in English here and translated in
 * `../locales/academic/`. A foundation binds one the same way: `data: { people: '@academic/profile' }`.
 *
 * It exports for `@academic` what the package's main entry exports for `@std`.
 */
import profile from './profile.js'
import project from './project.js'
import group from './group.js'
import unit from './unit.js'
import publication from './publication.js'
import report from './report.js'

/**
 * Registry of the academic schemas
 * @type {Object.<string, object>}
 */
export const schemas = { profile, project, group, unit, publication, report }

/**
 * Get an academic schema by name
 * @param {string} name - Schema name
 * @returns {object|undefined} Schema definition
 */
export function getSchema(name) {
  return Object.hasOwn(schemas, name) ? schemas[name] : undefined
}

/**
 * Get all academic schema names
 * @returns {string[]}
 */
export function getSchemaNames() {
  return Object.keys(schemas)
}

export default schemas
