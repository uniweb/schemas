/**
 * A STANDARD RECORD AS SCHEMA.ORG JSON-LD: the node a section states for a record it shows.
 *
 * Framework writes what the site and the page are into the prerendered head. What a section shows,
 * a foundation states with kit's `<StructuredData>`. A section showing a standard record would
 * otherwise rebuild the same mapping each time (a location's address parts, geo point and opening
 * hours, an article's author, an event's place), so each standard type carries its mapping here,
 * against its own fields. A section states a record in one call: kit's `recordStructuredData`, which
 * adds the page's `@id`s and makes addresses absolute.
 *
 * ⭐ DERIVED FROM THE RECORD AS SERVED: its brief's fields at the top (a list's record), or whole
 * (`{ brief, body }`, for a data key that declares `whole: true`). Nothing is authored, and what the
 * record leaves empty is left out, so the node states only what the page shows.
 *
 * ⭐ AND BACK: `fromStructuredData` reads schema.org JSON-LD, ours or another site's, as standard
 * records (at the end of this file), for whoever reads a site: a network listing its members, an
 * import, an assistant.
 *
 * ⭐ PURE: no dependency and no site. What only the page knows comes in `options`:
 * - `ids`: the `@id`s of the head's nodes, `{ site, publisher, page }`;
 * - `absolute(path)`: an address made absolute on the site's;
 * - `url`: the record's own page, when it has one, and `main` when it is that page's subject;
 * - `type`: a more specific schema.org type (`Dentist` for a location, `BlogPosting` for an article);
 * - `currency`: an ISO code, for a product's price.
 *
 * @module @uniweb/schemas/structured-data
 */

const isMap = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

/** A trimmed string, or null. */
function text(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

/** A value as a list: an array as is, one value as a list of one, nothing as none. */
function list(value) {
  if (Array.isArray(value)) return value
  return value === undefined || value === null || value === '' ? [] : [value]
}

/** A value without its empty parts, at every depth: null, undefined, '', [] and {}. */
function compact(value) {
  if (Array.isArray(value)) {
    const items = value.map(compact).filter((item) => item !== undefined)
    return items.length ? items : undefined
  }
  if (isMap(value)) {
    const out = {}
    for (const [key, entry] of Object.entries(value)) {
      const kept = compact(entry)
      if (kept !== undefined) out[key] = kept
    }
    return Object.keys(out).length ? out : undefined
  }
  return value === null || value === undefined || value === '' ? undefined : value
}

/** A record's fields wherever its sections put them: at the top (a brief), or in `brief` and `body`. */
function fieldsOf(record) {
  if (!isMap(record)) return {}
  return { ...record, ...(isMap(record.brief) ? record.brief : {}), ...(isMap(record.body) ? record.body : {}) }
}

/** Plain text from a rich-text document (ProseMirror JSON): its text, with a space between blocks. */
function richText(doc) {
  if (typeof doc === 'string') return text(doc)
  const parts = []
  const walk = (node) => {
    if (!isMap(node)) return
    if (node.type === 'text' && typeof node.text === 'string') parts.push(node.text)
    else if (node.type === 'hardBreak') parts.push(' ')
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child)
      if (node.type !== 'text' && node.type !== 'doc') parts.push(' ')
    }
  }
  walk(doc)
  return text(parts.join('').replace(/\s+/g, ' '))
}

/** Plain text from Markdown source: its words, without the marks that format them. */
function markdownText(source) {
  if (typeof source !== 'string') return null
  return text(
    source
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/gm, '')
      .replace(/(\*\*|__|\*|_|~~|`)/g, '')
      .replace(/\s+/g, ' ')
  )
}

/** An image field as an address: a string as is, or a picture's `url` (or `src`). */
function imageOf(value, absolute) {
  const address = typeof value === 'string' ? value : isMap(value) ? value.url ?? value.src : null
  return typeof address === 'string' && address ? absolute(address) : null
}

/** A link made absolute; null when it isn't one. */
function linkOf(value, absolute) {
  return typeof value === 'string' && value.trim() ? absolute(value.trim()) : null
}

const person = (name) => (text(name) ? { '@type': 'Person', name: text(name) } : null)

/** A location's address in parts, as schema.org's; null when it has none. */
function postalAddress(value) {
  if (!isMap(value)) return null
  const address = {
    '@type': 'PostalAddress',
    streetAddress: text(value.street),
    addressLocality: text(value.locality),
    addressRegion: text(value.region),
    postalCode: text(value.postal_code),
    addressCountry: text(value.country),
  }
  return Object.keys(compact(address)).length > 1 ? address : null
}

/** A location's point on a map, or null. */
function geoOf(f) {
  return typeof f.latitude === 'number' && typeof f.longitude === 'number'
    ? { '@type': 'GeoCoordinates', latitude: f.latitude, longitude: f.longitude }
    : null
}
const ref = (id) => (id ? { '@id': id } : null)
const DAYS = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }

/** The weekly hours and closed dates of a location, as schema.org's opening hours. */
function openingHours(hours) {
  if (!isMap(hours)) return { regular: [], special: [] }
  const regular = []
  for (const line of list(hours.week)) {
    const day = DAYS[line?.day]
    if (!day) continue
    for (const interval of list(line.open)) {
      const match = typeof interval === 'string' && interval.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/)
      if (match) regular.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${day}`, opens: match[1], closes: match[2] })
    }
  }
  const special = list(hours.closed)
    .map(text)
    .filter(Boolean)
    .map((date) => ({ '@type': 'OpeningHoursSpecification', validFrom: date, validThrough: date, opens: '00:00', closes: '00:00' }))
  return { regular, special }
}

