/**
 * Qualification schema - a degree, diploma or certificate someone earned
 *
 * The entries of a CV's education and certifications. `endDate` is when it was awarded, and
 * `startDate`, for a course of study, when it began. `note` holds what a CV adds beside
 * one: honours, a grade, a specialization.
 *
 * How a site groups them — education and certifications — is where it places them, a
 * folder branch a query selects with `scope:`, not a field of the qualification.
 *
 * Flat: a qualification is small, and a list shows all of it.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'qualification',
  version: '1.0.0',
  label: 'Qualification',
  plural: 'Qualifications',
  icon: 'lu-graduation-cap',
  description: 'A degree, a diploma or a certificate someone earned',
  fields: {
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: 'The qualification, such as MSc in Computer Science',
    },
    institution: {
      type: 'string',
      translatable: false, // a name is the same in every language
      label: 'Institution',
      description: 'Who awarded it: the university, the school or the body',
    },
    location: {
      type: 'string',
      label: 'Location',
      description: 'Where the studies took place',
    },
    startDate: {
      type: 'date',
      label: 'Start date',
      description: 'When the studies began',
    },
    endDate: {
      type: 'date',
      label: 'Date awarded',
      description: 'When the qualification was awarded',
    },
    note: {
      type: 'string',
      label: 'Note',
      description: 'Honours, a grade or a specialization',
    },
    url: {
      type: 'url',
      label: 'Link',
      description: "Where the qualification can be checked, or the institution's website",
    },
  },
})
