/**
 * Group schema - a research group, a lab or a centre at an academic institution
 *
 * Its `members` are links to their profiles, each with a role and dates, so a person's page can show
 * the groups that name them. The same person may be there twice, for two periods: a student who comes
 * back as a postdoctoral fellow is two items. `partners`, `publications` and `articles` are as a
 * project's.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'group',
  version: '1.0.0',
  label: 'Group',
  plural: 'Groups',
  icon: 'lu-users',
  source_locale: 'en',
  description: 'A research group, a lab or a centre: what it works on, its people and its work',
  preview: { description: 'summary', image: 'photo' },

  sections: {
    brief: {
      brief: true,
      label: 'Group',
      description: 'What lists and links show of the group',
      fields: {
        name: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Name',
          description: "The group's full name",
        },
        kind: {
          type: 'string',
          enum: [
            { value: 'lab', label: 'Lab' },
            { value: 'research_group', label: 'Research group' },
            { value: 'centre', label: 'Centre' },
            { value: 'cluster', label: 'Cluster' },
            { value: 'network', label: 'Network' },
            { value: 'field_station', label: 'Field station' },
          ],
          label: 'Type',
          description: 'What kind of group it is',
        },
        unit: {
          ref: '@academic/unit',
          label: 'Academic unit',
          description: 'The unit the group belongs to, such as a department',
        },
        summary: {
          type: 'string',
          max_length: 300,
          label: 'Summary',
          description: 'One or two sentences on what the group works on',
        },
        keywords: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Keywords',
          description: "The group's subjects, in a word or two each",
        },
        photo: {
          type: 'image',
          label: 'Picture',
          description: 'A picture of the group, or its logo',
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
          description: 'What the group works on, and how',
        },
        homepage: {
          type: 'url',
          max_length: 250,
          label: 'Website',
          description: "The address of the group's own website",
        },
        email: {
          type: 'email',
          max_length: 100,
          label: 'Contact email',
          description: 'The address people can write to about the group',
        },
      },
    },
    members: {
      many: true,
      label: 'Members',
      description: 'The people of the institution who are in the group',
      constraints: [{ kind: 'field_order', before: 'start_date', after: 'end_date' }],
      fields: {
        member: {
          ref: '@academic/profile',
          required: true,
          label: 'Person',
          description: "The person's profile",
        },
        role: {
          type: 'string',
          enum: [
            { value: 'lead', label: 'Lead' },
            { value: 'co_lead', label: 'Co-lead' },
            { value: 'faculty', label: 'Faculty member' },
            { value: 'postdoc', label: 'Postdoctoral fellow' },
            { value: 'graduate_student', label: 'Graduate student' },
            { value: 'undergraduate_student', label: 'Undergraduate student' },
            { value: 'research_staff', label: 'Research staff' },
            { value: 'alumni', label: 'Former member' },
            { value: 'member', label: 'Member' },
          ],
          label: 'Role',
          description: "The person's place in the group",
        },
        start_date: {
          type: 'date',
          format: 'year-month',
          label: 'Since',
          description: 'The month the person joined',
        },
        end_date: {
          type: 'date',
          format: 'year-month',
          label: 'Until',
          description: 'The month the person left. Leave it empty for someone still in the group.',
        },
      },
    },
    partners: {
      many: true,
      label: 'Partners',
      description: 'People and organizations outside the institution',
      constraints: [{ kind: 'required_one_of', fields: ['full_name', 'organization'] }],
      fields: {
        full_name: {
          type: 'string',
          translatable: false,
          max_length: 250,
          label: 'Name',
          description: "The person's full name, if the partner is a person",
        },
        organization: {
          type: 'string',
          max_length: 250,
          label: 'Organization',
          description: 'The organization, or the one the person is with',
        },
        role: {
          type: 'string',
          max_length: 250,
          label: 'Role',
          description: 'What the partner does, such as Funder or Advisor',
        },
      },
    },
    publications: {
      many: true,
      label: 'Publications',
      description: "The group's publications. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'publication' }],
      fields: {
        publication: {
          ref: '@academic/publication',
          required: true,
          label: 'Publication',
          description: 'A publication of the group',
        },
      },
    },
    articles: {
      many: true,
      label: 'Articles',
      description: "The articles about the group. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'article' }],
      fields: {
        article: {
          ref: '@std/article',
          required: true,
          label: 'Article',
          description: 'An article about the group',
        },
      },
    },
  },
})
