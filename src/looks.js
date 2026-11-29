/**
 * The standard look variables: names a foundation gives the variables it declares for its corners,
 * shadows, spacing and type, so an author who changes foundation finds the same settings, an agent
 * knows them without reading each foundation, and an editor shows them the same way everywhere.
 *
 * ⭐ A FOUNDATION HONOURS ONE BY DECLARING IT in `main.js` `vars`, under this name and with these
 * values, and a site sets it in `theme.yml` `vars:` like any of the foundation's variables. The theme
 * writes it as a CSS variable, as it writes every foundation variable, so it costs no site anything.
 * Each value is a number the foundation multiplies its own sizes by, `calc(1.25rem * var(--shape, 1))`:
 * at the default, `1`, a foundation keeps its own design, and a step moves it in proportion.
 *
 * ⛔ THE RUNTIME NEVER READS THIS LIST. The build, the editor and `@uniweb/agent` do, at editor time.
 *
 * ⚖️ A NAME, A STEP'S `id` AND ITS `value` ARE DECLARED IN THE WILD, by foundations and in sites'
 * `theme.yml`, so they are append-only. Labels and descriptions are nobody's declaration and are
 * freely reworded; the locales are keyed by name and step `id`, never by label.
 */

/**
 * @typedef {{ id: string, value: string, label: string }} LookStep
 * @typedef {{ name: string, label: string, description: string, default: string, options: LookStep[] }} Look
 */

/** @type {Look[]} */
export const LOOKS = [
  {
    name: 'shape',
    label: 'Shape',
    description: 'How round the corners of cards, pictures and buttons are',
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
    label: 'Depth',
    description: 'How strong the shadows are',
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
    description: 'How much room sections leave around their content',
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
    description: 'How large the headings are',
    default: '1',
    options: [
      { id: 'modest', value: '0.8', label: 'Modest' },
      { id: 'standard', value: '1', label: 'Standard' },
      { id: 'dramatic', value: '1.25', label: 'Dramatic' },
    ],
  },
  {
    name: 'type-lines',
    label: 'Line height',
    description: 'How much room there is between lines of text',
    default: '1',
    options: [
      { id: 'tight', value: '0.9', label: 'Tight' },
      { id: 'normal', value: '1', label: 'Normal' },
      { id: 'relaxed', value: '1.12', label: 'Relaxed' },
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
