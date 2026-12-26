/**
 * A standard record as schema.org JSON-LD (`src/structured-data.js`): each type's mapping against
 * its own fields, from a record as a section receives it, its brief at the top or whole.
 */
import { describe, it, expect } from 'vitest'
import { standardStructuredData, STRUCTURED_DATA_TYPES } from '../src/structured-data.js'

const SITE = 'https://calderbay.example/'
const ids = { site: `${SITE}#website`, publisher: `${SITE}#publisher`, page: `${SITE}visit#webpage` }
// As core's `absoluteUrl` does: an address with a scheme as written, a path on the site's.
const absolute = (path) => (/^[a-z][a-z\d+.-]*:/i.test(path) ? path : new URL(path, SITE).href)
const options = { ids, absolute }

describe('the types that carry a mapping', () => {
  it('are the ten standard types a page shows as a thing of its own', () => {
    expect(STRUCTURED_DATA_TYPES).toEqual([
      '@std/location', '@std/article', '@std/event', '@std/person',
      '@std/product', '@std/service', '@std/testimonial', '@std/publication',
      '@std/session', '@std/offer',
      '@academic/publication',
    ])
  })

  it('answers null for a type with none, and for a record that states nothing', () => {
    expect(standardStructuredData('@std/form', { name: 'x' }, options)).toBeNull()
    expect(standardStructuredData('@std/event', {}, options)).toBeNull()
    expect(standardStructuredData('@std/event', null, options)).toBeNull()
  })
})

describe('location', () => {
  const brief = {
    name: 'Calder Bay Dental, Downtown',
    summary: 'Family dentistry by the harbour.',
    image: '/images/downtown.jpg',
    address: { street: '12 Harbour St', locality: 'Calder Bay', region: 'NS', postal_code: 'B0J 1A0', country: 'CA' },
    latitude: 44.65,
    longitude: -63.57,
    phone: '+1 902 555 0100',
    email: 'downtown@calderbay.example',
    hours: {
      week: [
        { day: 'mon', open: ['09:00-12:00', '13:00-17:00'] },
        { day: 'sat', open: ['10:00-14:00'] },
        { day: 'sun', open: [] },
      ],
      closed: ['2026-12-25'],
    },
  }

  it('a place: its address in parts, its geo point and its hours, one line per interval', () => {
    const node = standardStructuredData('@std/location', brief, { ...options, type: 'Dentist' })
    expect(node['@type']).toBe('Dentist')
    expect(node.address).toEqual({
      '@type': 'PostalAddress', streetAddress: '12 Harbour St', addressLocality: 'Calder Bay',
      addressRegion: 'NS', postalCode: 'B0J 1A0', addressCountry: 'CA',
    })
    expect(node.geo).toEqual({ '@type': 'GeoCoordinates', latitude: 44.65, longitude: -63.57 })
    expect(node.image).toBe(`${SITE}images/downtown.jpg`)
    expect(node.openingHoursSpecification).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/Monday', opens: '09:00', closes: '12:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/Monday', opens: '13:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/Saturday', opens: '10:00', closes: '14:00' },
    ])
    expect(node.specialOpeningHoursSpecification).toEqual([
      { '@type': 'OpeningHoursSpecification', validFrom: '2026-12-25', validThrough: '2026-12-25', opens: '00:00', closes: '00:00' },
    ])
  })

  it('reads a whole record the same, with its body as a fallback description', () => {
    const { summary, ...rest } = brief
    const whole = { brief: rest, body: { description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'By the harbour.' }] }] } } }
    const node = standardStructuredData('@std/location', whole, options)
    expect(node['@type']).toBe('LocalBusiness')
    expect(node.description).toBe('By the harbour.')
    expect(node.address.streetAddress).toBe('12 Harbour St')
  })

  it('an area served is a place with a name, not a business', () => {
    const node = standardStructuredData('@std/location', { name: 'Westside', kind: 'area', coverage: 'Weekly crews' }, options)
    expect(node).toEqual({ '@type': 'Place', name: 'Westside', description: 'Weekly crews' })
  })

  it('its own page is its url and @id; its link elsewhere then is sameAs', () => {
    const node = standardStructuredData('@std/location', { ...brief, link: 'https://maps.example/x' }, { ...options, url: `${SITE}locations/downtown`, main: true })
    expect(node.url).toBe(`${SITE}locations/downtown`)
    expect(node['@id']).toBe(`${SITE}locations/downtown#location`)
    expect(node.sameAs).toEqual(['https://maps.example/x'])
    expect(node.mainEntityOfPage).toEqual({ '@id': ids.page })
  })
})

