/**
 * The standard look variables: names a foundation gives the variables it declares for its corners,
 * shadows, spacing and type, so that across the foundations that declare them an author finds the
 * same settings, and an editor shows them the same way, in the author's language (`./labels`).
 *
 * ⭐ A FOUNDATION HONOURS ONE BY DECLARING IT in `main.js` `vars`, under this name, as a number whose
 * default is the look's, where the foundation keeps its own design, and a site sets it in `theme.yml`
 * `vars:` like any of the foundation's variables. A variable of that name declared otherwise, such as
 * a length, is the foundation's own. Declaring one, or none, is the foundation's choice. The theme
 * writes it as a CSS variable, as it writes every foundation variable, so it costs no site anything.
 *
 * ⭐ EACH LOOK'S ARITHMETIC IS THE ONE THAT MAKES SENSE FOR WHAT IT MOVES, and its default says which:
 *   - 1: a size, which the foundation multiplies by the value, `calc(1.25rem * var(--shape, 1))`,
 *     so a step moves its design in proportion;
 *   - 0: a weight or a letter-spacing, which the foundation adds the value to,
 *     `calc(700 + var(--type-weight, 0))`, `calc(-0.01em + var(--type-letters, 0) * 1em)`. A heading
 *     set at no letter-spacing stays at none whatever it is multiplied by, and a typeface's weights
 *     come in steps of 100, so these move the design by a step instead.
 * At the default a foundation keeps its own design.
 *
 * ⛔ THE RUNTIME NEVER READS THIS LIST, nor does the build, nor `@uniweb/agent`, which reads each
 * foundation in its own words. The editor does, through `./labels`, at editor time, and nothing marks a
 * foundation that declares none.
 *
 * ⚖️ A NAME, A STEP'S `id` AND ITS `value` ARE DECLARED IN THE WILD, by foundations and in sites'
 * `theme.yml`, so they are append-only. Labels and descriptions are nobody's declaration, but reword
 * them with care: a foundation may copy them word for word to have them translated (`./labels`), and
 * one that copied the old words keeps them, shown as written. The locales are keyed by name and step
 * `id`, never by label.
 */

/**
 * @typedef {{ id: string, value: string, label: string }} LookStep
 * @typedef {{ name: string, label: string, description: string, default: string, options: LookStep[] }} Look
 */

/** @type {Look[]} */
export const LOOKS = [
  {
    name: 'shape',
    label: 'Corners',
    description: 'How round the corners of cards, pictures and buttons are, from square to round',
    default: '1',
    options: [
      { id: 'square', value: '0', label: 'Square' },
      { id: 'sharp', value: '0.5', label: 'Sharp' },
      { id: 'soft', value: '1', label: 'Soft' },
      { id: 'round', value: '2', label: 'Round' },
    ],
  },
  {
    name: 'depth',
    label: 'Shadows',
    description: 'How strong the shadows are, from none to strong',
    default: '1',
    options: [
      { id: 'none', value: '0', label: 'None' },
      { id: 'light', value: '0.6', label: 'Light' },
      { id: 'medium', value: '1', label: 'Medium' },
      { id: 'strong', value: '1.5', label: 'Strong' },
    ],
  },
  {
    name: 'space',
    label: 'Spacing',
    description: 'How much room sections leave around their content, from compact to spacious',
    default: '1',
    options: [
      { id: 'compact', value: '0.75', label: 'Compact' },
      { id: 'comfortable', value: '1', label: 'Comfortable' },
      { id: 'spacious', value: '1.33', label: 'Spacious' },
    ],
  },
  {
    name: 'type-headings',
    label: 'Heading size',
    description: 'How large the headings are, from modest to dramatic',
    default: '1',
    options: [
      { id: 'modest', value: '0.8', label: 'Modest' },
      { id: 'standard', value: '1', label: 'Standard' },
      { id: 'dramatic', value: '1.25', label: 'Dramatic' },
    ],
  },
  {
    name: 'type-lines',
    label: 'Line spacing',
    description: 'How much room there is between lines of text, from tight to relaxed',
    default: '1',
    options: [
      { id: 'tight', value: '0.9', label: 'Tight' },
      { id: 'normal', value: '1', label: 'Normal' },
      { id: 'relaxed', value: '1.12', label: 'Relaxed' },
    ],
  },
  {
    // Added to each heading's weight; 100 is a step of a typeface's weights.
    name: 'type-weight',
    label: 'Heading weight',
    description: "How heavy the headings are, from lighter to heaviest. A step shows only if the headings' font has that weight",
    default: '0',
    options: [
      { id: 'lighter', value: '-100', label: 'Lighter' },
      { id: 'standard', value: '0', label: 'Standard' },
      { id: 'bolder', value: '100', label: 'Bolder' },
      { id: 'heaviest', value: '200', label: 'Heaviest' },
    ],
  },
  {
    // Added to the large headings' letter-spacing, in em.
    name: 'type-letters',
    label: 'Heading letter spacing',
    description: 'How close together the letters of the large headings are, from tight to open',
    default: '0',
    options: [
      { id: 'tight', value: '-0.025', label: 'Tight' },
      { id: 'normal', value: '0', label: 'Normal' },
      { id: 'open', value: '0.025', label: 'Open' },
    ],
  },
]

const BY_NAME = new Map(LOOKS.map((look) => [look.name, look]))

/** The standard look variable of this name, or undefined. */
export function getLook(name) {
  return BY_NAME.get(name)
}

/** Whether `name` is a standard look variable's name. */
export function isLook(name) {
  return BY_NAME.has(name)
}
