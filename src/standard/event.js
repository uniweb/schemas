/**
 * Event schema - calendar events, conferences, webinars
 */
export default {
  name: 'event',
  version: '1.0.0',
  plural: 'Events',
  icon: 'lu-calendar-days',
  description: 'A calendar event, conference, or webinar',

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      description: 'Event title',
    },
    description: {
      type: 'markdown',
      description: 'Event description',
    },
    shortDescription: {
      type: 'string',
      description: 'Brief summary for listings',
    },

    // Timing
    // An all-day event's dates are instants too, on its own clock: from the start of its first day
    // to the last second of its last, so it counts as on until its last day is over.
    startDate: {
      type: 'datetime',
      required: true,
      description: 'Start date and time; for an all-day event, 00:00:00 on its first day',
    },
    endDate: {
      type: 'datetime',
      description: 'End date and time; for an all-day event, 23:59:59 on its last day',
    },
    timezone: {
      type: 'string',
      translatable: false,
      description: 'Timezone (e.g., America/New_York)',
    },
    allDay: {
      type: 'boolean',
      description: 'All-day event (no specific time)',
    },

    // Location
    location: {
      type: 'object',
      description: 'Event location',
      fields: {
        name: { type: 'string', description: 'Venue name' },
        address: { type: 'string', description: 'Street address' },
        city: { type: 'string' },
        country: { type: 'string' },
        virtual: { type: 'boolean', description: 'Online event' },
        url: { type: 'url', description: 'Virtual meeting URL' },
      },
    },

    // Media
    image: {
      type: 'image',
      description: 'Event banner or featured image',
    },

    // Registration
    registration: {
      type: 'object',
      description: 'Registration details',
      fields: {
        required: { type: 'boolean' },
        url: { type: 'url', description: 'Registration link' },
        deadline: { type: 'datetime', description: 'Registration deadline' },
        capacity: { type: 'number', description: 'Maximum attendees' },
        price: { type: 'string', description: 'Price or "Free"' },
      },
    },

    // Categorization
    type: {
      type: 'string',
      enum: ['conference', 'workshop', 'webinar', 'meetup', 'social', 'other'],
      description: 'Event type',
    },
    category: {
      type: 'string',
      description: 'Event category',
    },
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      description: 'Tags or keywords',
    },

    // Status
    status: {
      type: 'string',
      enum: ['scheduled', 'cancelled', 'postponed', 'completed'],
      description: 'Event status',
    },
    featured: {
      type: 'boolean',
      description: 'Feature prominently',
    },

    // Organizer
    organizer: {
      type: 'object',
      description: 'Event organizer',
      fields: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email', translatable: false },
        url: { type: 'url' },
      },
    },
  },
}
