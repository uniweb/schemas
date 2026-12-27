/**
 * Publication schema - academic papers, research documents
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'publication',
  version: '1.0.0',
  label: 'Publication',
  plural: 'Publications',
  icon: 'lu-book-open',
  description: 'An article, a book, a thesis or another research work',

  fields: {
    // Identity
    title: {
      type: 'string',
      required: true,
      label: 'Title',
      description: "The publication's full title",
    },
    // The language the work is written in, as a code: `en`, `fr`, `pt-BR`. A citation style that
    // writes English titles in headline case, as MLA and Chicago do, leaves a title in another
    // language as written, so it has to know which is which. Only the author can say: a page's
    // language is not the work's, since a site in two languages lists works in either.
    language: {
      type: 'string',
      translatable: false, // a language code, the same in every language
      pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$',
      label: 'Language',
      description: 'The language the publication is written in, as a code such as en or fr',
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
      label: 'Authors',
      description: 'The people who wrote the publication, in the order it gives them',
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Name',
          description: "The author's name, as the publication gives it. End a group's name with a comma, so it isn't read as a person's.",
        },
        affiliation: {
          type: 'string',
          label: 'Affiliation',
          description: "The author's university, institute or company",
        },
        corresponding: {
          type: 'boolean',
          label: 'Corresponding author',
          description: 'The author to write to about the publication',
        },
        orcid: {
          type: 'string',
          translatable: false,
          label: 'ORCID iD',
          description: "The author's ORCID identifier, such as 0000-0002-1825-0097",
        },
      },
    },

    // Content
    abstract: {
      type: 'markdown',
      label: 'Abstract',
      description: 'What the publication says, in a paragraph',
    },
    keywords: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Keywords',
      description: 'The keywords printed with the publication, one per entry',
    },

    // Publication details
    venue: {
      type: 'object',
      label: 'Published in',
      description: 'Where the publication appeared, such as a journal, a conference or a book',
      fields: {
        name: {
          type: 'string',
          label: 'Name',
          description: 'The name of the journal, the conference or the publisher',
        },
        type: {
          type: 'string',
          enum: [
            { value: 'journal', label: 'Journal' },
            { value: 'conference', label: 'Conference' },
            { value: 'book', label: 'Book' },
            { value: 'preprint', label: 'Preprint' },
            { value: 'thesis', label: 'Thesis' },
            { value: 'report', label: 'Report' },
          ],
          label: 'Type',
          description: 'What the publication appeared in, or as',
        },
        volume: {
          type: 'string',
          translatable: false,
          label: 'Volume',
          description: 'The volume the publication is in, such as 12',
        },
        issue: {
          type: 'string',
          translatable: false,
          label: 'Issue',
          description: 'The issue the publication is in, such as 3',
        },
        pages: {
          type: 'string',
          translatable: false,
          label: 'Pages',
          description: 'The pages the publication is on, such as 101-118',
        },
        publisher: {
          type: 'string',
          label: 'Publisher',
          description: 'The company or university press that publishes it',
        },
      },
    },

    // Dates, each as precise as is known: a year, a month or a day.
    date: {
      type: 'date',
      format: 'partial',
      required: true,
      label: 'Publication date',
      description: 'When it was published: a year, a month or a day, as precisely as you know',
    },
    submitted: {
      type: 'date',
      format: 'partial',
      label: 'Date submitted',
      description: 'When it was submitted: a year, a month or a day',
    },
    accepted: {
      type: 'date',
      format: 'partial',
      label: 'Date accepted',
      description: 'When it was accepted: a year, a month or a day',
    },

    // Identifiers
    doi: {
      type: 'string',
      translatable: false,
      label: 'DOI',
      description: "The publication's digital object identifier, such as 10.1000/182",
    },
    arxiv: {
      type: 'string',
      translatable: false,
      label: 'arXiv',
      description: "The publication's number on arXiv, such as 2101.00001",
    },
    isbn: {
      type: 'string',
      translatable: false,
      label: 'ISBN',
      description: "A book's international number, such as 978-3-16-148410-0",
    },
    pmid: {
      type: 'string',
      translatable: false,
      label: 'PubMed ID',
      description: "The publication's number in PubMed",
    },

    // Links. The paper, its data and its slides are files: one the site holds (`/files/paper.pdf`,
    // which a push uploads), one uploaded in the app, or the address of one elsewhere (a preprint
    // server's PDF). A file field takes all three, where a `url` field takes only an address — so a
    // researcher could not offer the PDF on their own site.
    pdf: {
      type: 'file',
      mime_types: ['application/pdf'],
      label: 'PDF',
      description: 'The publication as a PDF: a file, or its address',
    },
    url: {
      type: 'url',
      label: 'Link',
      description: 'The address where the publication is found online',
    },
    code: {
      type: 'url',
      label: 'Source code',
      description: 'The address of the code behind the publication',
    },
    data: {
      type: 'file',
      label: 'Data',
      description: 'The data behind the publication: a file, or the address of a dataset',
    },
    slides: {
      type: 'file',
      label: 'Slides',
      description: 'The slides of a talk on the publication: a file, or its address',
    },
    video: {
      type: 'url',
      label: 'Video',
      description: 'The address of a video about the publication, such as a talk',
    },

    // Media
    image: {
      type: 'image',
      label: 'Picture',
      description: 'A figure or a cover, shown with the publication and in lists',
    },

    // Categorization
    type: {
      type: 'string',
      enum: [
        { value: 'article', label: 'Journal article' },
        { value: 'paper', label: 'Conference paper' },
        { value: 'book', label: 'Book' },
        { value: 'chapter', label: 'Book chapter' },
        { value: 'thesis', label: 'Thesis' },
        { value: 'preprint', label: 'Preprint' },
        { value: 'report', label: 'Report' },
        { value: 'poster', label: 'Poster' },
      ],
      label: 'Type',
      description: 'What kind of publication it is',
    },
    category: {
      type: 'string',
      label: 'Research area',
      description: 'The field the publication belongs to, such as Genomics',
    },
    // Not called keywords, as other types' tags are: a publication's keywords are the ones printed with it.
    tags: {
      type: 'string',
      many: true,
      translatable: false, // a grouping key, not prose
      label: 'Subjects',
      description: 'Broader subjects to group publications by, such as health or climate',
    },

    // Metrics
    citations: {
      type: 'number',
      label: 'Citations',
      description: 'How many times the publication has been cited',
    },

    // Status
    status: {
      type: 'string',
      enum: [
        { value: 'published', label: 'Published' },
        { value: 'accepted', label: 'Accepted' },
        { value: 'submitted', label: 'Submitted' },
        { value: 'in-progress', label: 'In progress' },
        { value: 'preprint', label: 'Preprint' },
      ],
      label: 'Status',
      description: 'How far along the publication is',
    },
    featured: {
      type: 'boolean',
      label: 'Featured',
      description: 'Whether to give the publication a prominent place',
    },
    award: {
      type: 'string',
      label: 'Award',
      description: 'An award the publication received, such as Best paper',
    },

    // Citation
    bibtex: {
      type: 'string',
      translatable: false,
      label: 'BibTeX',
      description: "The publication's reference, as a BibTeX entry",
    },
  },
})
