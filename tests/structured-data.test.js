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
  it('are the eight standard types a page shows as a thing of its own', () => {
    expect(STRUCTURED_DATA_TYPES).toEqual([
      '@std/location', '@std/article', '@std/event', '@std/person',
      '@std/product', '@std/service', '@std/testimonial', '@std/publication',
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
  })
})

describe('without the page', () => {
  it('names no @id it was not given, and keeps an address as written when none can be made absolute', () => {
    const node = standardStructuredData('event', { title: 'Open house', image: '/x.jpg' })
    expect(node).toEqual({ '@type': 'Event', name: 'Open house', image: '/x.jpg' })
  })
})
