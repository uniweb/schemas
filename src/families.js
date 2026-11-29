/**
 * Section families — the standard section types a foundation's component can
 * claim, so an editor can show the right illustration and a translated label.
 *
 * ⭐ THE SECTION TYPE IS THE COMPONENT NAME. `type: Hero` in frontmatter is what
 * an author picks, so the name is the signal that matters. A component named
 * from this list needs no declaration at all; `family:` in `meta.js` exists for
 * the ones whose name does not give it away — `ProfileHero`, `CvEntry`,
 * `PublicationsByYear`.
 *
 * ⛔ A FAMILY IS A CLAIM ABOUT SHAPE — never about entitlement, quality or
 * behaviour. Nothing acts on it: the build copies it, as written, into the
 * foundation schema an editor reads, and the runtime never sees it. A
 * foundation that declares none renders identically, and an unrecognized value
 * is legal: it falls back, it does not fail. Nobody waits on this list.
 * ⛔ *Until 2026-10-20 this said nothing in the build reads it — read as if the
 * schema did not carry it.*
 *
 * ⛔ EXACT MATCHING ONLY, HERE. An alias in the resolver is a silent guess —
 * map `Banner -> hero` and someone whose Banner is a cookie notice gets a
 * confidently wrong picture with no signal. Aliases, suffix-stripping and
 * near-miss suggestions live in `uniweb doctor`, where a human approves each
 * edit and a bad entry can be deleted. That boundary is the design, not a
 * detail — a change that moves alias matching in here undoes it.
 *
 * ⚖️ TWO DIFFERENT CONTRACTS LIVE IN ONE TABLE:
 *   - a family `id` is DECLARED in a `meta.js` in the wild, so the list is
 *     APPEND-ONLY. Removing or renaming one breaks that declaration.
 *   - a `group` and an `icon` are declared by NOBODY. Moving a family between
 *     groups, or giving it another icon, breaks nothing — the picker draws a
 *     different heading or picture — so both are freely revisable, and the
 *     grouping is expected to be revised.
 *
 * ⭐ EVERY FAMILY NAMES ITS ICON, SO A COMPONENT NEVER DOES (2026-10-20). The icon
 * is a framework icon name written `family-name` — `lu-quote` is the icon `quote`
 * of the ICON family `lu`, a library, not a section family — the vocabulary a
 * standard data schema's `icon` is written in. Where a family is the section that
 * shows a standard schema's records, it names that schema's icon: a
 * `testimonials` section and a testimonial are both `lu-quote`. ⛔ There is no
 * `icon:` in `meta.js`: icons picked per section, foundation by foundation, would
 * give one picker several styles and one shape several icons. A section with no
 * family gets the editor's generic icon, as it gets its generic illustration.
 */

/**
 * The groups, in picker order.
 *
 * ⭐ A GROUP IS A SCAN-REDUCTION DEVICE, NOT AN ONTOLOGY. Every family has an
 * illustration, so an author's real mode is visual scanning; the group's only
 * job is to cut some seventy pictures down to a dozen. The test is therefore "holding
 * intent X, does an author land in the right bucket on the first try?" — not
 * "is this the philosophically correct home?"
 *
 * ⛔ WHICH REQUIRES ONE AXIS, CONSISTENTLY. Groups sorted several ways at once
 * — some by who the section is for, some by how it is built, some by what is
 * inside it, some by what it does — cannot be predicted: an author guesses
 * wrong twice and stops browsing. `testimonials` is the case that shows it.
 * Filed by who it is for, it lands somewhere nobody narrowing toward "something
 * that builds trust" would ever look; filed by the move it makes, `convincing`.
 *
 * ⭐ THE AXIS IS THE MOVE THE AUTHOR IS MAKING ON THE PAGE, never what is inside
 * the section: a `hero` and a `statement` contain the same things and differ
 * entirely in purpose.
 *
 * ⚠️ The labels are English DEFAULTS and translation seeds, not the UI. They are
 * gerunds, and the series is what makes them work — "Acting" alone is ambiguous
 * in English; read after Opening, Explaining, Listing, Convincing it can only be
 * the gerund of `act`.
 *
 * ⭐ `description` IS USER-FACING TEXT, not a code comment. It is the one-line
 * answer to "what is an author DOING when they reach for this group", and it
 * renders as the subtitle under the heading. That makes it localizable, which is
 * why it has a key in `locales/` beside the label.
 */
