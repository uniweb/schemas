/**
 * Project schema - portfolio items, case studies
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'project',
  version: '1.0.0',
  label: 'Project',
  plural: 'Projects',
  icon: 'lu-folder-kanban',
  description: 'A piece of work to show, such as a research project, a case study or a portfolio item',
  preview: { description: ['summary', 'tagline'], image: ['image', 'thumbnail'] },

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: "The project's name",
    },
    tagline: {
      type: 'string',
      label: 'Tagline',
      description: 'A short phrase that goes with the title',
    },

    // Content
    description: {
      type: 'markdown',
      label: 'Description',
      description: 'The whole story: what the project is, why it was done and how',
    },
    summary: {
      type: 'string',
      label: 'Summary',
      description: 'A line or two about the project, for lists',
    },

    // Media
    image: {
      type: 'image',
      label: 'Picture',
      description: "The project's main picture",
    },
    thumbnail: {
      type: 'image',
      label: 'Thumbnail',
      description: "A picture for lists, where the main one doesn't suit them",
    },
    gallery: {
      type: 'image',
      many: true,
      label: 'More pictures',
      description: 'Other pictures of the project',
    },
    video: {
      type: 'url',
      label: 'Video',
      description: 'The address of a video about the project',
    },
    files: {
      type: 'object',
      many: true,
      label: 'Files',
      description: 'Files to download, such as reports, posters and presentations',
      fields: {
        file: { type: 'file', required: true, label: 'File', description: 'The file people download' },
        title: { type: 'string', label: 'Title', description: 'What the file is, shown in place of its name' },
        description: { type: 'string', label: 'Description', description: 'A line about the file' },
      },
    },

    // Links
    url: {
      type: 'url',
      label: 'Website',
      description: "The project's own website, or the address where people can see it",
    },
    repository: {
      type: 'url',
      label: 'Source code',
      description: "The address of the project's source code",
    },
    caseStudy: {
      type: 'url',
      label: 'Case study',
      description: 'The address of a full account of the project',
    },

    // Details
    client: {
      type: 'string',
      label: 'Client',
      description: 'Who the project was done for',
    },
    role: {
      type: 'string',
      label: 'Role',
      description: 'Your part in the project, such as Lead designer',
    },
    team: {
      type: 'string',
      many: true,
      label: 'Team',
      description: 'The people who worked on the project, one name per entry',
    },

    // Timeline
    startDate: {
      type: 'date',
      label: 'Start date',
      description: 'When the project began',
    },
    endDate: {
      type: 'date',
      label: 'End date',
      description: 'When the project ended or was launched',
    },
    duration: {
      type: 'string',
      label: 'Duration',
      description: 'How long the project took, as it should appear, such as 3 months',
    },

    // Technical
    technologies: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Tools and technologies',
      description: 'What the project was made with, one per entry',
    },
    category: {
      type: 'string',
      label: 'Category',
      description: 'A category of your own, such as Branding or Fieldwork',
    },
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Keywords',
      description: "The project's subjects, in a word or two each, such as health or climate",
    },

    // Results
    results: {
      type: 'object',
      many: true,
      label: 'Results',
      description: 'What the project achieved, each result with what it measures',
      fields: {
        metric: { type: 'string', label: 'Measure', description: 'What was measured, such as Visitors a month' },
        value: {
          type: 'string',
          label: 'Result',
          description: 'What was achieved, as it should appear, such as +40%',
        },
      },
    },
    testimonial: {
      type: 'object',
      label: 'Testimonial',
      description: 'What the client said about the project',
      fields: {
        quote: { type: 'string', label: 'Quote', description: "The client's own words" },
        author: { type: 'string', label: 'Name', description: 'Who said it' },
        role: { type: 'string', label: 'Role', description: 'Their job title or company' },
      },
    },

    // Status
    status: {
      type: 'string',
      enum: [
        { value: 'in-progress', label: 'In progress' },
        { value: 'completed', label: 'Completed' },
        { value: 'archived', label: 'Archived' },
      ],
      label: 'Status',
      description: 'Where the project stands',
    },
    featured: {
      type: 'boolean',
      label: 'Featured',
      description: 'Whether to give the project a prominent place',
    },
    order: {
      type: 'number',
      label: 'Display order',
      description: "A number for the project's place in lists: 1 comes before 2",
    },
  },
})
