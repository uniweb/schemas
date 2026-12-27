/**
 * Unit schema - a faculty, a school, a department or another part of an academic institution
 *
 * A person, a project and a group each name the unit they belong to, in their brief, so their cards can
 * say it and a page about a department can ask for its people. A person may name a second one, and the
 * units of their other positions, such as a research centre. A unit names only the one it is part of, as
 * a department does its faculty (`parent`). It lists nobody, since each of them names it.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'unit',
  version: '1.0.0',
  label: 'Academic unit',
  plural: 'Academic units',
  icon: 'lu-landmark',
  source_locale: 'en',
  description: 'A part of the institution, such as a faculty, a school or a department',

  sections: {
    brief: {
      brief: true,
      label: 'Unit',
      description: 'What lists and links show of the unit',
      fields: {
        name: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Name',
          description: "The unit's full name, such as Department of Biology",
        },
        short_name: {
          type: 'string',
          max_length: 40,
          label: 'Short name',
          description: 'Its abbreviation, such as BIO',
        },
        kind: {
          type: 'string',
          required: true,
          enum: [
            { value: 'university', label: 'University' },
            { value: 'faculty', label: 'Faculty' },
            { value: 'school', label: 'School' },
            { value: 'department', label: 'Department' },
            { value: 'division', label: 'Division' },
            { value: 'program', label: 'Program' },
            { value: 'research_institute', label: 'Research institute' },
            { value: 'research_centre', label: 'Research centre' },
            { value: 'hospital', label: 'Hospital' },
            { value: 'library', label: 'Library' },
            { value: 'office', label: 'Office' },
          ],
          label: 'Type',
          description: 'What kind of unit it is',
        },
        parent: {
          ref: '@academic/unit',
          label: 'Part of',
          description: 'The unit it belongs to, such as the faculty of a department. Leave it empty for one that belongs to no other.',
        },
        homepage: {
          type: 'url',
          max_length: 250,
          label: 'Website',
          description: "The address of the unit's own website",
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: 'A picture of the unit, or its logo',
        },
      },
    },
    about: {
      label: 'About',
      fields: {
        description: {
          type: 'richtext',
          max_length: 5000,
          label: 'Description',
          description: 'What the unit does, and what it is known for',
        },
      },
    },
    contact: {
      label: 'Contact',
      description: 'How to reach the unit',
      fields: {
        email: {
          type: 'email',
          max_length: 100,
          label: 'Email',
          description: 'The address people can write to',
        },
        phone: {
          type: 'string',
          translatable: false,
          max_length: 40,
          label: 'Phone',
          description: 'The number people can call',
        },
        address: {
          type: 'string',
          max_length: 500,
          label: 'Address',
          description: 'Where the unit is: the building, the street and the city',
        },
      },
    },
  },
})