export const GROUPS = [
  { id: 'opening', label: 'Opening', description: 'say what this page is' },
  { id: 'explaining', label: 'Explaining', description: 'your own words and pictures' },
  { id: 'listing', label: 'Listing', description: 'show many of something' },
  { id: 'convincing', label: 'Convincing', description: 'evidence and proof' },
  { id: 'acting', label: 'Acting', description: 'get the visitor to do something' },
  { id: 'navigating', label: 'Navigating', description: 'help them get around' },
  { id: 'embedding', label: 'Embedding', description: 'bring in something external' },
  { id: 'organizing', label: 'Organizing', description: 'arrange other content on the page' },
]

/**
 * The families, grouped for readability: `[id, label, icon]`. `FAMILIES` below is
 * the flat form.
 *
 * ⭐ THE LABEL IS WHAT AN AUTHOR READS; THE ID IS WHAT A DEVELOPER TYPES. They
 * diverge on purpose where the spoken word is not the natural token — `toc` /
 * "Table of Contents", `cta` / "Call to Action", `auth` / "Sign In".
 *
 * ⛔ NO SLASHES IN A LABEL. A slash hedges between two readings and a picker
 * heading cannot hedge. `estimate` carries the longer id for the same reason:
 * the bare word `quote` is ambiguous with a pull-quote, and a developer
 * reading it would declare the wrong one every time.
 *
 * ⛔ EVERY GROUP IS A ROLE THE SECTION TAKES ON THE PAGE, and a group that is
 * not one breaks the axis. There was a `building` group — "you supply the
 * substance" — for sections whose role varies with use. That described the
 * AUTHOR'S effort rather than the section's role, so it sorted by uncertainty
 * of role instead of by role, and it was retired.
 *
 * ⭐ THE TIE-BREAKER IS THE DOMINANT ROLE. A section usable in several roles sits
 * in the one it most often takes — the same rule as a `family:` value naming the
 * dominant shape. "It is not required to be used that way" is true of `hero` and
 * `stats` too, so it decides nothing. That is why `canvas` sits in `opening`:
 * its most natural use is an arresting hero.
 *
 * ⭐ `organizing` IS A ROLE, NOT A TECHNIQUE: the section's job on the page is to
 * arrange other content — into a grid, behind tabs, into collapsible panels.
 * `tabs` is there rather than in `navigating` because it organizes what is in
 * front of the visitor; `navigating` is getting around the site.
 */
