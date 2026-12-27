/**
 * Offer schema - a deal a business offers its visitors or customers
 *
 * Kids paddle free, shipping included on six bottles, 10% off the night walk in January: what is
 * offered, its terms, and the days it holds. A business keeps its offers as records of their own,
 * so a page lists the current ones, and each ends on its own date.
 *
 * One section, the record its own card, since a list of offers carries only the card. Every field
 * has a home in schema.org's `Offer` (`@uniweb/schemas/structured-data`), so a site that states its
 * offers is read back as it wrote them: by a search engine, an assistant, or a network the
 * business belongs to. Who an offer is for is part of its words ("Under-12s, with two paying
 * adults"): `Offer` has no field of its own for it.
 *
 * Where it is offered is one of the site's places (`location`, schema.org's `availableAtOrFrom`): a
 * business with several says which holds it, and a site that shows the offers of several businesses,
 * as a town's or a region's does, says by it whose each is.
 *
 * Left out, as another record's or another system's: what the offer applies to, which its words and
 * its link say; a code to redeem it, which its terms give; and the figures of a finance or a lease
 * offer, which belong to a type of its trade's own.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'offer',
  version: '1.0.0',
  label: 'Offer',
  plural: 'Offers',
  icon: 'lu-ticket-percent',
  description: 'A deal a business offers: what it is, its terms, and the days it holds',
  preview: { description: 'summary' },

  fields: {
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: 'What is offered, as visitors should read it, such as Kids paddle free or 10% off the night walk',
    },
    summary: {
      type: 'string',
      label: 'Terms',
      description: 'Who the offer is for and what it takes, in a line, such as Under-12s, with two paying adults',
    },
    details: {
      type: 'markdown',
      label: 'Fine print',
      description: 'All the terms, for whoever wants to read them',
    },
    image: {
      type: 'image',
      label: 'Picture',
      description: 'A picture of what is offered',
    },
    link: {
      type: 'url',
      label: 'Link',
      description: 'Where to take up the offer: the page to book or to buy',
    },
    location: {
      ref: '@std/location',
      label: 'Location',
      description: 'The place the offer is made at, such as a shop, a winery or a hotel',
    },
    from: {
      type: 'date',
      label: 'First day',
      description: 'The first day the offer holds, for one that starts on a date',
    },
    until: {
      type: 'date',
      label: 'Last day',
      description: 'The last day the offer holds',
    },
  },
})
