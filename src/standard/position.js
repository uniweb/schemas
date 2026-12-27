/**
 * Position schema - a role someone held
 *
 * A job, an appointment, a volunteer post: the entries of a CV's experience and of an
 * academic career. `startDate` and `endDate` say when; a position with no `endDate` is
 * current. `highlights` are what the person did there, one per entry, and `skills` the
 * tools and methods it used.
 *
 * How a site groups positions — work and volunteering, say — is where it places them, a
 * folder branch a query selects with `scope:`, not a field of the position.
 *
 * Flat: a position is small, and a list shows all of it.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'position',
  version: '1.0.0',
  label: 'Position',
  plural: 'Positions',
  icon: 'lu-briefcase',
  description: 'A role someone held: a job, an appointment or a volunteer post',
  preview: { description: 'summary' },
  fields: {
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: 'The role, such as Lead data architect',
    },
    organization: {
      type: 'string',
      translatable: false, // a name is the same in every language
      label: 'Organization',
      description: 'The company, the institution or the group it was with',
    },
    location: {
      type: 'string',
      label: 'Location',
      description: 'The city, or Remote',
    },
    startDate: {
      type: 'date',
      label: 'Start date',
      description: 'When the role began',
    },
    endDate: {
      type: 'date',
      label: 'End date',
      description: 'When the role ended. Leave it empty while the role continues.',
    },
    summary: {
      type: 'string',
      label: 'Summary',
      description: 'A line about the role',
    },
    highlights: {
      type: 'string',
      many: true,
      label: 'Achievements',
      description: 'What was achieved in the role, one per entry',
    },
    skills: {
      type: 'string',
      many: true,
      label: 'Skills',
      description: 'The tools and methods the role used, one per entry, such as Python',
    },
    url: {
      type: 'url',
      label: 'Website',
      description: "The address of the organization's website",
    },
  },
})