/** A social handle or address as a profile's address. */
function profileUrl(network, value) {
  const handle = text(value)
  if (!handle) return null
  if (/^https?:\/\//i.test(handle)) return handle
  const bare = handle.replace(/^@/, '')
  switch (network) {
    case 'twitter':
      return `https://x.com/${bare}`
    case 'github':
      return `https://github.com/${bare}`
    case 'linkedin':
      return `https://www.linkedin.com/in/${bare}`
    case 'bluesky':
      return `https://bsky.app/profile/${bare}`
    case 'mastodon': {
      const [user, server] = bare.split('@')
      return user && server ? `https://${server}/@${user}` : null
    }
    default:
      return null
  }
}

/** A price written as a number, or null when it is text ("From $40", "Free"). */
function priceOf(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return typeof value === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(value) ? Number(value) : null
}

const EVENT_STATUS = {
  scheduled: 'https://schema.org/EventScheduled',
  cancelled: 'https://schema.org/EventCancelled',
  postponed: 'https://schema.org/EventPostponed',
}

const PUBLICATION_TYPES = {
  article: 'ScholarlyArticle',
  paper: 'ScholarlyArticle',
  preprint: 'ScholarlyArticle',
  book: 'Book',
  chapter: 'Chapter',
  thesis: 'Thesis',
  report: 'Report',
  poster: 'CreativeWork',
}

/**
 * Each standard type's mapping: `(fields, context) → node`. The context holds `ids`, `absolute`,
 * `url` (the record's own page, absolute) and the options a section gave.
 */
const MAPPINGS = {
  location(f, c) {
    if (f.kind === 'area') {
      return {
        '@type': 'Place',
        name: text(f.name),
        description: text(f.summary) ?? text(f.coverage),
        url: c.url,
      }
    }
    const hours = openingHours(f.hours)
    const link = linkOf(f.link, c.absolute)
    return {
      '@type': c.type ?? 'LocalBusiness',
      name: text(f.name),
      description: text(f.summary) ?? richText(f.description),
      image: imageOf(f.image, c.absolute),
      address: postalAddress(f.address),
      geo: geoOf(f),
      telephone: text(f.phone),
      email: text(f.email),
      url: c.url ?? link,
      sameAs: c.url && link ? [link] : null,
      openingHoursSpecification: hours.regular,
      specialOpeningHoursSpecification: hours.special,
    }
  },

  article(f, c) {
    return {
      '@type': c.type ?? 'Article',
      headline: text(f.title),
      description: text(f.excerpt) ?? richText(f.content),
      image: imageOf(f.image, c.absolute),
      author: person(f.author),
      datePublished: text(f.date),
      dateModified: text(f.updated),
      keywords: list(f.tags).map(text).filter(Boolean),
      publisher: ref(c.ids.publisher),
      url: c.url,
    }
  },

  event(f, c) {
    const place = isMap(f.location) ? f.location : {}
    const online = place.virtual === true
    const registration = isMap(f.registration) ? f.registration : {}
    const organizer = isMap(f.organizer) ? f.organizer : {}
    return {
      '@type': c.type ?? 'Event',
      name: text(f.title),
      description: text(f.shortDescription) ?? markdownText(f.description),
      startDate: text(f.startDate),
      endDate: text(f.endDate),
      eventStatus: EVENT_STATUS[f.status] ?? null,
      eventAttendanceMode: Object.keys(place).length
        ? `https://schema.org/${online ? 'Online' : 'Offline'}EventAttendanceMode`
        : null,
      location: online
        ? { '@type': 'VirtualLocation', url: linkOf(place.url, c.absolute) }
        : text(place.name) || text(place.address) || text(place.city)
          ? {
              '@type': 'Place',
              name: text(place.name),
              address: {
                '@type': 'PostalAddress',
                streetAddress: text(place.address),
                addressLocality: text(place.city),
                addressCountry: text(place.country),
              },
            }
          : null,
      image: imageOf(f.image, c.absolute),
      organizer: text(organizer.name)
        ? { '@type': 'Organization', name: text(organizer.name), url: linkOf(organizer.url, c.absolute), email: text(organizer.email) }
        : null,
      offers: linkOf(registration.url, c.absolute) || priceOf(registration.price) !== null
        ? {
            '@type': 'Offer',
            url: linkOf(registration.url, c.absolute),
            price: priceOf(registration.price),
            priceCurrency: priceOf(registration.price) !== null ? text(c.currency) : null,
            validThrough: text(registration.deadline),
          }
        : null,
      keywords: list(f.tags).map(text).filter(Boolean),
      url: c.url,
    }
  },

  person(f, c) {
    const website = linkOf(f.website, c.absolute)
    const social = isMap(f.social) ? f.social : {}
    const profiles = ['twitter', 'linkedin', 'github', 'mastodon', 'bluesky'].map((network) => profileUrl(network, social[network]))
    return {
      '@type': 'Person',
      name: text(f.name),
      jobTitle: text(f.role),
      description: text(f.shortBio) ?? markdownText(f.bio),
      image: imageOf(f.avatar, c.absolute),
      email: text(f.email),
      telephone: text(f.phone),
      url: c.url ?? website,
      sameAs: [...(c.url && website ? [website] : []), ...profiles.filter(Boolean)],
    }
  },

  product(f, c) {
    const price = priceOf(f.price)
    return {
      '@type': c.type ?? 'Product',
      name: text(f.name),
      description: text(f.summary) ?? richText(f.description),
      image: [imageOf(f.image, c.absolute), ...list(f.gallery).map((picture) => imageOf(picture, c.absolute))].filter(Boolean),
      keywords: list(f.tags).map(text).filter(Boolean),
      offers:
        price !== null || typeof f.available === 'boolean'
          ? {
              '@type': 'Offer',
              price,
              priceCurrency: price !== null ? text(c.currency) : null,
              availability:
                typeof f.available === 'boolean'
                  ? `https://schema.org/${f.available ? 'InStock' : 'OutOfStock'}`
                  : null,
              url: c.url ?? linkOf(f.url, c.absolute),
            }
          : null,
      url: c.url ?? linkOf(f.url, c.absolute),
    }
  },

  service(f, c) {
    return {
      '@type': c.type ?? 'Service',
      name: text(f.name),
      description: text(f.summary) ?? richText(f.description),
      image: imageOf(f.image, c.absolute),
      provider: ref(c.ids.publisher),
      url: c.url,
    }
  },

  testimonial(f, c) {
    const rating = typeof f.rating === 'number' && f.rating > 0 ? f.rating : null
    return {
      '@type': 'Review',
      reviewBody: text(f.quote),
      author: text(f.name) ? { '@type': 'Person', name: text(f.name), description: text(f.context) } : null,
      reviewRating: rating ? { '@type': 'Rating', ratingValue: rating, bestRating: 5 } : null,
      datePublished: text(f.date),
      itemReviewed: ref(c.ids.publisher),
      url: c.url ?? linkOf(f.url, c.absolute),
    }
  },

  publication(f, c) {
    const venue = isMap(f.venue) ? f.venue : {}
    const doi = text(f.doi)
    const arxiv = text(f.arxiv)
    return {
      '@type': c.type ?? PUBLICATION_TYPES[f.type] ?? 'ScholarlyArticle',
      headline: text(f.title),
      name: text(f.title),
      inLanguage: text(f.language),
      author: list(f.authors)
        .filter(isMap)
        .map((author) => ({
          '@type': 'Person',
          name: text(author.name),
          affiliation: text(author.affiliation) ? { '@type': 'Organization', name: text(author.affiliation) } : null,
          sameAs: text(author.orcid) ? (/^https?:/.test(author.orcid) ? author.orcid : `https://orcid.org/${text(author.orcid)}`) : null,
        }))
        .filter((author) => author.name),
      abstract: markdownText(f.abstract),
      keywords: list(f.keywords).map(text).filter(Boolean),
      datePublished: text(f.date),
      isPartOf: text(venue.name) ? { '@type': venue.type === 'journal' ? 'Periodical' : 'CreativeWork', name: text(venue.name) } : null,
      publisher: text(venue.publisher) ? { '@type': 'Organization', name: text(venue.publisher) } : null,
      pagination: text(venue.pages),
      isbn: text(f.isbn),
      image: imageOf(f.image, c.absolute),
      sameAs: [doi ? (/^https?:/.test(doi) ? doi : `https://doi.org/${doi}`) : null, arxiv ? (/^https?:/.test(arxiv) ? arxiv : `https://arxiv.org/abs/${arxiv}`) : null].filter(Boolean),
      url: c.url ?? linkOf(f.url, c.absolute),
    }
  },

  // Something held every week at a set time is an event with a schedule (schema.org's
  // `eventSchedule`), which says its days and hours, its season and the days it is not held, and
  // takes the dates an event of one date would state. What is held, where and with whom come through
  // its references, each as its card.
  session(f, c) {
    const service = isMap(f.service) ? fieldsOf(f.service) : {}
    const place = isMap(f.location) ? fieldsOf(f.location) : {}
    const time = typeof f.time === 'string' ? f.time.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/) : null
    const days = list(f.days).map((day) => DAYS[day]).filter(Boolean)
    const online = f.online === true
    const full = f.status === 'full'
    const link = linkOf(f.link, c.absolute)
    const where = { '@type': 'Place', name: text(place.name), address: postalAddress(place.address), geo: geoOf(place) }
    return {
      '@type': c.type ?? 'Event',
      name: text(f.name) ?? text(service.name),
      description: text(service.summary),
      image: imageOf(service.image, c.absolute),
      eventSchedule:
        days.length && time
          ? {
              '@type': 'Schedule',
              repeatFrequency: 'P1W',
              byDay: days.map((day) => `https://schema.org/${day}`),
              startTime: time[1],
              endTime: time[2],
              startDate: text(f.from),
              endDate: text(f.until),
              exceptDate: list(f.except).map(text).filter(Boolean),
              scheduleTimezone: text(f.timezone) ?? text(place.timezone),
            }
          : null,
      eventStatus: f.status === 'paused' ? 'https://schema.org/EventPostponed' : null,
      eventAttendanceMode: online
        ? 'https://schema.org/OnlineEventAttendanceMode'
        : Object.keys(compact(where)).length > 1
          ? 'https://schema.org/OfflineEventAttendanceMode'
          : null,
      location: online ? (link ? { '@type': 'VirtualLocation', url: link } : null) : Object.keys(compact(where)).length > 1 ? where : null,
      performer: list(f.people).filter(isMap).map((one) => person(fieldsOf(one).name)).filter(Boolean),
      audience: text(f.audience) ? { '@type': 'Audience', audienceType: text(f.audience) } : null,
      organizer: ref(c.ids.publisher),
      offers:
        (link && !online) || full
          ? { '@type': 'Offer', url: online ? null : link, availability: full ? 'https://schema.org/SoldOut' : null }
          : null,
      url: c.url ?? link,
    }
  },

  offer(f, c) {
    // The place it is offered at, as a session states where it is held: a reference arrives as the
    // place's record, and one that arrives as a bare name states nothing.
    const place = isMap(f.location) ? fieldsOf(f.location) : {}
    const where = { '@type': 'Place', name: text(place.name), address: postalAddress(place.address), geo: geoOf(place) }
    return {
      '@type': c.type ?? 'Offer',
      name: text(f.title),
      description: text(f.summary) ?? markdownText(f.details),
      image: imageOf(f.image, c.absolute),
      validFrom: text(f.from),
      validThrough: text(f.until),
      availableAtOrFrom: Object.keys(compact(where)).length > 1 ? where : null,
      offeredBy: ref(c.ids.publisher),
      url: linkOf(f.link, c.absolute) ?? c.url,
    }
  },
}

