/**
 * The standard types' words in other languages: what each calls itself, its sections, its fields and
 * their choices, and the help under each field.
 *
 * A type's file (`./standard/*`) writes those words once, in English, where each thing is declared.
 * Their translations are one file per language, `./locales/standard/<language>.json`, as the rest of the
 * framework's words are in `./locales/*`: whoever translates works in one file, and a language is added
 * with one more. They are kept apart from the rest because an editor loads those whole (`./labels`), and
 * it reads a type's words from the backend that holds the type.
 *
 * A key is the type's name, then the label's path as a data schema's `i18n` writes it:
 * `article.section.brief.field.title.label`. `en.json` beside them is generated from the types
 * (`pnpm gen:vocabulary`), to translate from, and nothing reads it.
 *
 * A language has all of a type's words or none of them (`tests/standard-names.test.js`), so no form is
 * half in one language. A type that a language doesn't have reads in English there.
 */
import fr from './locales/standard/fr.json' with { type: 'json' }
import es from './locales/standard/es.json' with { type: 'json' }
import de from './locales/standard/de.json' with { type: 'json' }
import zh from './locales/standard/zh.json' with { type: 'json' }

const TRANSLATIONS = { fr, es, de, zh }

/**
 * A standard type with its translations, as the `i18n` a data schema carries: what a register sends
 * for `@std/article` is what its file says, in every language that has it.
 *
 * @param {object} schema - the type as its file writes it, named
 * @returns {object} the same type, with `i18n`
 */
export function withTranslations(schema) {
  const prefix = `${schema.name}.`
  const i18n = {}
  for (const [language, words] of Object.entries(TRANSLATIONS)) {
    const own = Object.entries(words).filter(([key]) => key.startsWith(prefix))
    if (own.length) i18n[language] = Object.fromEntries(own.map(([key, text]) => [key.slice(prefix.length), text]))
  }
  return { ...schema, i18n }
}
