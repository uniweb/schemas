/**
 * The academic types' words in other languages, as `./standard-translations.js` keeps the standard
 * types': one file per language, `./locales/academic/<language>.json`, with `en.json` beside them
 * generated from the types (`pnpm gen:vocabulary`) to translate from.
 */
import { translated } from './schema-translations.js'
import fr from './locales/academic/fr.json' with { type: 'json' }

const TRANSLATIONS = { fr }

/**
 * An academic type with its translations.
 *
 * @param {object} schema - the type as its file writes it, named
 * @returns {object} the same type, with `i18n`
 */
export const withTranslations = (schema) => translated(schema, TRANSLATIONS)