/** The academic types' mappings, apart from the standard ones': both sets have a publication. */
const ACADEMIC_MAPPINGS = {
  // An author is a name, and where it appeared is one too, so it states what a standard publication
  // does once its fields are under that one's names. Its abstract is a rich-text document.
  publication(f, c) {
    const details = isMap(f.details) ? f.details : {}
    const venue = { name: f.published_in, type: f.type === 'article' ? 'journal' : null, pages: f.pages, publisher: f.publisher }
    const node = MAPPINGS.publication({ ...f, isbn: details.isbn, arxiv: details.arxiv, venue, authors: list(f.authors).map((name) => ({ name })) }, c)
    return { ...node, abstract: isMap(f.about) ? richText(f.about.abstract) : null }
  },
}

const MAPPED = { '@std': MAPPINGS, '@academic': ACADEMIC_MAPPINGS }

/** The standard types that carry a schema.org mapping, by their full name. */
export const STRUCTURED_DATA_TYPES = Object.freeze(
  Object.entries(MAPPED).flatMap(([scope, mappings]) => Object.keys(mappings).map((name) => `${scope}/${name}`))
)

/**
 * A standard record as the schema.org node a section states for it, or null when its type has no
 * mapping or the record states nothing.
 *
 * @param {string} type - `@std/event`, or `event`, or `@academic/publication`
 * @param {Object} record - as a section receives it: its brief's fields at the top, or whole
 * @param {Object} [options]
 * @param {{ site?: string|null, publisher?: string|null, page?: string|null }} [options.ids] - the head's `@id`s
 * @param {(path: string) => string|null} [options.absolute] - an address made absolute on the site's
 * @param {string} [options.url] - the record's own page, absolute
 * @param {boolean} [options.main] - the record is its page's subject (`mainEntityOfPage`)
 * @param {string} [options.type] - a more specific schema.org type
 * @param {string} [options.currency] - an ISO code, for a price
 * @returns {Object|null}
 *
 * @example
 * standardStructuredData('@std/location', record, { ids, absolute, type: 'Dentist' })
 * // → { '@type': 'Dentist', name, address: { '@type': 'PostalAddress', … }, geo, openingHoursSpecification: [ … ] }
 */
