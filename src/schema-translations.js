/**
 * A schema with its translations, as the `i18n` a data schema carries: what a register sends for
 * `@std/article` is what its file says, in every language that has it.
 *
 * Each set of schemas keeps its own words (`./standard-translations.js`, `./academic-translations.js`),
 * since two sets may each have a `project`.
 *
 * @param {object} schema - the type as its file writes it, named
 * @param {Object<string, Object<string, string>>} languages - each language's words, keyed by the type's
 *   name and the label's path: `article.section.brief.field.title.label`
 * @returns {object} the same type, with `i18n`
 */
export function translated(schema, languages) {
  const prefix = `${schema.name}.`
  const i18n = {}
  for (const [language, words] of Object.entries(languages)) {
    const own = Object.entries(words).filter(([key]) => key.startsWith(prefix))
    if (own.length) i18n[language] = Object.fromEntries(own.map(([key, text]) => [key.slice(prefix.length), text]))
  }
  return { ...schema, i18n }
}
