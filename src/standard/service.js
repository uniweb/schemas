/**
 * Service schema - a service a business offers
 *
 * Two sections, like `@std/article`. The `brief` is the card: what a list of services and
 * a booking page are made from — its name, a line about it, an icon or a picture, and,
 * where the business shows them, its price and how long it takes. `body` holds what only
 * the service's own page needs.
 *
 * Price and duration are written as a visitor should read them ("From $95", "$45 / hour",
 * "45 min"), because a trade's prices are rarely one number.
 *
 * How a site groups its services — cuts, colour, treatments — is where it places them, a
 * folder branch a query selects with `scope:`, not a field of the service.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'service',
  version: '1.0.0',
  label: 'Service',
  plural: 'Services',
  icon: 'lu-concierge-bell',
  description: 'A service a business offers',
  preview: { description: 'summary' },
  sections: {
    // The card — what a list and a reference carry.
    brief: {
      brief: true,
      label: 'Details',
      description: 'What lists and links show of the service',
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Name',
          description: 'What the service is called',
        },
        summary: {
          type: 'string',
          label: 'Summary',
          description: 'One or two lines about the service, for lists',
        },
        icon: {
          type: 'string',
          // A framework icon name, `family-name` — the spelling `![](lu-flame)` uses in content.
          format: 'icon',
          translatable: false,
          label: 'Icon',
          description: 'A small drawing shown with the service',
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: 'A picture of the service',
        },
        price: {
          type: 'string',
          label: 'Price',
          description: 'The price as it should appear, such as From $95 or $45 / hour',
        },
        duration: {
          type: 'string',
          label: 'Duration',
          description: 'How long the service takes, as it should appear, such as 45 min',
        },
      },
    },
    // What only the service's own page needs.
    body: {
      label: 'Description',
      fields: {
        description: {
          type: 'richtext',
          label: 'Description',
          description: 'Everything about the service, for whoever wants to know more',
        },
      },
    },
  },
})