export function standardStructuredData(type, record, options = {}) {
  const [, scope = '@std', name = ''] = (typeof type === 'string' && /^(?:(@[^/]+)\/)?(.+)$/.exec(type)) || []
  const mapping = Object.hasOwn(MAPPED, scope) && Object.hasOwn(MAPPED[scope], name) ? MAPPED[scope][name] : null
  if (!mapping || !isMap(record)) return null
  const absolute = typeof options.absolute === 'function' ? (path) => options.absolute(path) ?? null : (path) => path
  const url = text(options.url)
  const context = {
    ids: isMap(options.ids) ? options.ids : {},
    absolute,
    url,
    type: typeof options.type === 'string' && /^[A-Z][A-Za-z]+$/.test(options.type) ? options.type : null,
    currency: options.currency,
  }
  const node = mapping(fieldsOf(record), context)
  if (url) node['@id'] = `${url}#${name}`
  if (options.main && context.ids.page) node.mainEntityOfPage = { '@id': context.ids.page }
  const kept = compact(node)
  return kept && Object.keys(kept).some((key) => !key.startsWith('@')) ? kept : null
}


// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE REVERSE: schema.org JSON-LD as standard records
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const SCHEMA_ADDRESS = /^https?:\/\/schema\.org\//
const DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const WEEKDAYS = { Monday: 'mon', Tuesday: 'tue', Wednesday: 'wed', Thursday: 'thu', Friday: 'fri', Saturday: 'sat', Sunday: 'sun' }
const ICAL_DAYS = { MO: 'mon', TU: 'tue', WE: 'wed', TH: 'thu', FR: 'fri', SA: 'sat', SU: 'sun' }
const STATUS_READ = { EventScheduled: 'scheduled', EventRescheduled: 'scheduled', EventMovedOnline: 'scheduled', EventCancelled: 'cancelled', EventPostponed: 'postponed' }
const PUBLICATION_READ = { ScholarlyArticle: 'article', MedicalScholarlyArticle: 'article', Book: 'book', Chapter: 'chapter', Thesis: 'thesis', Report: 'report' }
const PRODUCT_TYPES = ['Product', 'IndividualProduct', 'ProductModel', 'ProductGroup', 'SomeProducts', 'Vehicle', 'Car', 'Motorcycle']
const UNAVAILABLE = ['OutOfStock', 'SoldOut', 'Discontinued']
const EVENT_TYPE = /Event$|^(Festival|CourseInstance|Hackathon|EventSeries)$/

