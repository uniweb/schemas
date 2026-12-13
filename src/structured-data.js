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
    return {
      '@type': c.type ?? 'Offer',
      name: text(f.title),
      description: text(f.summary) ?? markdownText(f.details),
      image: imageOf(f.image, c.absolute),
      validFrom: text(f.from),
      validThrough: text(f.until),
      offeredBy: ref(c.ids.publisher),
      url: linkOf(f.link, c.absolute) ?? c.url,
    }
  },
}

/** The standard types that carry a schema.org mapping, by their full name. */
export const STRUCTURED_DATA_TYPES = Object.freeze(Object.keys(MAPPINGS).map((name) => `@std/${name}`))

/**
 * A standard record as the schema.org node a section states for it, or null when its type has no
 * mapping or the record states nothing.
 *
 * @param {string} type - `@std/event`, or `event`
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
  const name = typeof type === 'string' ? type.replace(/^@std\//, '') : ''
  const mapping = Object.hasOwn(MAPPINGS, name) ? MAPPINGS[name] : null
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

