/**
 * Nav schema - navigation menus, sidebars, hierarchical link structures
 *
 * A navigation is a `multi`, `nestable` section: many items, and any item may
 * carry a reserved `children:` list of the same items (recursion). The schema
 * declares only an item's fields; authors supply `children` per item.
 *
 * Use cases: navbar menus with dropdowns, sidebars, footer link columns,
 * tables of contents, sitemaps.
 *
 * Example:
 * ```yaml:nav
 * - icon: lu-home
 *   label: Home
 *   href: /
 * - label: Products
 *   href: /products
 *   text: Browse our catalog
 *   children:
 *     - label: Widgets
 *       href: /products/widgets
 *     - label: Gadgets
 *       href: /products/gadgets
 * ```
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'nav',
  version: '1.0.0',
  label: 'Navigation menu',
  plural: 'Navigation menus',
  icon: 'lu-menu',
  description: 'A menu of links, where a link can hold others under it',
  // Its entries are not referenced and not placed in a site's folder (2026-09-30 [Diego]).
  linkable: false,

  sections: {
    items: {
      many: true,
      tree: true, // items may carry a reserved `children:` list (recursion)
      label: 'Links',
      description: "The menu's links, in order. A link can hold others under it.",
      fields: {
        // Visual
        icon: {
          type: 'string',
          translatable: false,
          label: 'Icon',
          description: "An icon's name, such as lu-house, or a picture's path",
        },

        // Text
        label: {
          type: 'string',
          required: true,
          label: 'Link text',
          description: 'What the link says',
        },
        text: {
          type: 'string',
          label: 'Second line',
          description: 'A few words under the link, such as a description',
        },

        // Link
        href: {
          type: 'string',
          translatable: false,
          label: 'Address',
          description: 'Where the link goes: a page of the site, such as /products, or a web address',
        },
        target: {
          type: 'string',
          translatable: false,
          label: 'Opens in',
          description: 'Write _blank to open the link in a new tab. Left empty, it opens in the same one.',
        },

        // Metadata
        order: {
          type: 'int',
          label: 'Display order',
          description: "A number for the link's place in the menu: 1 comes before 2",
        },
        hidden: {
          type: 'bool',
          label: 'Hidden',
          description: 'Keep the link out of the menu',
        },
        current: {
          type: 'bool',
          label: 'Current page',
          description: 'The link goes to the page people are on',
        },
      },
    },
  },
})