/** A node's types, as names without schema.org's address: `['Winery', 'TouristAttraction']`. */
function typesOf(node) {
  return list(isMap(node) ? node['@type'] : null)
    .map((type) => (typeof type === 'string' ? type.replace(SCHEMA_ADDRESS, '') : null))
    .filter(Boolean)
}

/** An enumeration's value by its name: `https://schema.org/Saturday` → `Saturday`. */
function enumName(value) {
  return text(isMap(value) ? value['@id'] ?? value.name : value)?.replace(SCHEMA_ADDRESS, '') ?? null
}

/** A day of the week as a standard type writes it (`sat`), from its schema.org or iCal name. */
function dayKey(value) {
  const name = enumName(value)
  return name ? WEEKDAYS[name] ?? ICAL_DAYS[name.toUpperCase()] ?? null : null
}

/** A date's day, `2027-06-30`, from a date or a date and time. */
function dayOf(value) {
  return text(value)?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? null
}

/** A time of day, `09:30`, from a time (`9:30`, `09:30:00`) or a date and time. */
function clockOf(value) {
  const match = text(value)?.match(/(?:^|T)(\d{1,2}):(\d{2})/)
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : null
}

/** The minutes of a duration in hours and minutes (`PT1H30M`), or null. */
function minutesOf(value) {
  const match = text(value)?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?$/i)
  return match && (match[1] || match[2]) ? Number(match[1] || 0) * 60 + Number(match[2] || 0) : null
}

/** The time `minutes` after `clock`, on the same 24-hour clock. */
function later(clock, minutes) {
  const [hours, mins] = clock.split(':').map(Number)
  const total = (hours * 60 + mins + minutes) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/** Each day from one date through another, at most a year of them. */
function daysBetween(from, through) {
  const start = Date.parse(`${from}T00:00:00Z`)
  const end = Date.parse(`${through}T00:00:00Z`)
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return [from]
  const days = []
  for (let day = start; day <= end && days.length < 366; day += 86400000) days.push(new Date(day).toISOString().slice(0, 10))
  return days
}

/** A number from a number or from text that is one. */
function numberOf(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return typeof value === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(value) ? Number(value) : null
}

/** Words from a list of them, or from text that separates them with commas. */
function wordsOf(value) {
  return list(value)
    .flatMap((one) => (typeof one === 'string' ? one.split(',') : []))
    .map(text)
    .filter(Boolean)
}

/** An email address without its `mailto:`. */
function mailOf(value) {
  return text(value)?.replace(/^mailto:/i, '') ?? null
}

/** A picture's address: an image's first, as a string or an `ImageObject`. */
function pictureOf(value, at) {
  const first = list(value)[0]
  return at(typeof first === 'string' ? first : isMap(first) ? first.url ?? first.contentUrl : null)
}

/** A name, from a node that has one or from text. */
function nameOf(value) {
  return text(isMap(value) ? value.name : value)
}

/** An address in a location's parts; text is its street. */
function addressOf(value) {
  if (typeof value === 'string') return text(value) ? { street: text(value) } : null
  if (!isMap(value)) return null
  return (
    compact({
      street: text(value.streetAddress),
      locality: text(value.addressLocality),
      region: text(value.addressRegion),
      postal_code: text(value.postalCode),
      country: nameOf(value.addressCountry),
    }) ?? null
  )
}

/** Opening hours as a location's week, a line per day, and the days it is closed all day. */
function hoursOf(regular, special) {
  const week = []
  for (const spec of list(regular).filter(isMap)) {
    const opens = clockOf(spec.opens)
    const closes = clockOf(spec.closes)
    if (!opens || !closes || opens === closes) continue
    for (const day of list(spec.dayOfWeek).map(dayKey).filter(Boolean)) {
      let line = week.find((one) => one.day === day)
      if (!line) week.push((line = { day, open: [] }))
      line.open.push(`${opens}-${closes}`)
    }
  }
  week.sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day))
  const closed = []
  for (const spec of list(special).filter(isMap)) {
    const from = dayOf(spec.validFrom)
    if (!from || clockOf(spec.opens) !== clockOf(spec.closes)) continue
    for (const day of daysBetween(from, dayOf(spec.validThrough) ?? from)) if (!closed.includes(day)) closed.push(day)
  }
  return { week, closed }
}