describe('article', () => {
  it("a headline, its author and dates, published by the site's publisher", () => {
    const node = standardStructuredData('@std/article', {
      title: 'Why we floss', excerpt: 'A short case for it.', author: 'Dr. Lee',
      date: '2026-03-01', updated: '2026-03-04', image: '/a.jpg', tags: ['health', 'teeth'],
    }, { ...options, type: 'BlogPosting', main: true, url: `${SITE}blog/why` })
    expect(node).toEqual({
      '@type': 'BlogPosting', '@id': `${SITE}blog/why#article`, headline: 'Why we floss',
      description: 'A short case for it.', image: `${SITE}a.jpg`, author: { '@type': 'Person', name: 'Dr. Lee' },
      datePublished: '2026-03-01', dateModified: '2026-03-04', keywords: ['health', 'teeth'],
      publisher: { '@id': ids.publisher }, url: `${SITE}blog/why`, mainEntityOfPage: { '@id': ids.page },
    })
  })
})

describe('event', () => {
  it('its dates, status, place and offer', () => {
    const node = standardStructuredData('@std/event', {
      title: 'Open house', description: 'Come **see** the [new clinic](/clinic).',
      startDate: '2026-06-01T17:00', endDate: '2026-06-01T20:00', status: 'scheduled',
      location: { name: 'Downtown clinic', address: '12 Harbour St', city: 'Calder Bay', country: 'CA' },
      registration: { url: '/rsvp', price: '0' }, organizer: { name: 'Calder Bay Dental', url: '/' },
    }, { ...options, currency: 'CAD' })
    expect(node.description).toBe('Come see the new clinic.')
    expect(node.eventStatus).toBe('https://schema.org/EventScheduled')
    expect(node.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode')
    expect(node.location).toEqual({
      '@type': 'Place', name: 'Downtown clinic',
      address: { '@type': 'PostalAddress', streetAddress: '12 Harbour St', addressLocality: 'Calder Bay', addressCountry: 'CA' },
    })
    expect(node.offers).toEqual({ '@type': 'Offer', url: `${SITE}rsvp`, price: 0, priceCurrency: 'CAD' })
    expect(node.organizer).toEqual({ '@type': 'Organization', name: 'Calder Bay Dental', url: SITE })
  })

  it('online, at its address; a price in words is left out', () => {
    const node = standardStructuredData('@std/event', {
      title: 'Webinar', startDate: '2026-06-02', location: { virtual: true, url: 'https://meet.example/x' },
      registration: { price: 'Free' },
    }, options)
    expect(node.eventAttendanceMode).toBe('https://schema.org/OnlineEventAttendanceMode')
    expect(node.location).toEqual({ '@type': 'VirtualLocation', url: 'https://meet.example/x' })
    expect(node).not.toHaveProperty('offers')
  })
})

describe('person', () => {
  it('a role, a bio in words, and each profile as an address', () => {
    const node = standardStructuredData('@std/person', {
      name: 'Ana Lee', role: 'Hygienist', bio: '# Ana\nTwenty years of *care*.', avatar: '/ana.jpg',
      website: 'https://ana.example', social: { twitter: '@analee', github: 'analee', mastodon: '@ana@hachyderm.io', bluesky: 'ana.bsky.social', linkedin: 'https://www.linkedin.com/in/analee' },
    }, { ...options, url: `${SITE}team/ana` })
    expect(node.jobTitle).toBe('Hygienist')
    expect(node.description).toBe('Ana Twenty years of care.')
    expect(node.url).toBe(`${SITE}team/ana`)
    expect(node.sameAs).toEqual([
      'https://ana.example', 'https://x.com/analee', 'https://www.linkedin.com/in/analee',
      'https://github.com/analee', 'https://hachyderm.io/@ana', 'https://bsky.app/profile/ana.bsky.social',
    ])
  })
})

describe('product, service, testimonial', () => {
  it('a product: its pictures, its price in the currency given, whether it is in stock', () => {
    const node = standardStructuredData('@std/product', {
      brief: { name: 'Night guard', summary: 'Custom fit.', price: 120, image: '/g1.jpg', available: true },
      body: { gallery: ['/g2.jpg'] },
    }, { ...options, currency: 'CAD' })
    expect(node.image).toEqual([`${SITE}g1.jpg`, `${SITE}g2.jpg`])
    expect(node.offers).toEqual({ '@type': 'Offer', price: 120, priceCurrency: 'CAD', availability: 'https://schema.org/InStock' })
  })

  it("a service, provided by the site's publisher", () => {
    const node = standardStructuredData('@std/service', { name: 'Cleaning', summary: 'Twice a year.', price: 'From $90' }, options)
    expect(node).toEqual({ '@type': 'Service', name: 'Cleaning', description: 'Twice a year.', provider: { '@id': ids.publisher } })
  })

  it("a testimonial, a review of the site's publisher, its rating out of five", () => {
    const node = standardStructuredData('@std/testimonial', { quote: 'Gentle and kind.', name: 'Sam', context: 'Patient since 2019', rating: 5, date: '2026-01-10' }, options)
    expect(node).toEqual({
      '@type': 'Review', reviewBody: 'Gentle and kind.',
      author: { '@type': 'Person', name: 'Sam', description: 'Patient since 2019' },
      reviewRating: { '@type': 'Rating', ratingValue: 5, bestRating: 5 },
      datePublished: '2026-01-10', itemReviewed: { '@id': ids.publisher },
    })
  })
})

describe('publication', () => {
  it('its authors with their affiliation and ORCID, its venue and its DOI', () => {
    const node = standardStructuredData('@std/publication', {
      title: 'Plaque and the tides', type: 'article', date: '2025-09-01', abstract: 'We **measured** it.',
      authors: [{ name: 'A. Lee', affiliation: 'Dalhousie', orcid: '0000-0002-1825-0097' }, { name: 'B. Roy' }],
      venue: { name: 'J. Coastal Dent.', type: 'journal', pages: '1-9' }, doi: '10.1000/xyz', keywords: ['plaque'],
    }, options)
    expect(node['@type']).toBe('ScholarlyArticle')
    expect(node.author).toEqual([
      { '@type': 'Person', name: 'A. Lee', affiliation: { '@type': 'Organization', name: 'Dalhousie' }, sameAs: 'https://orcid.org/0000-0002-1825-0097' },
      { '@type': 'Person', name: 'B. Roy' },
    ])
    expect(node.abstract).toBe('We measured it.')
    expect(node.isPartOf).toEqual({ '@type': 'Periodical', name: 'J. Coastal Dent.' })
    expect(node.sameAs).toEqual(['https://doi.org/10.1000/xyz'])
  })

  it('a book is a Book, with its ISBN', () => {
    const node = standardStructuredData('@std/publication', { title: 'Tides', type: 'book', isbn: '978-3-16-148410-0' }, options)
    expect(node).toMatchObject({ '@type': 'Book', name: 'Tides', isbn: '978-3-16-148410-0' })
    expect(node).not.toHaveProperty('inLanguage')
  })

  it('in the language the work is written in, when it says one', () => {
    const node = standardStructuredData('@std/publication', { title: 'L’heure exacte', type: 'book', language: 'fr' }, options)
    expect(node).toMatchObject({ '@type': 'Book', name: 'L’heure exacte', inLanguage: 'fr' })
  })
})

describe('an academic publication', () => {
  const brief = {
    title: 'Deep learning', authors: ['Yann LeCun', 'Yoshua Bengio'], date: '2015-05', type: 'article', published_in: 'Nature',
    pages: '436-444', publisher: 'Springer', language: 'en', doi: '10.1038/nature14539',
  }

  it('states its citation from its card alone, as a link carries it', () => {
    const node = standardStructuredData('@academic/publication', brief, options)
    expect(node).toMatchObject({
      '@type': 'ScholarlyArticle', name: 'Deep learning', inLanguage: 'en', datePublished: '2015-05', pagination: '436-444',
      isPartOf: { '@type': 'Periodical', name: 'Nature' }, publisher: { '@type': 'Organization', name: 'Springer' }, sameAs: ['https://doi.org/10.1038/nature14539'],
    })
    expect(node.author).toEqual([{ '@type': 'Person', name: 'Yann LeCun' }, { '@type': 'Person', name: 'Yoshua Bengio' }])
  })

  it('and, whole, its abstract and its other identifiers', () => {
    const abstract = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Layers of ' }, { type: 'text', text: 'representation.' }] }] }
    const node = standardStructuredData('@academic/publication', { brief: { ...brief, type: 'book' }, about: { abstract }, details: { isbn: '978-3-16-148410-0', arxiv: '1501.00001' } }, options)
    expect(node).toMatchObject({ '@type': 'Book', abstract: 'Layers of representation.', isbn: '978-3-16-148410-0' })
    expect(node.sameAs).toContain('https://arxiv.org/abs/1501.00001')
  })

  it('CONTROL — a type of another scope has no mapping, whatever its name', () => {
    expect(standardStructuredData('@acme/publication', brief, options)).toBeNull()
    expect(standardStructuredData('@academic/event', { title: 'x' }, options)).toBeNull()
  })
})

describe('session', () => {
  // As a section receives it: each reference as the card of the record it names.
  const nightWalk = {
    service: { entity: 'svc-1', brief: { name: 'Night walk', summary: 'The old quarter by lamplight, with a historian.', image: '/images/night-walk.jpg' } },
    days: ['fri', 'sat'],
    time: '19:30-21:30',
    location: {
      entity: 'loc-1',
      brief: {
        name: 'Museum of History', address: { street: '8 Força St', locality: 'Girona', country: 'ES' },
        latitude: 41.9869, longitude: 2.8254, timezone: 'Europe/Madrid',
      },
    },
    people: [{ entity: 'p-1', brief: { name: 'Marta Soler' } }],
    audience: 'Ages 12 and up',
    from: '2026-10-02',
    until: '2027-05-29',
    except: ['2026-12-25', '2026-12-26'],
    link: '/book/night-walk',
  }

  it('an event held every week: its days and hours as a schedule on its place’s clock, and where to book it', () => {
    const node = standardStructuredData('@std/session', nightWalk, options)
    expect(node['@type']).toBe('Event')
    expect(node.name).toBe('Night walk')
    expect(node.description).toBe('The old quarter by lamplight, with a historian.')
    expect(node.image).toBe(`${SITE}images/night-walk.jpg`)
    expect(node.eventSchedule).toEqual({
      '@type': 'Schedule', repeatFrequency: 'P1W',
      byDay: ['https://schema.org/Friday', 'https://schema.org/Saturday'],
      startTime: '19:30', endTime: '21:30', startDate: '2026-10-02', endDate: '2027-05-29',
      exceptDate: ['2026-12-25', '2026-12-26'], scheduleTimezone: 'Europe/Madrid',
    })
    // An event with a schedule states its dates there alone (schema.org's `eventSchedule`).
    expect(node).not.toHaveProperty('startDate')
    expect(node.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode')
    expect(node.location).toEqual({
      '@type': 'Place', name: 'Museum of History',
      address: { '@type': 'PostalAddress', streetAddress: '8 Força St', addressLocality: 'Girona', addressCountry: 'ES' },
      geo: { '@type': 'GeoCoordinates', latitude: 41.9869, longitude: 2.8254 },
    })
    expect(node.performer).toEqual([{ '@type': 'Person', name: 'Marta Soler' }])
    expect(node.audience).toEqual({ '@type': 'Audience', audienceType: 'Ages 12 and up' })
    expect(node.organizer).toEqual({ '@id': ids.publisher })
    expect(node.offers).toEqual({ '@type': 'Offer', url: `${SITE}book/night-walk` })
    expect(node.url).toBe(`${SITE}book/night-walk`)
  })

  it('one held online is joined at its link, on its own clock; one full is sold out; one paused is postponed', () => {
    const online = standardStructuredData('@std/session', {
      name: 'Unwind', days: ['sun'], time: '20:00-20:45', online: true, link: 'https://meet.example/x', timezone: 'America/Toronto',
    }, options)
    expect(online.eventAttendanceMode).toBe('https://schema.org/OnlineEventAttendanceMode')
    expect(online.location).toEqual({ '@type': 'VirtualLocation', url: 'https://meet.example/x' })
    expect(online.eventSchedule.scheduleTimezone).toBe('America/Toronto')
    expect(online).not.toHaveProperty('offers')

    const full = standardStructuredData('@std/session', { name: 'Open swim', days: ['sat', 'sun'], time: '23:00-01:00', status: 'full' }, options)
    expect(full.offers).toEqual({ '@type': 'Offer', availability: 'https://schema.org/SoldOut' })
    expect(full).not.toHaveProperty('location')

    const paused = standardStructuredData('@std/session', { name: 'Choir', days: ['wed'], time: '19:00-21:00', status: 'paused' }, options)
    expect(paused.eventStatus).toBe('https://schema.org/EventPostponed')
  })

  it('a reference that arrives as a bare name gives nothing, and the session still states its schedule', () => {
    const node = standardStructuredData('@std/session', { service: 'warm-flow', days: ['mon'], time: '06:30-07:30', location: 'harbourfront' }, options)
    expect(node).not.toHaveProperty('name')
    expect(node).not.toHaveProperty('location')
    expect(node.eventSchedule).toMatchObject({ byDay: ['https://schema.org/Monday'], startTime: '06:30', endTime: '07:30' })
  })
})

describe('offer', () => {
  it("what is offered, its terms, the days it holds and where to take it up, offered by the site's publisher", () => {
    const node = standardStructuredData('@std/offer', {
      title: 'Kids paddle free', summary: 'Under-12s, with two paying adults', details: 'In **June** and September.',
      image: '/images/kayak.jpg', link: '/book', from: '2027-06-01', until: '2027-09-30',
    }, options)
    expect(node).toEqual({
      '@type': 'Offer', name: 'Kids paddle free', description: 'Under-12s, with two paying adults',
      image: `${SITE}images/kayak.jpg`, validFrom: '2027-06-01', validThrough: '2027-09-30',
      offeredBy: { '@id': ids.publisher }, url: `${SITE}book`,
    })
  })

  it('its fine print in words when it has no line of terms', () => {
    const node = standardStructuredData('@std/offer', { title: 'Shipping included', details: 'On **six bottles** or more.' }, options)
    expect(node.description).toBe('On six bottles or more.')
    expect(node).not.toHaveProperty('url')
  })

  it('the place it is offered at, as a session states where it is held; nothing for a bare name', () => {
    const node = standardStructuredData('@std/offer', {
      title: 'Second vermouth on the house',
      location: { entity: 'l1', brief: { name: 'Mercat Central', address: { street: 'Plaça del Mercadal', locality: 'Reus', country: 'ES' }, latitude: 41.155, longitude: 1.107 } },
    }, options)
    expect(node.availableAtOrFrom).toEqual({
      '@type': 'Place', name: 'Mercat Central',
      address: { '@type': 'PostalAddress', streetAddress: 'Plaça del Mercadal', addressLocality: 'Reus', addressCountry: 'ES' },
      geo: { '@type': 'GeoCoordinates', latitude: 41.155, longitude: 1.107 },
    })
    const named = standardStructuredData('@std/offer', { title: 'Second vermouth on the house', location: 'mercat-central' }, options)
    expect(named).not.toHaveProperty('availableAtOrFrom')
  })
})

describe('without the page', () => {
  it('names no @id it was not given, and keeps an address as written when none can be made absolute', () => {
    const node = standardStructuredData('event', { title: 'Open house', image: '/x.jpg' })
    expect(node).toEqual({ '@type': 'Event', name: 'Open house', image: '/x.jpg' })
  })
})
