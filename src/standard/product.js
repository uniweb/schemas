/**
 * Product schema - something a business sells
 *
 * Two sections, like `@std/article`. The `brief` is the card: its name, a line about it,
 * its price, a picture, whether it is available, and where to buy it — a link to the shop
 * that sells it, since a site is not a checkout. `body` holds what only the product's own
 * page needs.
 *
 * The price is a number, so a list can sort by it and a component can format it in the
 * site's currency — a choice of the component, one for the whole site — and `unit` says
 * what the price buys ("per loaf", "set of 4").
 *
 * How a site groups its products is where it places them, a folder branch a query selects
 * with `scope:`, not a field of the product. `tags` are what is true of the product itself
 * ("vegan", "gluten-free").
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'product',
  version: '1.0.0',
  label: 'Product',
  plural: 'Products',
  icon: 'lu-shopping-bag',
  description: 'Something a business sells',
  preview: { description: 'summary' },
  sections: {
    // The card — what a list and a reference carry.
    brief: {
      brief: true,
      label: 'Details',
      description: 'What lists and links show of the product',
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Name',
          description: 'What the product is called',
        },
        summary: {
          type: 'string',
          label: 'Summary',
          description: 'One or two lines about the product, for lists',
        },
        price: {
          type: 'number',
          min: 0,
          label: 'Price',
          description: 'The price as a number alone, without its currency',
        },
        unit: {
          type: 'string',
          label: 'Unit',
          description: 'What the price buys, such as per loaf or set of 4',
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: "The product's main picture",
        },
        available: {
          type: 'boolean',
          label: 'Available',
          description: 'Uncheck when the product is sold out or out of season',
        },
        url: {
          type: 'url',
          label: 'Where to buy it',
          description: "The product's page in your online shop",
        },
        tags: {
          type: 'string',
          many: true,
          label: 'Characteristics',
          description: 'What is true of the product, one per entry, such as vegan or gluten-free',
        },
      },
    },
    // What only the product's own page needs.
    body: {
      label: 'More information',
      fields: {
        description: {
          type: 'richtext',
          label: 'Description',
          description: 'Everything about the product, for whoever wants to know more',
        },
        gallery: {
          type: 'image',
          many: true,
          label: 'More pictures',
          description: 'Other pictures of the product',
        },
      },
    },
  },
})