/** The days of a schedule held every week, or none for one held another way (monthly, every other week). */
function weekdaysOf(schedule) {
  if (schedule.byMonth || schedule.byMonthDay || schedule.byMonthWeek) return []
  const frequency = text(schedule.repeatFrequency)?.toUpperCase() ?? null
  const named = list(schedule.byDay).map(dayKey).filter(Boolean)
  if (named.length) return frequency && !['P1W', 'P7D', 'WEEKLY', 'P1D', 'DAILY'].includes(frequency) ? [] : DAY_ORDER.filter((day) => named.includes(day))
  return frequency === 'P1D' || frequency === 'DAILY' ? [...DAY_ORDER] : []
}

/** The social network a profile's address is on, as `@std/person` names it. */
function networkOf(address) {
  const host = address.match(/^https?:\/\/(?:www\.)?([^/]+)/i)?.[1]?.toLowerCase()
  if (!host) return null
  if (host === 'x.com' || host === 'twitter.com') return 'twitter'
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) return 'linkedin'
  if (host === 'github.com') return 'github'
  if (host === 'bsky.app') return 'bluesky'
  return /^https?:\/\/[^/]+\/@[^/]+\/?$/.test(address) ? 'mastodon' : null
}

function readPlace(node, { at, add }) {
  const name = text(node.name)
  if (!name) return null
  const geo = isMap(node.geo) ? node.geo : {}
  const latitude = numberOf(geo.latitude)
  const longitude = numberOf(geo.longitude)
  const point = latitude !== null && longitude !== null
  const address = addressOf(node.address)
  const { week, closed } = hoursOf(node.openingHoursSpecification, node.specialOpeningHoursSpecification)
  return add(
    '@std/location',
    {
      brief: {
        name,
        // A place with no address, point or hours is an area, as the mapping states one.
        kind: !address && !point && !week.length && typesOf(node).includes('Place') ? 'area' : null,
        summary: text(node.description),
        image: pictureOf(node.image, at),
        address,
        latitude: point ? latitude : null,
        longitude: point ? longitude : null,
        phone: text(node.telephone),
        email: mailOf(node.email),
        link: at(node.url) ?? at(list(node.sameAs)[0]),
        hours: { week, closed },
        hours_note: list(node.openingHours).map(text).filter(Boolean).join('; '),
      },
    },
    node
  )
}

function readEventPlace(place, at) {
  if (typeof place === 'string') return { name: text(place) }
  if (!isMap(place)) return null
  if (typesOf(place).includes('VirtualLocation')) return { virtual: true, url: at(place.url) }
  const address = isMap(place.address) ? place.address : {}
  return {
    name: text(place.name),
    address: typeof place.address === 'string' ? text(place.address) : text(address.streetAddress),
    city: text(address.addressLocality),
    country: nameOf(address.addressCountry),
  }
}

// An event held on its dates is an event. One with a schedule held every week is a session for each
// time it starts, which names what is held (a service, when the event describes it), where, and who
// leads it, each an item of its own.
function readEvent(node, context) {
  const { at, lookup, add } = context
  const name = text(node.name)
  const place = lookup(list(node.location)[0])
  const offer = lookup(list(node.offers)[0])
  const weekly = list(node.eventSchedule)
    .map(lookup)
    .filter(isMap)
    .map((schedule) => {
      const days = weekdaysOf(schedule)
      const start = clockOf(schedule.startTime)
      const minutes = minutesOf(schedule.duration)
      const end = clockOf(schedule.endTime) ?? (start && minutes !== null ? later(start, minutes) : null)
      return days.length && start && end ? { schedule, days, time: `${start}-${end}` } : null
    })
    .filter(Boolean)

  if (!weekly.length) {
    const startDate = text(node.startDate)
    if (!name || !startDate) return null
    const organizer = lookup(list(node.organizer)[0])
    return add(
      '@std/event',
      {
        title: name,
        shortDescription: text(node.description),
        startDate,
        endDate: text(node.endDate),
        status: STATUS_READ[enumName(node.eventStatus)] ?? null,
        location: readEventPlace(place, at),
        image: pictureOf(node.image, at),
        organizer: isMap(organizer) ? { name: text(organizer.name), url: at(organizer.url), email: mailOf(organizer.email) } : null,
        registration: isMap(offer)
          ? { url: at(offer.url), price: numberOf(offer.price) !== null ? String(numberOf(offer.price)) : null, deadline: text(offer.validThrough) }
          : null,
        tags: wordsOf(node.keywords),
      },
      node
    )
  }

  const online = isMap(place) && typesOf(place).includes('VirtualLocation')
  const summary = text(node.description)
  const image = pictureOf(node.image, at)
  const service = name && (summary || image) ? add('@std/service', { brief: { name, summary, image } }, null) : null
  const location = !online && isMap(place) ? readPlace(place, context) : null
  const people = list(node.performer)
    .map(lookup)
    .filter((one) => typesOf(one).includes('Person'))
    .map((one) => readPerson(one, context))
    .filter(Boolean)
  const status = enumName(node.eventStatus) === 'EventPostponed' ? 'paused' : enumName(offer?.availability) === 'SoldOut' ? 'full' : null
  for (const [index, { schedule, days, time }] of weekly.entries()) {
    add(
      '@std/session',
      {
        name: service ? null : name,
        service,
        days,
        time,
        location,
        people,
        audience: text(isMap(node.audience) ? node.audience.audienceType : node.audience),
        status,
        from: dayOf(schedule.startDate),
        until: dayOf(schedule.endDate),
        except: list(schedule.exceptDate).map(dayOf).filter(Boolean),
        online: online || null,
        link: online ? at(place.url) : at(offer?.url) ?? at(node.url),
        timezone: text(schedule.scheduleTimezone),
      },
      node,
      weekly.length > 1 ? index + 1 : null
    )
  }
  return null
}

