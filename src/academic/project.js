/**
 * Project schema - a research project at an academic institution
 *
 * `@std/project` is a piece of work to show, such as a case study. A research project has a team, a
 * status and results. Its `members` are links to their profiles, each with a role, so a person's page
 * can show the projects that name them. Its `partners` are typed, since people and organizations
 * outside the institution have no profile in it. `publications` and `articles` link to what came out
 * of the project, one item for each, as a profile's do.
 *
 * Projects sort by when they started.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'project',
  version: '1.0.0',
  label: 'Project',
  plural: 'Projects',
  icon: 'lu-folder-kanban',
  source_locale: 'en',
  description: 'A research project: what it is about, who works on it and what has come out of it',
  sort_date: 'start_date',
  preview: { description: 'summary', image: 'cover' },

  sections: {
    brief: {
      brief: true,
      label: 'Project',
      description: 'What lists and links show of the project',
      constraints: [{ kind: 'field_order', before: 'start_date', after: 'end_date' }],
      fields: {
        title: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Title',
          description: "The project's name",
        },
        summary: {
          type: 'string',
          max_length: 300,
          label: 'Summary',
          description: 'One or two sentences on what the project is about',
        },
        status: {
          type: 'string',
          enum: [
            { value: 'proposed', label: 'Planned' },
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
          ],
          label: 'Status',
          description: 'Where the project stands',
        },
        start_date: {
          type: 'date',
          format: 'year-month',
          label: 'Start',
          description: 'The month the project began, or will begin',
        },
        end_date: {
          type: 'date',
          format: 'year-month',
          label: 'End',
          description: 'The month the project ended, or should end',
        },
        funding_sources: {
          type: 'string',
          many: true,
          label: 'Funding sources',
          description: 'Who funds the project, one per entry, such as a research council',
        },
        keywords: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Keywords',
          description: "The project's subjects, in a word or two each",
        },
        unit: {
          ref: '@academic/unit',
          label: 'Academic unit',
          description: 'The unit the project belongs to, such as a department',
        },
        groups: {
          ref: '@academic/group',
          many: true,
          label: 'Groups',
          description: 'The research groups the project belongs to',
        },
        cover: {
          type: 'image',
          label: 'Cover picture',
          description: "A wide picture for the project's card and its page",
        },
      },
    },
    about: {
      label: 'About',
      fields: {
        abstract: {
          type: 'richtext',
          max_length: 5000,
          label: 'Description',
          description: 'What the project sets out to do, and how',
        },
        homepage: {
          type: 'url',
          max_length: 250,
          label: 'Website',
          description: "The address of the project's own website",
        },
      },
    },
    members: {
      many: true,
      label: 'Members',
      description: 'The people of the institution who work on the project',
      constraints: [{ kind: 'unique_field', field: 'member' }],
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
            { value: 'principal_investigator', label: 'Principal investigator' },
            { value: 'co_investigator', label: 'Co-investigator' },
            { value: 'collaborator', label: 'Collaborator' },
            { value: 'postdoc', label: 'Postdoctoral fellow' },
            { value: 'graduate_student', label: 'Graduate student' },
            { value: 'undergraduate_student', label: 'Undergraduate student' },
            { value: 'research_staff', label: 'Research staff' },
            { value: 'other', label: 'Other' },
          ],
          label: 'Role',
          description: 'What the person does in the project',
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
      description: "The publications that came out of the project. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'publication' }],
      fields: {
        publication: {
          ref: '@academic/publication',
          required: true,
          label: 'Publication',
          description: 'A publication that came out of the project',
        },
      },
    },
    articles: {
      many: true,
      label: 'Articles',
      description: "The articles about the project. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'article' }],
      fields: {
        article: {
          ref: '@std/article',
          required: true,
          label: 'Article',
          description: 'An article about the project',
        },
      },
    },
  },
})