const BY_GROUP = {
  opening: [
    ['hero', 'Hero', 'lu-captions'],
    ['profile', 'Profile', 'lu-user'],
    ['statement', 'Statement', 'lu-type'],
    ['announcement', 'Announcement', 'lu-megaphone'],
    ['countdown', 'Countdown', 'lu-timer'],
    ['marquee', 'Marquee', 'lu-move-horizontal'],
    ['canvas', 'Canvas', 'lu-shapes'],
  ],
  explaining: [
    ['article', 'Article', 'lu-newspaper'],
    ['detail', 'Detail', 'lu-zoom-in'],
    ['rich-text', 'Rich Text', 'lu-letter-text'],
    ['story', 'Story', 'lu-scroll-text'],
    ['editorial', 'Editorial', 'lu-feather'],
    ['figure', 'Figure', 'lu-image'],
    ['gallery', 'Gallery', 'lu-images'],
    ['video', 'Video', 'lu-circle-play'],
    ['code-block', 'Code Block', 'lu-code'],
    ['callout', 'Callout', 'lu-info'],
    ['steps', 'Steps', 'lu-list-ordered'],
    ['process', 'Process', 'lu-workflow'],
    ['roadmap', 'Roadmap', 'lu-milestone'],
    ['faq', 'FAQ', 'lu-circle-help'],
  ],
  listing: [
    ['card-grid', 'Card Grid', 'lu-layout-grid'],
    ['team', 'Team', 'lu-users'],
    ['products', 'Products', 'lu-shopping-bag'],
    ['services', 'Services', 'lu-concierge-bell'],
    ['jobs', 'Jobs', 'lu-briefcase'],
    ['schedule', 'Schedule', 'lu-calendar-days'],
    ['menu', 'Menu', 'lu-utensils'],
    ['social-feed', 'Social Feed', 'lu-rss'],
    ['changelog', 'Changelog', 'lu-history'],
    ['downloads', 'Downloads', 'lu-download'],
    ['bibliography', 'Bibliography', 'lu-book-open'],
    ['teaser', 'Teaser', 'lu-eye'],
    ['recommendations', 'Recommendations', 'lu-thumbs-up'],
  ],
  convincing: [
    ['features', 'Features', 'lu-sparkles'],
    ['testimonials', 'Testimonials', 'lu-quote'],
    ['evidence', 'Evidence', 'lu-badge-check'],
    ['logo-cloud', 'Logo Cloud', 'lu-handshake'],
    ['integrations', 'Integrations', 'lu-plug'],
    ['spotlight', 'Spotlight', 'lu-focus'],
    ['hotspots', 'Hotspots', 'lu-crosshair'],
    ['pricing', 'Pricing', 'lu-tag'],
    ['stats', 'Stats', 'lu-trending-up'],
    ['metrics', 'Metrics', 'lu-chart-column'],
    ['data-table', 'Data Table', 'lu-table'],
    ['comparison', 'Comparison', 'lu-scale'],
  ],
  acting: [
    ['cta', 'Call to Action', 'lu-mouse-pointer-click'],
    ['contact', 'Contact Form', 'lu-mail'],
    ['newsletter', 'Newsletter Signup', 'lu-mail-plus'],
    ['booking', 'Booking', 'lu-calendar-check'],
    ['wizard', 'Wizard', 'lu-wand-sparkles'],
    ['quiz', 'Quiz', 'lu-clipboard-check'],
    ['calculator', 'Calculator', 'lu-calculator'],
    ['estimate', 'Estimate Request', 'lu-receipt-text'],
    ['search', 'Search', 'lu-search'],
    ['auth', 'Sign In', 'lu-log-in'],
    ['paywall', 'Paywall', 'lu-lock'],
    ['app', 'App', 'lu-app-window'],
  ],
  navigating: [
    ['header', 'Header', 'lu-panel-top'],
    ['footer', 'Footer', 'lu-panel-bottom'],
    ['pathways', 'Pathways', 'lu-signpost'],
    ['toc', 'Table of Contents', 'lu-table-of-contents'],
  ],
  embedding: [
    ['map', 'Map', 'lu-map-pin'],
    ['embed', 'Embed', 'lu-frame'],
    ['raw-code', 'Raw HTML', 'lu-square-code'],
    ['widget', 'Widget', 'lu-puzzle'],
  ],
  organizing: [
    ['grid', 'Grid', 'lu-columns3'],
    ['tabs', 'Tabs', 'lu-notebook-tabs'],
    ['accordion', 'Accordion', 'lu-list-collapse'],
  ],
}

/**
 * What each family is, in a phrase, so two that overlap can be told apart (`spotlight` from
 * `features`, `steps` from `process`). Editors show it beside the family's picture, `@uniweb/agent`
 * tells an agent with it, and the assessment's check for two types doing one job reads it.
 *
 * ⚖️ NOBODY DECLARES A DEFINITION, so it is freely reworded, as a group or an icon is. Each starts
 * in lower case and ends with no period: it reads after the family's name.
 */