function readOffer(node, context) {
  const { at, lookup, add } = context
  const title = text(node.name)
  if (!title) return null
  // Where it is offered, a place of its own: read as one, and the offer names it.
  const place = lookup(list(node.availableAtOrFrom)[0])
  const location = isMap(place) && !typesOf(place).includes('VirtualLocation') ? readPlace(place, context) : null
  return add(
    '@std/offer',
    { title, summary: text(node.description), image: pictureOf(node.image, at), link: at(node.url), location, from: dayOf(node.validFrom), until: dayOf(node.validThrough) },
    node
  )
}

function readService(node, { at, add }) {
  const name = text(node.name)
  return name ? add('@std/service', { brief: { name, summary: text(node.description), image: pictureOf(node.image, at) } }, node) : null
}

function readProduct(node, { at, lookup, add }) {
  const name = text(node.name)
  if (!name) return null
  const offer = lookup(list(node.offers)[0])
  const images = list(node.image).map((one) => pictureOf(one, at)).filter(Boolean)
  const availability = enumName(isMap(offer) ? offer.availability : null)
  return add(
    '@std/product',
    {
      brief: {
        name,
        summary: text(node.description),
        price: numberOf(isMap(offer) ? offer.price : null),
        image: images[0],
        available: availability ? !UNAVAILABLE.includes(availability) : null,
        url: at(isMap(offer) ? offer.url : null) ?? at(node.url),
        tags: wordsOf(node.keywords),
      },
      body: { gallery: images.slice(1) },
    },
    node
  )
}

function readPerson(node, { at, add }) {
  const name = text(node.name)
  if (!name) return null
  const social = {}
  const others = []
  for (const address of list(node.sameAs).map(at).filter(Boolean)) {
    const network = networkOf(address)
    if (network && !social[network]) social[network] = address
    else others.push(address)
  }
  return add(
    '@std/person',
    {
      name,
      role: text(node.jobTitle),
      shortBio: text(node.description),
      avatar: pictureOf(node.image, at),
      email: mailOf(node.email),
      phone: text(node.telephone),
      website: at(node.url) ?? others[0] ?? null,
      social,
    },
    node
  )
}

function readArticle(node, { at, lookup, add }) {
  const title = text(node.headline) ?? text(node.name)
  if (!title) return null
  return add(
    '@std/article',
    {
      brief: {
        title,
        excerpt: text(node.description),
        author: nameOf(lookup(list(node.author)[0])),
        date: dayOf(node.datePublished),
        updated: dayOf(node.dateModified),
        image: pictureOf(node.image, at),
        tags: wordsOf(node.keywords),
      },
    },
    node
  )
}

function readReview(node, { at, lookup, add }) {
  const author = lookup(list(node.author)[0])
  const quote = text(node.reviewBody) ?? text(node.description)
  const name = nameOf(author)
  if (!quote || !name) return null
  const rating = isMap(node.reviewRating) ? node.reviewRating : {}
  const value = numberOf(rating.ratingValue)
  const best = numberOf(rating.bestRating) ?? 5
  return add(
    '@std/testimonial',
    {
      quote,
      name,
      context: text(isMap(author) ? author.description : null),
      rating: value !== null && best > 0 ? Math.min(5, Math.max(1, Math.round((value / best) * 5))) : null,
      date: dayOf(node.datePublished),
      url: at(node.url),
    },
    node
  )
}

