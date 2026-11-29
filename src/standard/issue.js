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
export default {
  name: 'issue',
  version: '1.0.0',
  plural: 'Issues',
  icon: 'lu-book-open',
  description: 'One issue of a magazine, a journal or a newsletter',
  fields: {
    title: {
      type: 'string',
      required: true,
      description: 'Its title or theme, e.g. "The Work Issue"',
    },
    number: {
      type: 'string',
      translatable: false, // as the cover prints it, in every language
      description: 'Its number, as its cover prints it, e.g. "12"',
    },
    volume: {
      type: 'string',
      translatable: false,
      description: 'Its volume, for a periodical that counts them, e.g. "4"',
    },
    date: {
      type: 'date',
      description: 'When it came out',
    },
    period: {
      type: 'string',
      description: 'When it came out, as its cover says it, e.g. "Autumn 2026" or "May 2026"',
    },
    summary: {
      type: 'text',
      description: 'A few words about what is in it',
    },
    cover: {
      type: 'image',
      description: 'Its cover',
    },
    url: {
      type: 'url',
      description: 'Where it can be read or bought whole, such as its PDF or its print edition',
    },
  },
}
