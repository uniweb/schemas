/**
 * Schema.org JSON-LD read back as standard records (`fromStructuredData`, `src/structured-data.js`):
 * each mapped type round trips through its mapping, and what another site states is read by its
 * type or its shape.
 */
import { describe, it, expect } from 'vitest'
import { standardStructuredData, fromStructuredData } from '../src/structured-data.js'

const SITE = 'https://calderbay.example/'
const ids = { site: `${SITE}#website`, publisher: `${SITE}#publisher`, page: `${SITE}visit#webpage` }
const absolute = (path) => (/^[a-z][a-z\d+.-]*:/i.test(path) ? path : new URL(path, SITE).href)
const options = { ids, absolute }

/** A record stated as JSON-LD, then read back: what the type's fields with a home in schema.org hold. */
const back = (type, record) => fromStructuredData(standardStructuredData(type, record, options))
const records = (items) => items.map(({ type, record }) => ({ type, record }))

describe('each mapped type round trips', () => {
  it('a location: its address in parts, its point, its hours and the days it is closed', () => {
    const place = {
      brief: {
        name: 'Calder Bay Dental, Downtown',
        summary: 'Family dentistry by the harbour.',
        image: `${SITE}images/downtown.jpg`,
        address: { street: '12 Harbour St', locality: 'Calder Bay', region: 'NS', postal_code: 'B0J 1A0', country: 'CA' },
        latitude: 44.65,
        longitude: -63.57,
        phone: '+1 902 555 0100',
        email: 'downtown@calderbay.example',
        link: 'https://book.example/calder',
        hours: { week: [{ day: 'mon', open: ['09:00-12:00', '13:00-17:00'] }, { day: 'sat', open: ['10:00-14:00'] }], closed: ['2026-12-25'] },
      },
    }
    expect(records(back('@std/location', place))).toEqual([{ type: '@std/location', record: place }])
  })

  it('an area served', () => {
    const area = { brief: { name: 'Calder Bay and around', kind: 'area', summary: 'We come to you.' } }
    expect(records(back('@std/location', area))).toEqual([{ type: '@std/location', record: area }])
  })

  it('an event: its dates, status, place, organizer and registration', () => {
    const event = {
      title: 'Open house',
      shortDescription: 'Come see the new clinic.',
      startDate: '2026-06-01T17:00',
      endDate: '2026-06-01T20:00',
      status: 'scheduled',
      location: { name: 'Downtown clinic', address: '12 Harbour St', city: 'Calder Bay', country: 'CA' },
      image: `${SITE}images/open-house.jpg`,
      organizer: { name: 'Calder Bay Dental', url: SITE, email: 'hello@calderbay.example' },
      registration: { url: `${SITE}rsvp`, price: '0', deadline: '2026-05-30' },
      tags: ['community'],
    }
    expect(records(back('@std/event', event))).toEqual([{ type: '@std/event', record: event }])
  })

  it('a session: what is held, where and who leads it come back as items it names', () => {
    const items = back('@std/session', {
      service: { entity: 's1', brief: { name: 'Night walk', summary: 'The old quarter by lamplight.', image: `${SITE}images/night.jpg` } },
      days: ['fri', 'sat'],
      time: '19:30-21:30',
      location: { entity: 'l1', brief: { name: 'Museum of History', address: { street: '8 Força St', locality: 'Girona', country: 'ES' }, latitude: 41.98, longitude: 2.82 } },
      people: [{ entity: 'p1', brief: { name: 'Marta Soler' } }],
      audience: 'Ages 12 and up',
      from: '2026-10-02',
      until: '2027-05-29',
      except: ['2026-12-25'],
      link: `${SITE}book`,
      timezone: 'Europe/Madrid',
    })
    expect(records(items)).toEqual([
      { type: '@std/service', record: { brief: { name: 'Night walk', summary: 'The old quarter by lamplight.', image: `${SITE}images/night.jpg` } } },
      { type: '@std/location', record: { brief: { name: 'Museum of History', address: { street: '8 Força St', locality: 'Girona', country: 'ES' }, latitude: 41.98, longitude: 2.82 } } },
      { type: '@std/person', record: { name: 'Marta Soler' } },
      {
        type: '@std/session',
        record: {
          service: items[0].id,
          days: ['fri', 'sat'],
          time: '19:30-21:30',
          location: items[1].id,
          people: [items[2].id],
          audience: 'Ages 12 and up',
          from: '2026-10-02',
          until: '2027-05-29',
          except: ['2026-12-25'],
          link: `${SITE}book`,
          timezone: 'Europe/Madrid',
        },
      },
    ])
  })

  it('an offer, field for field', () => {
    const offer = { title: 'Kids paddle free', summary: 'Under-12s, with two paying adults', image: `${SITE}images/kayak.jpg`, link: `${SITE}book`, from: '2027-06-01', until: '2027-09-30' }
    expect(records(back('@std/offer', offer))).toEqual([{ type: '@std/offer', record: offer }])
  })

  it('an offer at its place: the place an item of its own, which the offer names', () => {
    const items = back('@std/offer', {
      title: 'Second vermouth on the house',
      location: { entity: 'l1', brief: { name: 'Mercat Central', address: { street: 'Plaça del Mercadal', locality: 'Reus', country: 'ES' }, latitude: 41.155, longitude: 1.107 } },
      until: '2027-03-31',
    })
    expect(records(items)).toEqual([
      { type: '@std/location', record: { brief: { name: 'Mercat Central', address: { street: 'Plaça del Mercadal', locality: 'Reus', country: 'ES' }, latitude: 41.155, longitude: 1.107 } } },
      { type: '@std/offer', record: { title: 'Second vermouth on the house', location: items[0].id, until: '2027-03-31' } },
    ])
  })

  it('a service, a product and its pictures, a person and their profiles', () => {
    const service = { brief: { name: 'Cleaning', summary: 'Twice a year.', image: `${SITE}images/cleaning.jpg` } }
    expect(records(back('@std/service', service))).toEqual([{ type: '@std/service', record: service }])

    const product = {
      brief: { name: 'Night guard', summary: 'Made to fit.', price: 120, image: `${SITE}images/guard.jpg`, available: true, url: `${SITE}shop/guard`, tags: ['care'] },
      body: { gallery: [`${SITE}images/guard-2.jpg`] },
    }
    expect(records(back('@std/product', product))).toEqual([{ type: '@std/product', record: product }])

    const person = {
      name: 'Ada Brook',
      role: 'Hygienist',
      shortBio: 'Twenty years by the harbour.',
      avatar: `${SITE}images/ada.jpg`,
      email: 'ada@calderbay.example',
      phone: '+1 902 555 0101',
      website: 'https://ada.example/',
      social: { twitter: 'https://x.com/adabrook', github: 'https://github.com/adabrook' },
    }
    expect(records(back('@std/person', person))).toEqual([{ type: '@std/person', record: person }])
  })

  it('an article, a testimonial and a publication', () => {
    const article = { brief: { title: 'Flossing, honestly', excerpt: 'What works.', author: 'Ada Brook', date: '2026-05-01', updated: '2026-05-03', image: `${SITE}images/floss.jpg`, tags: ['care'] } }
    expect(records(back('@std/article', article))).toEqual([{ type: '@std/article', record: article }])

    const testimonial = { quote: 'Painless.', name: 'Jo', context: 'Patient since 2019', rating: 5, date: '2026-04-02', url: 'https://reviews.example/jo' }
    expect(records(back('@std/testimonial', testimonial))).toEqual([{ type: '@std/testimonial', record: testimonial }])

    const publication = {
      title: 'Teeth by the sea',
      type: 'article',
      authors: [{ name: 'Ada Brook', affiliation: 'Calder Bay Dental', orcid: '0000-0002-1825-0097' }],
      abstract: 'Salt air and enamel.',
      keywords: ['enamel'],
      date: '2025-11-01',
      venue: { name: 'Journal of Coastal Dentistry', type: 'journal', publisher: 'Molar Press', pages: '1-12' },
      image: `${SITE}images/paper.jpg`,
      doi: '10.1000/xyz',
      arxiv: '2101.00001',
      url: 'https://journal.example/teeth',
    }
    expect(records(back('@std/publication', publication))).toEqual([{ type: '@std/publication', record: publication }])
  })
})