function readPublication(node, { at, lookup, add }) {
  const title = text(node.headline) ?? text(node.name)
  const date = dayOf(node.datePublished)
  if (!title || !date) return null
  const venue = lookup(list(node.isPartOf)[0])
  const links = list(node.sameAs).map(text).filter(Boolean)
  return add(
    '@std/publication',
    {
      title,
      type: typesOf(node).map((type) => PUBLICATION_READ[type]).find(Boolean),
      authors: list(node.author)
        .map(lookup)
        .filter(isMap)
        .map((author) => ({
          name: text(author.name),
          affiliation: nameOf(lookup(list(author.affiliation)[0])),
          orcid: list(author.sameAs).map(text).find((address) => /orcid\.org\//.test(address ?? ''))?.replace(/^https?:\/\/orcid\.org\//, '') ?? null,
        }))
        .filter((author) => author.name),
      abstract: text(node.abstract),
      keywords: wordsOf(node.keywords),
      date,
      venue: {
        name: nameOf(venue),
        type: typesOf(venue).includes('Periodical') ? 'journal' : null,
        publisher: nameOf(lookup(list(node.publisher)[0])),
        pages: text(node.pagination),
      },
      isbn: text(node.isbn),
      image: pictureOf(node.image, at),
      doi: links.find((one) => /doi\.org\//.test(one))?.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') ?? null,
      arxiv: links.find((one) => /arxiv\.org\/abs\//.test(one))?.replace(/^https?:\/\/arxiv\.org\/abs\//, '') ?? null,
      url: at(node.url),
    },
    node
  )
}

function readNode(node, context) {
  const types = typesOf(node)
  if (types.includes('Offer')) return readOffer(node, context)
  if (types.includes('Review')) return readReview(node, context)
  if (types.includes('Person')) return readPerson(node, context)
  if (types.some((type) => PUBLICATION_READ[type])) return readPublication(node, context)
  if (types.some((type) => /(Article|Posting)$/.test(type))) return readArticle(node, context)
  if (types.some((type) => EVENT_TYPE.test(type))) return readEvent(node, context)
  if (types.some((type) => /Service$/.test(type))) return readService(node, context)
  if (types.some((type) => PRODUCT_TYPES.includes(type))) return readProduct(node, context)
  // A place by its type or its shape: schema.org has hundreds of kinds of place and business.
  if (types.includes('Place') || node.address || isMap(node.geo) || node.openingHoursSpecification) return readPlace(node, context)
  return null
}

/**
 * Schema.org JSON-LD as standard records: the reverse of `standardStructuredData`, for whoever
 * reads a site's pages, such as a network that lists its members, an assistant or an import.
 *
 * ⭐ A NODE IS READ BY ITS TYPE. An `Offer` is an offer, a `Review` a testimonial, an event with a
 * schedule held every week (`eventSchedule`) a session, and so on for each type with a mapping. A
 * place is known by its type or its shape (an address, a point on a map or opening hours), since
 * schema.org has hundreds of kinds of place and business; `schemaType` keeps the node's own
 * (`Winery`). What a type has no field for is left out, and a node of no mapped type, or one that
 * lacks what its type requires (an event's start, a publication's date), gives nothing.
 *
 * ⭐ A RECORD AS IT IS STORED: a type with a brief has its fields under `brief:` and `body:`. A
 * reference holds the `id` of the item it names, among those returned, which a caller turns into
 * the name it gives that record: a session names its place, what is held and who leads it.
 *
 * ⭐ PURE, like the mapping the other way: no dependency, no network.
 *
 * @param {Object|Object[]} data - JSON-LD as a page states it: a node, a list of them, or a document
 *   with a `@graph`, such as each of a page's blocks in a list. `@graph`s, `ItemList`s and a page's
 *   `mainEntity` are read through.
 * @param {Object} [options]
 * @param {string} [options.base] - the page's address, which makes a relative address absolute
 * @returns {Array<{ id: string, type: string, record: Object, schemaType: string|null, url: string|null }>}
 *   one item per record, in the order read: `id` is the node's `@id` (with `~1`, `~2` for each
 *   session of one event), or one made for it (`_:1`), which holds within this result only, so a
 *   reader that keeps items from one read to the next keys those by what it knows of them, such as
 *   the page that states them; `url` is the node's own address
 *
 * @example
 * fromStructuredData(blocks, { base: 'https://stories.example/walks' })
 * // → [{ id: '_:1', type: '@std/service', record: { brief: { name: 'Night walk', … } } },
 * //    { id: '_:2', type: '@std/location', record: { brief: { name: 'Museum of History', … } } },
 * //    { id: 'https://stories.example/walks#night', type: '@std/session',
 * //      record: { service: '_:1', days: ['sat'], time: '19:30-21:30', location: '_:2', … } }]
 */
export function fromStructuredData(data, options = {}) {
  const base = text(options.base)
  const at = (value) => {
    const address = text(value)
    if (!address || !base) return address
    try {
      return new URL(address, base).href
    } catch {
      return address
    }
  }

  const nodes = []
  const visit = (value) => {
    if (Array.isArray(value)) return value.forEach(visit)
    if (!isMap(value)) return
    if (Array.isArray(value['@graph'])) value['@graph'].forEach(visit)
    const types = typesOf(value)
    if (types.includes('ItemList')) for (const element of list(value.itemListElement)) visit(isMap(element) && isMap(element.item) ? element.item : element)
    if (types.some((type) => /Page$/.test(type))) visit(value.mainEntity)
    if (types.length) nodes.push(value)
  }
  visit(data)

  const byId = new Map()
  for (const node of nodes) if (text(node['@id']) && !byId.has(node['@id'])) byId.set(node['@id'], node)
  // A value that only names a node, `{ '@id': … }`, as the node it names when the data holds it.
  const lookup = (value) =>
    isMap(value) && byId.has(value['@id']) && Object.keys(value).every((key) => key.startsWith('@')) ? byId.get(value['@id']) : value

  const items = []
  let made = 0
  const add = (type, record, node, part = null) => {
    const kept = compact(record)
    if (!kept) return null
    const own = text(node?.['@id'])
    const id = own ? (part ? `${own}~${part}` : own) : `_:${++made}`
    if (!items.some((item) => item.id === id)) {
      items.push({ id, type, record: kept, schemaType: node ? typesOf(node)[0] ?? null : null, url: node ? at(node.url) : null })
    }
    return id
  }
  const context = { at, lookup, add }
  for (const node of nodes) readNode(node, context)
  return items
}
