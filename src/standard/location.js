/**
 * Location schema - a place a business or organization is found at, or serves
 *
 * One Model for two kinds of place, told apart by `kind`:
 * - a place people come to: a shop, an office, a studio, a clinic, a branch;
 * - an area the business goes to: a town or a neighbourhood a trade serves.
 * They share their identity (a named place, often with a page of its own), their lifecycle and who
 * may change them, so they are one Model, and the fields that don't apply to a kind stay empty.
 *
 * Two sections, like `@std/service`. The `brief` is the card, and it holds nearly everything,
 * because a list carries only the brief and a location's lists need these fields:
 * - a finder shows each place's address, its status and whether it is open now, nearest first;
 * - a contact page lists every office with its phone, email and hours;
 * - a map needs the coordinates, and a list of areas what each gets and how soon.
 * `body` holds what only the place's own page needs: its page, how to get there, and the people
 * and services found there, as references.
 *
 * Hours are structured, so a section can say "open now" on the place's own clock (`timezone`):
 * a line per day with its open intervals, and the dates it is closed whatever the week says.
 * `hours_note` carries what the structure can't ("By appointment", "Summer hours from June").
 * The address is in parts, so a list can show the town alone and a page the whole of it; the
 * country is a code, which a page names in its own language.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'location',
  version: '1.0.0',
  label: 'Location',
  plural: 'Locations',
  icon: 'lu-map-pin',
  description: 'A place a business or an organization is found at, or serves',
  preview: { description: 'summary' },
  sections: {
    // The card: what a list, a map, a finder and a reference carry.
    brief: {
      brief: true,
      label: 'Details',
      description: 'What lists, maps and links show of the place',
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Name',
          description: 'The place as people know it, such as Downtown or Calder Bay',
        },
        kind: {
          type: 'string',
          translatable: false,
          enum: [
            { value: 'place', label: 'A place people come to' },
            { value: 'area', label: 'An area you serve' },
          ],
          label: 'Kind of place',
          description: 'A place people come to, such as a shop or an office, or an area you serve, such as a town. Left empty, a place people come to.',
        },
        summary: {
          type: 'string',
          label: 'Summary',
          description: 'One or two lines about the place, for lists',
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: 'A picture of the place',
        },
        status: {
          type: 'string',
          translatable: false,
          enum: [
            { value: 'open', label: 'Open' },
            { value: 'opening-soon', label: 'Opening soon' },
            { value: 'temporarily-closed', label: 'Closed for now' },
            { value: 'closed', label: 'Closed' },
          ],
          label: 'Status',
          description: 'Whether the place is open. Left empty, open.',
        },
        status_note: {
          type: 'string',
          label: 'Note on the status',
          description: 'What visitors should know about it, such as Opens in April or Closed for repairs until May 3',
        },
        address: {
          type: 'object',
          label: 'Address',
          description: 'Where the place is',
          fields: {
            street: {
              type: 'string',
              translatable: false,
              label: 'Street address',
              description: 'The number and the street, with the unit',
            },
            locality: { type: 'string', label: 'City', description: 'The town or city' },
            region: {
              type: 'string',
              label: 'Province or state',
              description: 'The province, the state or the county',
            },
            postal_code: {
              type: 'string',
              translatable: false,
              label: 'Postal code',
              description: 'The postal code or ZIP code',
            },
            country: {
              type: 'string',
              translatable: false,
              label: 'Country',
              description: 'The country, by its two-letter code, such as CA or FR',
            },
          },
        },
        latitude: {
          type: 'number',
          label: 'Latitude',
          description: "The place's latitude, copied from any map app",
        },
        longitude: {
          type: 'number',
          label: 'Longitude',
          description: "The place's longitude, copied from any map app",
        },
        timezone: {
          type: 'string',
          translatable: false,
          label: 'Time zone',
          description: "The time zone the place's hours are in, such as America/Toronto",
        },
        phone: {
          type: 'string',
          translatable: false,
          label: 'Phone',
          description: "The place's phone number, as it should appear",
        },
        email: {
          type: 'string',
          format: 'email',
          translatable: false,
          label: 'Email',
          description: 'The address to write to the place at',
        },
        link: {
          type: 'url',
          label: 'Link',
          description: "The place's page on another site, or where to book",
        },
        hours: {
          type: 'object',
          label: 'Opening hours',
          description: 'When the place is open',
          fields: {
            week: {
              type: 'object',
              many: true,
              label: 'Week',
              description: 'A line per day. A day with no hours is closed.',
              fields: {
                day: {
                  type: 'string',
                  translatable: false,
                  enum: [
                    { value: 'mon', label: 'Monday' },
                    { value: 'tue', label: 'Tuesday' },
                    { value: 'wed', label: 'Wednesday' },
                    { value: 'thu', label: 'Thursday' },
                    { value: 'fri', label: 'Friday' },
                    { value: 'sat', label: 'Saturday' },
                    { value: 'sun', label: 'Sunday' },
                  ],
                  label: 'Day',
                  description: 'The day of the week',
                },
                open: {
                  type: 'string',
                  many: true,
                  translatable: false,
                  pattern: '^\\d{2}:\\d{2}-\\d{2}:\\d{2}$',
                  label: 'Hours',
                  description: 'When the place is open that day, written as 09:00-17:00. Past midnight, as 18:00-01:00.',
                },
              },
            },
            closed: {
              type: 'date',
              many: true,
              label: 'Days closed',
              description: 'Dates the place is closed whatever the week says, such as holidays',
            },
          },
        },
        hours_note: {
          type: 'string',
          label: 'Note on the hours',
          description: "What the hours can't say, such as By appointment or Summer hours from June",
        },
        coverage: {
          type: 'string',
          label: 'Coverage',
          description: 'For an area you serve: what people there get, such as Weekly crews, every service',
        },
        reach: {
          type: 'string',
          label: 'Travel time',
          description: 'For an area you serve: how soon you get there, such as 22 min from the yard',
        },
      },
    },
    // What only the place's own page needs.
    body: {
      label: 'More information',
      fields: {
        description: {
          type: 'richtext',
          label: 'Description',
          description: 'Everything about the place, for whoever wants to know more',
        },
        directions: {
          type: 'text',
          label: 'Directions',
          description: 'How to get there: parking, transit, the entrance',
        },
        people: {
          ref: '@std/person',
          many: true,
          label: 'People',
          description: 'The people who work there',
        },
        services: {
          ref: '@std/service',
          many: true,
          label: 'Services',
          description: 'The services offered there',
        },
      },
    },
  },
})
