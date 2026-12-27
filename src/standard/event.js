/**
 * Event schema - calendar events, conferences, webinars
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'event',
  version: '1.0.0',
  label: 'Event',
  plural: 'Events',
  icon: 'lu-calendar-days',
  description: 'Something held on a set date, such as a conference, a workshop or a webinar',
  preview: { description: 'shortDescription' },

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: "The event's name",
    },
    description: {
      type: 'markdown',
      label: 'Description',
      description: 'What the event is about and what to expect',
    },
    shortDescription: {
      type: 'string',
      label: 'Summary',
      description: 'A line or two about the event, for lists',
    },

    // Timing
    // An all-day event's dates are instants too, on its own clock: from midnight at the start of its first
    // day to the end of its last, so it counts as on until its last day is over. A form takes 23:59 there,
    // having no seconds, and a file may write 23:59:59.
    startDate: {
      type: 'datetime',
      required: true,
      label: 'Start',
      description: 'The day and time the event begins. For an all-day event, midnight at the start of its first day.',
    },
    endDate: {
      type: 'datetime',
      label: 'End',
      description: 'The day and time the event ends. For an all-day event, 11:59 PM on its last day.',
    },
    timezone: {
      type: 'string',
      translatable: false,
      label: 'Time zone',
      description: "The time zone the event's times are in, such as America/Toronto",
    },
    allDay: {
      type: 'boolean',
      label: 'All day',
      description: 'The event takes whole days, with no set time',
    },

    // Location
    location: {
      type: 'object',
      label: 'Location',
      description: 'Where the event is held',
      fields: {
        name: { type: 'string', label: 'Venue', description: 'The name of the place, such as a hall or a campus' },
        address: { type: 'string', label: 'Address', description: "The venue's street address" },
        city: { type: 'string', label: 'City', description: 'The city or town the event is held in' },
        country: { type: 'string', label: 'Country', description: 'The country the event is held in' },
        virtual: { type: 'boolean', label: 'Online', description: 'People can take part online' },
        url: { type: 'url', label: 'Link to join', description: 'The address that opens the event online' },
      },
    },

    // Media
    image: {
      type: 'image',
      label: 'Picture',
      description: "The event's picture, shown with it and in lists",
    },

    // Registration
    registration: {
      type: 'object',
      label: 'Registration',
      description: 'How people sign up for the event',
      fields: {
        required: {
          type: 'boolean',
          label: 'Registration required',
          description: 'People have to sign up to take part',
        },
        url: { type: 'url', label: 'Registration link', description: 'The address where people sign up' },
        deadline: {
          type: 'datetime',
          label: 'Registration deadline',
          description: 'The last day and time to sign up',
        },
        capacity: { type: 'number', label: 'Capacity', description: 'How many people can take part' },
        price: {
          type: 'string',
          label: 'Price',
          description: 'What it costs to take part, as it should appear, such as $25 or Free',
        },
      },
    },

    // Categorization
    type: {
      type: 'string',
      enum: [
        { value: 'conference', label: 'Conference' },
        { value: 'workshop', label: 'Workshop' },
        { value: 'webinar', label: 'Webinar' },
        { value: 'meetup', label: 'Meetup' },
        { value: 'social', label: 'Social event' },
        { value: 'other', label: 'Other' },
      ],
      label: 'Type',
      description: 'What kind of event it is',
    },
    category: {
      type: 'string',
      label: 'Category',
      description: 'A category of your own, such as Research or Family',
    },
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Keywords',
      description: "The event's subjects, in a word or two each, such as health or climate",
    },

    // Status
    status: {
      type: 'string',
      enum: [
        { value: 'scheduled', label: 'Scheduled' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'postponed', label: 'Postponed' },
        { value: 'completed', label: 'Completed' },
      ],
      label: 'Status',
      description: 'Whether the event goes ahead as planned',
    },
    featured: {
      type: 'boolean',
      label: 'Featured',
      description: 'Whether to give the event a prominent place',
    },

    // Organizer
    organizer: {
      type: 'object',
      label: 'Organizer',
      description: 'Who holds the event',
      fields: {
        name: { type: 'string', label: 'Name', description: 'The person or group who holds the event' },
        email: {
          type: 'string',
          format: 'email',
          translatable: false,
          label: 'Email',
          description: 'The address to write to about the event',
        },
        url: { type: 'url', label: 'Website', description: "The address of the organizer's website" },
      },
    },
  },
})
