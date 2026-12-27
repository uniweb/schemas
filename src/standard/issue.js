/**
 * Issue schema - one issue of a periodical
 *
 * An issue of a magazine, a journal or a newsletter, as its cover gives it: its number, and its volume
 * for a periodical that counts them, its title or theme, when it came out and how its cover says it
 * (`period`, such as Autumn 2026), a few words about what is in it, and its cover. A periodical's
 * issues make a shelf of covers, a list of past issues, the current issue drawn large, and a page for
 * each.
 *
 * Which articles an issue holds is not a field of it, since that is how a site arranges its records:
 * each article in the issue carries the issue's record name as a tag in the records folder (`no-12`
 * for `no-12.yml`), and the issue's page lists the articles tagged with the issue its address names
 * (`where: { $tags: :slug }`). So an issue's contents change without a change to the issue.
 *
 * Flat: an issue is small, and a list of issues shows all of it.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'issue',
  version: '1.0.0',
  label: 'Issue',
  plural: 'Issues',
  icon: 'lu-book-open',
  description: 'One issue of a magazine, a journal or a newsletter',
  preview: { description: 'summary', thumbnail: 'cover' },
  fields: {
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: "The issue's title or theme, such as The Work Issue",
    },
    number: {
      type: 'string',
      translatable: false, // as the cover prints it, in every language
      label: 'Number',
      description: "The issue's number, as its cover prints it, such as 12",
    },
    volume: {
      type: 'string',
      translatable: false,
      label: 'Volume',
      description: "The issue's volume, for a periodical that counts them, such as 4",
    },
    date: {
      type: 'date',
      label: 'Publication date',
      description: 'The day the issue came out',
    },
    period: {
      type: 'string',
      label: 'Cover date',
      description: 'When the issue came out, as its cover says it, such as Autumn 2026 or May 2026',
    },
    summary: {
      type: 'text',
      label: 'Summary',
      description: 'A few words about what is in the issue',
    },
    cover: {
      type: 'image',
      label: 'Cover',
      description: "A picture of the issue's cover",
    },
    url: {
      type: 'url',
      label: 'Link',
      description: 'Where the whole issue can be read or bought, such as its PDF or its print edition',
    },
  },
})