const DEFINITIONS = {
  hero: 'the opening of a page: its title, a line or two and what to do next, often over or beside a picture',
  profile: 'a person or an organization introduced, with their name, their picture and a few words',
  statement: 'one sentence that matters, set large, such as a mission or a quote',
  announcement: 'a short notice above the page, such as news, an offer or a closure',
  countdown: 'the time left until a moment, such as an event, a launch or the end of a sale',
  marquee: 'a line of words or logos that scrolls across the page',
  canvas: 'a scene composed freely of shapes, pictures and words',
  article: 'a long piece of writing with its title, its author and its date',
  detail: 'one thing in full, such as a product, a service, an event, a place or a project: its facts and its description, often on a page of its own',
  'rich-text': "the page's own text, with its headings, lists, pictures and links",
  story: "the site's own account, in parts told in order, such as where it began and what it believes",
  editorial: 'writing set to be read as in a magazine, with its lead, quotes and pictures',
  figure: 'one picture or diagram with its caption',
  gallery: 'many pictures to browse, in a grid or one after another',
  video: 'a video to watch, with its title and a few words',
  'code-block': 'code to read or copy, with its language',
  callout: 'a note set apart from the text around it, such as a tip or a warning',
  steps: 'what a visitor does, in order, such as how to book or how to start',
  process: 'how the work is done for the visitor, stage by stage, from the first call to the finished job',
  roadmap: 'moments on a timeline, each with its date, such as a history or what is planned',
  faq: 'the questions people ask, each with its answer',
  'card-grid': 'many entries of one kind, each a card that leads to more, such as articles or projects with pages of their own',
  team: 'the people behind the site, each with their picture, name and role',
  products: 'things for sale, each with its picture, name and price',
  services: 'what the site does for its clients, each in a few words and, when it has them, with its price and how long it takes',
  jobs: 'open positions, each with its title, its place and how to apply',
  schedule: "what happens when, such as an event's program or a week's timetable",
  menu: 'what a restaurant or a café serves, in groups, each dish with its price',
  'social-feed': 'the latest posts of a social media account',
  changelog: 'what changed in each version, the newest first',
  downloads: 'files to download, each with its name and size',
  bibliography: 'publications or references, each cited in full',
  teaser: 'a few entries from elsewhere on the site, leading to the rest',
  recommendations: 'entries related to the one on the page, to read or see next',
  features: 'several reasons to choose, side by side, each a short title and a line, often with an icon',
  testimonials: 'what customers say, each quote with who said it',
  evidence: 'what backs a claim, such as awards, certifications, press or results',
  'logo-cloud': 'the logos of clients, partners or sponsors',
  integrations: 'the tools and services a product works with, each with its logo',
  spotlight: 'one thing, a product, a service, a person or an idea, in a few words beside, above or behind its picture',
  hotspots: 'a picture with points on it, each opening a few words about that part',
  pricing: 'plans or packages side by side, each with its price and what it includes',
  stats: 'a few numbers that matter, each with what it counts',
  metrics: 'figures that change over time, shown as charts',
  'data-table': 'rows and columns of data to read, sort or search',
  comparison: 'two or more options set against each other, point by point',
  cta: 'an invitation to act, in a few words and a button',
  contact: 'how to get in touch: the details, a map or a form',
  newsletter: "a sign-up for the site's emails",
  booking: 'a time or a place to reserve',
  wizard: 'a task done in steps, one question at a time',
  quiz: 'questions that test what a visitor knows, with a score',
  calculator: 'numbers a visitor enters, and the result worked out',
  estimate: 'a request for a quote, with what the job needs',
  search: 'a box to search the site, with its results',
  auth: 'signing in or signing up',
  paywall: 'a gate before content for members or subscribers, saying how to get in',
  app: 'an application that runs in the page, such as a dashboard or a tool',
  header: "the top of every page: the site's name and its menu",
  footer: 'the bottom of every page: links, contact details and the fine print',
  pathways: "where to go next: the site's parts, each with a few words and its link",
  toc: "the page's headings in a list, to jump to each",
  map: 'a map with places marked on it',
  embed: 'content from another site shown in the page, such as a video, a post or a document',
  'raw-code': 'a piece of HTML or a script written for the page, such as a snippet another service gives',
  widget: 'a ready-made tool from another service, such as a chat or a feed of reviews',
  grid: 'other sections set side by side in a grid',
  tabs: 'other sections under tabs, one shown at a time',
  accordion: 'other sections that open one at a time',
}

