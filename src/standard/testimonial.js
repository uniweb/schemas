/**
 * Testimonial schema - what a customer, client or patient said
 *
 * One quote and who said it. `context` says what it was about — the job, the service, or
 * the person's role — so one field reads "Kitchen refit" for a plumber's customer and
 * "CTO at Northwind" for a software client. A rating is optional, and whether to show it
 * is the component's choice.
 *
 * Flat: a testimonial is its own card, so there is nothing a list should leave out.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'testimonial',
  version: '1.0.0',
  label: 'Testimonial',
  plural: 'Testimonials',
  icon: 'lu-quote',
  description: 'What a customer, a client or a patient said',
  preview: { description: 'quote', thumbnail: 'avatar' },
  fields: {
    quote: {
      type: 'text',
      required: true,
      label: 'Quote',
      description: 'What the person said, in their own words',
    },
    name: {
      type: 'string',
      required: true,
      translatable: false, // a name is the same in every language
      label: 'Name',
      description: 'Who said it, as their name should appear',
    },
    context: {
      type: 'string',
      label: 'Context',
      description: 'What it was about, such as Kitchen refit, or who the person is, such as CTO at Northwind',
    },
    avatar: {
      type: 'image',
      label: 'Photo',
      description: "A photo of the person, or their company's logo",
    },
    rating: {
      type: 'integer',
      min: 1,
      max: 5,
      label: 'Rating',
      description: 'How many stars the person gave, from 1 to 5',
    },
    date: {
      type: 'date',
      label: 'Date',
      description: 'When the person said it',
    },
    url: {
      type: 'url',
      label: 'Source',
      description: 'The address where it was first posted',
    },
  },
})