describe('what another site states', () => {
  it('a business by its shape, its own type kept; days named in words, a closure over several days', () => {
    const items = fromStructuredData(
      {
        '@context': 'https://schema.org',
        '@type': ['Winery', 'TouristAttraction'],
        '@id': 'https://celler.example/#winery',
        name: 'Celler de la Força',
        address: { '@type': 'PostalAddress', streetAddress: 'Carrer Major 3', addressLocality: 'Falset', addressCountry: { '@type': 'Country', name: 'ES' } },
        geo: { '@type': 'GeoCoordinates', latitude: '41.146', longitude: '0.819' },
        openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'http://schema.org/Sunday'], opens: '10:00:00', closes: '14:00:00' }],
        specialOpeningHoursSpecification: { validFrom: '2026-12-24', validThrough: '2026-12-26' },
        url: '/visit',
      },
      { base: 'https://celler.example/' }
    )
    expect(items).toEqual([
      {
        id: 'https://celler.example/#winery',
        type: '@std/location',
        schemaType: 'Winery',
        url: 'https://celler.example/visit',
        record: {
          brief: {
            name: 'Celler de la Força',
            address: { street: 'Carrer Major 3', locality: 'Falset', country: 'ES' },
            latitude: 41.146,
            longitude: 0.819,
            link: 'https://celler.example/visit',
            hours: { week: [{ day: 'sat', open: ['10:00-14:00'] }, { day: 'sun', open: ['10:00-14:00'] }], closed: ['2026-12-24', '2026-12-25', '2026-12-26'] },
          },
        },
      },
    ])
  })

  it("a page's graph: a walk every Saturday in its mainEntity, a festival in a list, and nothing for the site and its publisher", () => {
    const items = fromStructuredData({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': 'https://stories.example/#website', name: 'Call Stories' },
        { '@type': 'TravelAgency', '@id': 'https://stories.example/#publisher', name: 'Call Stories', memberOf: { '@type': 'Organization', url: 'https://hub.example/' } },
        {
          '@type': 'WebPage',
          '@id': 'https://stories.example/walks#webpage',
          mainEntity: {
            '@type': 'Event',
            '@id': 'https://stories.example/walks#night',
            name: 'Night walk',
            description: 'The old quarter by lamplight.',
            eventSchedule: { '@type': 'Schedule', byDay: 'SA', startTime: '19:30', duration: 'PT2H', repeatFrequency: 'P1W', scheduleTimezone: 'Europe/Madrid' },
            location: { '@type': 'Place', name: 'Museum of Jewish History', address: 'Carrer de la Força 8, Girona' },
            organizer: { '@id': 'https://stories.example/#publisher' },
            offers: { '@type': 'Offer', url: 'https://stories.example/book' },
          },
        },
        {
          '@type': 'ItemList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              item: {
                '@type': 'Festival',
                name: 'Temps de Flors',
                startDate: '2027-05-08',
                endDate: '2027-05-16',
                location: { '@type': 'Place', name: 'Girona', address: { '@type': 'PostalAddress', addressLocality: 'Girona', addressCountry: 'ES' } },
              },
            },
          ],
        },
      ],
    })
    expect(items.map(({ type, schemaType }) => [type, schemaType])).toEqual([
      ['@std/service', null],
      ['@std/location', 'Place'],
      ['@std/session', 'Event'],
      ['@std/event', 'Festival'],
    ])
    expect(items[2]).toMatchObject({
      id: 'https://stories.example/walks#night',
      record: { service: items[0].id, days: ['sat'], time: '19:30-21:30', location: items[1].id, link: 'https://stories.example/book', timezone: 'Europe/Madrid' },
    })
    expect(items[1].record.brief).toEqual({ name: 'Museum of Jewish History', address: { street: 'Carrer de la Força 8, Girona' } })
    expect(items[3].record).toEqual({ title: 'Temps de Flors', startDate: '2027-05-08', endDate: '2027-05-16', location: { name: 'Girona', city: 'Girona', country: 'ES' } })
  })

  it('one session for each time an event is held, each with an id of its own', () => {
    const items = fromStructuredData({
      '@type': 'Event',
      '@id': 'https://stories.example/#call',
      name: 'Jewish quarter walk',
      eventSchedule: [
        { '@type': 'Schedule', repeatFrequency: 'P1D', startTime: '10:30', endTime: '12:30' },
        { '@type': 'Schedule', repeatFrequency: 'P1D', startTime: '17:00', endTime: '19:00' },
      ],
    })
    expect(items.map(({ id, record }) => [id, record.time, record.days.length])).toEqual([
      ['https://stories.example/#call~1', '10:30-12:30', 7],
      ['https://stories.example/#call~2', '17:00-19:00', 7],
    ])
  })

  it('nothing for what no type holds: a monthly schedule, an event with no date, an offer with no name, a page', () => {
    expect(fromStructuredData([
      { '@type': 'Event', name: 'Antiques market', eventSchedule: { '@type': 'Schedule', byDay: 'Sunday', byMonthWeek: 1, startTime: '09:00', endTime: '14:00' } },
      { '@type': 'Event', name: 'Someday' },
      { '@type': 'Offer', price: 10 },
      { '@type': 'WebPage', name: 'Home' },
      'not a node',
      null,
    ])).toEqual([])
  })

  it('a node stated on two pages is one item, and an address stays as written with no base', () => {
    const walk = { '@type': 'Offer', '@id': 'https://stories.example/#deal', name: '10% off the night walk', url: '/book' }
    expect(fromStructuredData([walk, { '@graph': [walk] }])).toEqual([
      { id: 'https://stories.example/#deal', type: '@std/offer', schemaType: 'Offer', url: '/book', record: { title: '10% off the night walk', link: '/book' } },
    ])
  })
})