/**
 * The settings that choose a section's arrangement, each a name that means the same in every family
 * that has it, and its values. `layout` is every family's arrangement, with values of each family's
 * own (`ARRANGEMENTS`); the others carry their values here.
 *
 * ⭐ A FOUNDATION HONOURS ONE BY DECLARING IT, as a param of that name in a type's `meta.js`, with
 * the values it offers: fewer of them, or values of its own beside them. A param of that name with
 * none of these values follows nothing, since the names are common words a type may use as it means. Editor time only, like the
 * rest of this list: the runtime never reads it, and a section's content holds the value as it holds
 * any param's (`layout: beside`), so it costs no site anything.
 *
 * ⚖️ A NAME AND ITS VALUES ARE DECLARED IN THE WILD, as a family id is, so they are append-only.
 * Labels are nobody's declaration, but reword them with care: a foundation may copy them word for word
 * to have them translated (`./labels`), and one that copied the old words keeps them, shown as written.
 */
export const SETTINGS = [
  { name: 'layout', label: 'Arrangement' },
  {
    name: 'side',
    label: 'Where the picture sits',
    options: [
      { value: 'right', label: 'On the right' },
      { value: 'left', label: 'On the left' },
    ],
  },
  {
    name: 'columns',
    label: 'Columns',
    options: [
      { value: '2', label: 'Two' },
      { value: '3', label: 'Three' },
      { value: '4', label: 'Four' },
    ],
  },
  {
    name: 'align',
    label: 'Text alignment',
    options: [
      { value: 'left', label: 'Left' },
      { value: 'center', label: 'Centred' },
    ],
  },
  {
    name: 'picture',
    label: 'Shape of the pictures',
    options: [
      { value: 'portrait', label: 'Portrait' },
      { value: 'landscape', label: 'Landscape' },
      { value: 'square', label: 'Square' },
      { value: 'round', label: 'Round' },
    ],
  },
]

/**
 * Twelve families, each with its arrangements (`layout`'s values, in an author's words) and the
 * other settings it takes. Following them is a foundation's choice, made by the values it offers. Among `layout`'s values, `beside` is the picture
 * beside the words, `stacked` one above the other, centred, and `over` the words over the picture,
 * in every family that has them.
 */
const ARRANGEMENTS = {
  hero: {
    layout: [
      ['over', 'Words over the picture'],
      ['beside', 'Picture beside the words'],
      ['stacked', 'Picture under the words, centred'],
      ['grid', 'A grid of pictures beside the words'],
      ['text', 'Words alone'],
    ],
    with: ['side', 'align'],
  },
  spotlight: {
    layout: [
      ['beside', 'The picture beside the words'],
      ['stacked', 'The picture above the words, centred'],
      ['over', 'The picture behind the words'],
    ],
    with: ['side', 'picture'],
  },
  features: {
    layout: [
      ['grid', 'A grid of points with their icons'],
      ['list', 'A list, each icon beside its words'],
      ['alternating', "Rows that alternate the picture's side"],
      ['cards', 'Cards'],
    ],
    with: ['columns', 'side'],
  },
  'card-grid': {
    layout: [
      ['cards', 'Cards with the picture on top'],
      ['tiles', 'Tiles, the title over the picture'],
      ['icons', 'Plain cards with an icon'],
      ['list', 'A list'],
    ],
    with: ['columns'],
  },
  testimonials: {
    layout: [
      ['grid', 'A grid of quotes'],
      ['lead', 'One large quote, the rest beside it'],
      ['slider', 'A row, one quote at a time'],
      ['beside', 'The quotes beside a picture'],
    ],
    with: [],
  },
  team: {
    layout: [
      ['portraits', 'A grid of portraits'],
      ['cards', 'On cards'],
      ['list', 'One to a row'],
    ],
    with: ['columns', 'picture'],
  },
  faq: {
    layout: [
      ['accordion', 'Questions that open one at a time'],
      ['columns', 'Two columns, answers in full'],
      ['list', 'A plain list'],
    ],
    with: [],
  },
  cta: {
    layout: [
      ['band', 'A band across the page'],
      ['beside', 'The words and the button side by side'],
      ['card', 'A card inside the page'],
      ['centered', 'Centred'],
      ['over', 'Over a picture'],
    ],
    with: [],
  },
  contact: {
    layout: [
      ['alone', 'The details alone'],
      ['beside', 'Beside the map or the form'],
      ['over', 'On a card over the map'],
      ['stacked', 'Under the map'],
    ],
    with: ['side'],
  },
  'rich-text': {
    layout: [
      ['narrow', 'A narrow reading column'],
      ['wide', 'A wide column'],
      ['contents', 'Beside the list of headings'],
    ],
    with: [],
  },
  header: {
    layout: [
      ['right', 'The menu on the right'],
      ['center', 'The menu in the centre'],
      ['left', 'The menu on the left, beside your name'],
      ['split', 'Your name in the middle, the menu either side'],
      ['below', 'Your name centred, the menu under it'],
    ],
    with: [],
  },
  footer: {
    layout: [
      ['columns', 'Columns of links'],
      ['band', 'A closing band above the columns'],
      ['row', 'A single row'],
    ],
    with: [],
  },
}

