/**
 * Overlay schema — the words drawn over a picture, so it reads in the page's language.
 *
 * A diagram, a screenshot or a map often holds words. Drawn over it as text instead, they are
 * translated with the page, and a site in five languages needs one picture, not five. A section
 * gives them in a tagged data block, and its type declares the key as one record, since a block holds
 * one overlay: `data: { overlay: { schema: '@std/overlay', single: true } }`.
 *
 * ```yaml:overlay
 * baked: [en]
 * sizes: { title: 4.3, label: 1, text: 1.05 }
 * labels:
 *   - { text: "YOU", x: 20.9, y: 14.65, w: 8.8, h: 7.3, role: title }
 *   - { text: "NAT Gateway", x: 87.5, y: 24.5, w: 8.6, h: 5 }
 *   - { text: "Your data\nand files", x: 40, y: 60, w: 12, h: 6, role: text }
 * ```
 *
 * Only a label's `text` is words; the rest is where it sits on the picture, in percent of its
 * width (`x`, `w`) and height (`y`, `h`), so a label keeps its place at any size. `x` and `y` are
 * the center of the label's box.
 *
 * ⭐ A SMALL CLOSED VOCABULARY, NOT OPEN VALUES [Diego, 2026-11-22: "we don't need to go all the
 * way to open ended. sometimes covering what most need is better"]. A label's look is the
 * foundation's, so a foundation styles each `role`; the four cover the words most pictures hold:
 *
 *   title   a heading in the picture: of the picture, or of a region. One line.
 *   label   the name of a thing: a node, a part, a place, a button. One line. The default.
 *   text    words in a frame: a card's description, a callout's explanation. They wrap within
 *           `w`, and the frame keeps its top, so a longer translation grows downward.
 *   note    small print: a word on an arrow, a unit, a legend's entry. One line.
 *
 * A one-line label grows its box when a translation is longer. `align` names the side it keeps
 * while it grows, and its lines align to that side too. It is a side of the picture, not of the
 * language, since a picture doesn't mirror in a language written right to left.
 *
 * ⭐ The picture's scale is the picture's, not the foundation's: a full-page screenshot's words are
 * a smaller share of its width than a cropped one's. So the overlay gives each role's size, and a
 * label may give its own, in percent of the picture's width. With neither, the foundation's style
 * gives the size.
 *
 * ⭐ `baked` lists the languages whose picture shows its words itself: the source's, and each
 * language a translation gives a picture of its own. A page in one of them shows the picture as
 * drawn; a page in any other covers the picture's words with the labels. A picture made without
 * words has no `baked`, and shows its labels in every language.
 *
 * ⭐ The picture's colors are the picture's too. A label's words are drawn in the foundation's ink by
 * default, on its ground where they cover the picture's own (`--label-ink`, `--label-ground`), which
 * suits a picture made for the site. A picture made elsewhere has colors of its own, which no
 * foundation knows, so the overlay can give them: `color` for the words and `ground` for what is
 * behind them, as the picture shows them, for every label and, where one differs, on the label.
 * `dark` gives the same for the picture's dark version, shown where the page is dark. A color is a
 * hex value (`#232d42`), measured from the picture as its places and sizes are.
 *
 *     color: "#232d42"
 *     dark: { color: "#d6d9de", ground: "#0a1123" }
 *     labels:
 *       - { text: "YOU", x: 20.9, y: 14.65, w: 8.8, h: 7.3, role: title, ground: "#fbfcff" }
 *
 * Kept out on purpose, each addable later as an optional field without breaking what is stored:
 * rotation (a chart's vertical axis title) and a link on a label.
 */

import { withTranslations } from '../standard-translations.js'

/** What the words of a label are, in the picture. */
const ROLES = [
  { value: 'title', label: 'Title' },
  { value: 'label', label: 'Label' },
  { value: 'text', label: 'Text in a frame' },
  { value: 'note', label: 'Small print' },
]
export const OVERLAY_ROLES = ROLES.map(({ value }) => value)

