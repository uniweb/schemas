/**
 * Opportunity schema - jobs, grants, calls for proposals
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'opportunity',
  version: '1.0.0',
  label: 'Opportunity',
  plural: 'Opportunities',
  icon: 'lu-briefcase',
  description: 'A job, a grant, a fellowship or a call for proposals',
  preview: { description: 'summary' },

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: 'What is offered, such as Postdoctoral fellow or Travel grants',
    },

    // Content
    description: {
      type: 'markdown',
      label: 'Description',
      description: 'Everything people should know before they apply',
    },
    summary: {
      type: 'string',
      label: 'Summary',
      description: 'A line or two about the opportunity, for lists',
    },

    // Type
    type: {
      type: 'string',
      enum: [
        { value: 'job', label: 'Job' },
        { value: 'internship', label: 'Internship' },
        { value: 'grant', label: 'Grant' },
        { value: 'fellowship', label: 'Fellowship' },
        { value: 'call', label: 'Call for proposals' },
        { value: 'contract', label: 'Contract' },
        { value: 'volunteer', label: 'Volunteering' },
      ],
      required: true,
      label: 'Type',
      description: 'What kind of opportunity it is',
    },

    // Organization
    organization: {
      type: 'string',
      label: 'Organization',
      description: 'Who is hiring or funding',
    },
    department: {
      type: 'string',
      label: 'Department',
      description: 'The department or team in charge',
    },

    // Location
    location: {
      type: 'object',
      label: 'Location',
      description: 'Where the work is done',
      fields: {
        city: { type: 'string', label: 'City', description: 'The city or town the work is in' },
        country: { type: 'string', label: 'Country', description: 'The country the work is in' },
        remote: { type: 'boolean', label: 'Remote', description: 'The work can be done from anywhere' },
        hybrid: {
          type: 'boolean',
          label: 'Hybrid',
          description: 'The work is done partly on site and partly elsewhere',
        },
      },
    },

    // Timing
    posted: {
      type: 'date',
      label: 'Date posted',
      description: 'The day the opportunity was announced',
    },
    deadline: {
      type: 'datetime',
      label: 'Deadline',
      description: 'The last day and time to apply',
    },
    startDate: {
      type: 'date',
      label: 'Start date',
      description: 'When the work or the funding should begin',
    },
    duration: {
      type: 'string',
      label: 'Duration',
      description: 'How long the work or the funding lasts, as it should appear, such as 2 years',
    },

    // Compensation
    compensation: {
      type: 'object',
      label: 'Compensation',
      description: 'What the work or the grant pays',
      fields: {
        salary: {
          type: 'string',
          label: 'Salary or amount',
          description: 'What is paid, as it should appear, such as 60,000 to 75,000',
        },
        currency: {
          type: 'string',
          translatable: false,
          label: 'Currency',
          description: 'The currency it is paid in, by its three-letter code, such as CAD',
        },
        period: {
          type: 'string',
          enum: [
            { value: 'hour', label: 'Per hour' },
            { value: 'month', label: 'Per month' },
            { value: 'year', label: 'Per year' },
            { value: 'total', label: 'In total' },
          ],
          label: 'Period',
          description: 'The time the amount covers',
        },
        benefits: {
          type: 'string',
          many: true,
          label: 'Benefits',
          description: 'What comes with the pay, one per entry, such as Dental plan',
        },
      },
    },

    // Requirements
    requirements: {
      type: 'string',
      many: true,
      label: 'Requirements',
      description: 'What people must have to apply, one per entry',
    },
    preferred: {
      type: 'string',
      many: true,
      label: 'Preferred qualifications',
      description: 'What helps but is not required, one per entry',
    },
    experience: {
      type: 'string',
      label: 'Experience',
      description: 'How much experience is asked for, such as 3 to 5 years',
    },

    // Application
    application: {
      type: 'object',
      label: 'How to apply',
      description: 'Where to apply, and what to send',
      fields: {
        url: { type: 'url', label: 'Application link', description: 'The address where people apply' },
        email: {
          type: 'string',
          format: 'email',
          translatable: false,
          label: 'Application email',
          description: 'The address to send an application to',
        },
        instructions: { type: 'string', label: 'Instructions', description: 'What to do to apply, in a few words' },
        materials: {
          type: 'string',
          many: true,
          label: 'Documents to send',
          description: 'What an application must include, one per entry, such as CV or Cover letter',
        },
      },
    },

    // Categorization
    category: {
      type: 'string',
      label: 'Category',
      description: 'A category of your own, such as Research or Administration',
    },
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Keywords',
      description: "The opportunity's subjects, in a word or two each, such as health or climate",
    },

    // Status
    status: {
      type: 'string',
      enum: [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
        { value: 'filled', label: 'Filled' },
        { value: 'expired', label: 'Expired' },
      ],
      label: 'Status',
      description: 'Whether people can still apply',
    },
    featured: {
      type: 'boolean',
      label: 'Featured',
      description: 'Whether to give the opportunity a prominent place',
    },

    // Contact
    contact: {
      type: 'object',
      label: 'Contact',
      description: 'Who answers questions about the opportunity',
      fields: {
        name: { type: 'string', label: 'Name', description: 'The person to ask for' },
        email: {
          type: 'string',
          format: 'email',
          translatable: false,
          label: 'Email',
          description: 'The address to write to with questions',
        },
        phone: {
          type: 'string',
          translatable: false,
          label: 'Phone',
          description: 'The number to call with questions, as it should appear',
        },
      },
    },
  },
})