const SETTING_BY_NAME = new Map(SETTINGS.map((s) => [s.name, s]))

/** A family's settings, `layout` first with its own values, then the shared ones it takes. */
function settingsOf(id) {
  const arrangement = ARRANGEMENTS[id]
  if (!arrangement) return []
  const layout = SETTING_BY_NAME.get('layout')
  return [
    { name: layout.name, label: layout.label, options: arrangement.layout.map(([value, label]) => ({ value, label })) },
    ...arrangement.with.map((name) => SETTING_BY_NAME.get(name)),
  ]
}

/**
 * Every family, flat, in picker order: what it is (`definition`) and the settings that choose its
 * arrangement (`settings`, `[]` for a family with none standard).
 * @type {{id: string, label: string, group: string, icon: string, definition: string,
 *   settings: {name: string, label: string, options: {value: string, label: string}[]}[]}[]}
 */
export const FAMILIES = GROUPS.flatMap(({ id: group }) =>
  BY_GROUP[group].map(([id, label, icon]) => ({ id, label, group, icon, definition: DEFINITIONS[id], settings: settingsOf(id) })),
)

const BY_ID = new Map(FAMILIES.map(f => [f.id, f]))
const GROUP_BY_ID = new Map(GROUPS.map(g => [g.id, g]))

/** The family with this id, or undefined. */
export function getFamily(id) {
  return BY_ID.get(id)
}

/** Whether `id` is a known family. */
export function isFamily(id) {
  return BY_ID.has(id)
}

/** The group with this id, or undefined. */
export function getGroup(id) {
  return GROUP_BY_ID.get(id)
}

/**
 * A component name, in kebab.
 *
 * ⛔ EXPORTED BECAUSE IT MUST EXIST ONCE. `uniweb doctor` normalizes the same
 * names before its alias and suffix steps; a second implementation would give
 * two answers to "which illustration is this", and they would drift silently
 * because a wrong illustration is not an error.
 *
 * `CardGrid` -> `card-grid` · `search_modal` -> `search-modal` · `FAQ` -> `faq`
 * · `APIReference` -> `api-reference` (the second regex is what splits a run of
 * capitals before a word, without which it would be `apireference`).
 */
export function normalizeName(name) {
  if (typeof name !== 'string') return ''
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

/**
 * Resolve a component to its family.
 *
 * A declaration always beats the name; an unrecognized declaration resolves to
 * nothing and is reported in `unknown` rather than thrown — §1 of the contract:
 * an unrecognized value is legal.
 *
 * ⭐ `source` IS NOT DECORATION. `doctor`'s coverage line has to say HOW each
 * section resolved, and a picker may treat a name-inferred match differently
 * from a declared one.
 *
 * @param {{name?: string, family?: string}} component - a schema.json entry
 * @returns {{id: string|null, label: string|null, group: string|null, icon: string|null,
 *            source: 'declared'|'name'|null, unknown: string|null}}
 */
export function resolveFamily(component) {
  const miss = { id: null, label: null, group: null, icon: null, source: null, unknown: null }
  if (!component || typeof component !== 'object') return miss

  const declared = typeof component.family === 'string' ? component.family.trim() : ''
  if (declared) {
    const hit = BY_ID.get(declared)
    return hit
      ? { id: hit.id, label: hit.label, group: hit.group, icon: hit.icon, source: 'declared', unknown: null }
      : { ...miss, unknown: declared }
  }

  const hit = BY_ID.get(normalizeName(component.name))
  return hit
    ? { id: hit.id, label: hit.label, group: hit.group, icon: hit.icon, source: 'name', unknown: null }
    : miss
}