/** The side of its box a label keeps, and its lines align to. */
const ALIGNS = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Centred' },
  { value: 'right', label: 'Right' },
]
export const OVERLAY_ALIGNS = ALIGNS.map(({ value }) => value)

/** A share of the picture, in percent. */
const percent = (label, description, extra = {}) => ({ type: 'number', min: 0, max: 100, label, description, ...extra })

/** A size, in percent of the picture's width. */
const size = (label, description) => ({ type: 'number', min: 0, label, description })

/** A color as the picture shows it, in hex: `#232d42`, `#fff`, or `#00000080` with its opacity. */
export const OVERLAY_COLOR = '#[0-9A-Fa-f]{3}|#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{8}'

/** The words' color, and the ground's where a label covers the picture's own, for a scope. */
const colors = (words, ground) => ({
  color: { type: 'string', pattern: OVERLAY_COLOR, translatable: false, label: 'Text color', description: words },
  ground: { type: 'string', pattern: OVERLAY_COLOR, translatable: false, label: 'Background color', description: ground },
})

/** The same, for the picture's dark version. */
const dark = (description, fields) => ({ type: 'object', label: 'Dark version', description, fields })

export default /* @__PURE__ */ withTranslations({
  name: 'overlay',
  version: '1.0.0',
  label: 'Overlay',
  plural: 'Overlays',
  icon: 'lu-captions',
  description: 'Words drawn over a picture, so that they can be translated',
  // Its entries are not referenced and not placed in a site's folder, as `@std/nav`'s and `@std/form`'s.
  linkable: false,

  fields: {
    baked: {
      type: 'string',
      many: true,
      translatable: false, // language codes
      label: 'Languages in the picture',
      description: 'The languages whose picture already shows its words, by their codes, such as en',
    },
    sizes: {
      type: 'object',
      label: 'Sizes',
      description: "The size of each kind of words, in percent of the picture's width",
      fields: {
        title: size('Title', "The size of titles, in percent of the picture's width"),
        label: size('Label', "The size of labels, in percent of the picture's width"),
        text: size('Text in a frame', "The size of text in a frame, in percent of the picture's width"),
        note: size('Small print', "The size of small print, in percent of the picture's width"),
      },
    },
    ...colors(
      'The color of the words, as the picture shows it, such as #232d42',
      "The color behind the words, where they cover the picture's own, such as #fbfcff",
    ),
    dark: dark(
      "The colors for the picture's dark version, shown where the page is dark",
      colors(
        'The color of the words in the dark version, such as #d6d9de',
        'The color behind the words in the dark version, such as #0a1123',
      ),
    ),
    labels: {
      type: 'object',
      many: true,
      label: 'Words',
      description: 'The words over the picture, each with its place on it',
      fields: {
        text: {
          type: 'string',
          required: true,
          label: 'Text',
          description: 'The words, with a line break where one is wanted',
        },
        x: percent('Horizontal position', "The center of the words' box, in percent of the picture's width", { required: true }),
        y: percent('Vertical position', "The center of the words' box, in percent of the picture's height", { required: true }),
        w: percent('Width', "The width of the words' box, in percent of the picture's width"),
        h: percent('Height', "The height of the words' box, in percent of the picture's height"),
        role: {
          type: 'string',
          enum: ROLES,
          label: 'Role',
          description: 'What the words are in the picture. Left empty, a label.',
        },
        align: {
          type: 'string',
          enum: ALIGNS,
          label: 'Alignment',
          description: 'The side of their box the words keep to. Left empty, the center, or the left for text in a frame.',
        },
        size: size('Size', "The size of these words, in percent of the picture's width, in place of their role's"),
        ...colors(
          "The color of these words, where it differs from the others'",
          "The color behind these words, where it differs from the others'",
        ),
        dark: dark(
          "The colors of these words in the picture's dark version, where they differ from the others'",
          colors('The color of these words in the dark version', 'The color behind these words in the dark version'),
        ),
      },
    },
  },
})
