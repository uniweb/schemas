/**
 * Publication schema - academic papers, research documents
 */
export default {
  name: 'publication',
  version: '1.0.0',
  plural: 'Publications',
  icon: 'lu-book-open',
  description: 'An academic paper, research document, or publication',

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      description: 'Publication title',
    },
    // The language the work is written in, as a code: `en`, `fr`, `pt-BR`. A citation style that
    // writes English titles in headline case, as MLA and Chicago do, leaves a title in another
    // language as written, so it has to know which is which. Only the author can say: a page's
    // language is not the work's, since a site in two languages lists works in either.
    language: {
      type: 'string',
      translatable: false, // a language code, the same in every language
      pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$',
      description: 'The language the work is written in, as a code such as en or fr',
    },

    // Authors
    authors: {
      type: 'object',
      many: true,
      // `required: true` used to sit here and did nothing: a list of records
      // becomes a section, and `required` binds the record that is WRITTEN — it
      // cannot force a record to exist. `min_items` is the rule that carries:
      // a delete may not take the section below one author.
      //
      // Scope it honestly, in both directions. It is a WRITE guarantee, not a
      // fill requirement — nothing yet forces an author to populate this before
      // publishing. And it is never a RENDER guarantee: a component still handles
      // an empty list, because the same schema is renderable by a foundation that
      // never saw this constraint.
      constraints: [{ kind: 'min_items', value: 1 }],
      description: 'Publication authors',
      fields: {
        name: { type: 'string', required: true },
        affiliation: { type: 'string' },
        corresponding: { type: 'boolean' },
        orcid: { type: 'string', translatable: false, description: 'ORCID identifier' },
      },
    },

    // Content
    abstract: {
      type: 'markdown',
      description: 'Abstract or summary',
    },
    keywords: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      description: 'Keywords',
    },

    // Publication details
    venue: {
      type: 'object',
      description: 'Where published',
      fields: {
        name: { type: 'string', description: 'Journal, conference, or publisher' },
        type: { type: 'string', enum: ['journal', 'conference', 'book', 'preprint', 'thesis', 'report'] },
        volume: { type: 'string', translatable: false },
        issue: { type: 'string', translatable: false },
        pages: { type: 'string', translatable: false },
        publisher: { type: 'string' },
      },
    },

    // Dates, each as precise as is known: a year, a month or a day.
    date: {
      type: 'date',
      format: 'partial',
      required: true,
      description: 'Publication date',
    },
    submitted: {
      type: 'date',
      format: 'partial',
      description: 'Submission date',
    },
    accepted: {
      type: 'date',
      format: 'partial',
      description: 'Acceptance date',
    },

    // Identifiers
    doi: {
      type: 'string',
      translatable: false,
      description: 'Digital Object Identifier',
    },
    arxiv: {
      type: 'string',
      translatable: false,
      description: 'arXiv identifier',
    },
    isbn: {
      type: 'string',
      translatable: false,
      description: 'ISBN for books',
    },
    pmid: {
      type: 'string',
      translatable: false,
      description: 'PubMed ID',
    },

    // Links. The paper, its data and its slides are files: one the site holds (`/files/paper.pdf`,
    // which a push uploads), one uploaded in the app, or the address of one elsewhere (a preprint
    // server's PDF). A file field takes all three, where a `url` field takes only an address — so a
    // researcher could not offer the PDF on their own site.
    pdf: {
      type: 'file',
      mime_types: ['application/pdf'],
      description: 'The paper as a PDF: a file, or its address',
    },
    url: {
      type: 'url',
      description: 'Publication page URL',
    },
    code: {
      type: 'url',
      description: 'Source code repository',
    },
    data: {
      type: 'file',
      description: 'Its data: a file, or the address of a dataset',
    },
    slides: {
      type: 'file',
      description: 'Slides from a talk on it: a file, or its address',
    },
    video: {
      type: 'url',
      description: 'Video presentation',
    },

    // Media
    image: {
      type: 'image',
      description: 'Featured figure or thumbnail',
    },

    // Categorization
    type: {
      type: 'string',
      enum: ['article', 'paper', 'book', 'chapter', 'thesis', 'preprint', 'report', 'poster'],
      description: 'Publication type',
    },
    category: {
      type: 'string',
      description: 'Research area or category',
    },
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      description: 'Tags or topics',
    },

    // Metrics
    citations: {
      type: 'number',
      description: 'Citation count',
    },

    // Status
    status: {
      type: 'string',
      enum: ['published', 'accepted', 'submitted', 'in-progress', 'preprint'],
      description: 'Publication status',
    },
    featured: {
      type: 'boolean',
      description: 'Feature prominently',
    },
    award: {
      type: 'string',
      description: 'Any awards received (e.g., "Best Paper")',
    },

    // Citation
    bibtex: {
      type: 'string',
      translatable: false,
      description: 'BibTeX citation',
    },
  },
}
