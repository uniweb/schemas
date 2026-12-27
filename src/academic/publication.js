/**
 * Publication schema - an article, a book, a thesis or another research work, kept by an institution
 *
 * Its `brief` is the citation. A profile, a project and a group list publications as links, and a link
 * carries its target's brief alone, so everything a reference is made from is a field of the brief, and
 * a page formats one from the link in any style. The abstract and the rest are in sections of their own.
 *
 * `@std/publication` is the one a site keeps in its files: every field in one list, with each author's
 * affiliation. Here an author is a name. Who at the institution wrote it is said by the profiles that
 * list it, and a page can ask which do.
 *
 * A citation reads the same in every language, so its fields aren't translated, and `language` says
 * which one the work is in. Only the title is required: a work in progress has no date yet.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'publication',
  version: '1.0.0',
  label: 'Publication',
  plural: 'Publications',
  icon: 'lu-book-open',
  source_locale: 'en',
  description: 'A journal article, a book, a thesis or another research work',
  sort_date: 'date',

  sections: {
    brief: {
      brief: true,
      label: 'Publication',
      description: 'The citation, as lists and links show it',
      fields: {
        title: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Title',
          description: 'The full title, as it was published',
        },
        // Every link to a publication carries this list, and none of `@uniweb/scholar`'s styles prints more of
        // it than the first nineteen and the last. So an import of a work by thousands, as in particle physics,
        // keeps the first twenty and the last: its citations read the same, from a card a hundred times lighter.
        authors: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Authors',
          description: "The name of each author, one per entry, in the order the publication gives them. End a group's name with a comma, so it isn't read as a person's. Start with a family name of several words: García Márquez, Gabriel.",
        },
        date: {
          type: 'date',
          format: 'partial',
          label: 'Publication date',
          description: 'When it was published: a year, a month or a day, as precisely as is known',
        },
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
        status: {
          type: 'string',
          enum: [
            { value: 'published', label: 'Published' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'submitted', label: 'Submitted' },
            { value: 'in_progress', label: 'In progress' },
          ],
          label: 'Status',
          description: 'How far along the publication is',
        },
        published_in: {
          type: 'string',
          translatable: false,
          label: 'Published in',
          description: 'The journal, the conference or the book it appeared in',
        },
        volume: {
          type: 'string',
          translatable: false,
          label: 'Volume',
          description: 'The volume it is in, such as 12',
        },
        issue: {
          type: 'string',
          translatable: false,
          label: 'Issue',
          description: 'The issue it is in, such as 3',
        },
        pages: {
          type: 'string',
          translatable: false,
          label: 'Pages',
          description: 'The pages it is on, such as 101-118',
        },
        publisher: {
          type: 'string',
          translatable: false,
          label: 'Publisher',
          description: 'The press, the university or the organization that published it',
        },
        // A citation style that writes English titles in headline case leaves a title in another
        // language as written, so it has to know which is which.
        language: {
          type: 'string',
          translatable: false,
          pattern: '[a-z]{2,3}(-[A-Za-z0-9]{2,8})*',
          label: 'Language',
          description: 'The language it is written in, as a code such as en or fr',
        },
        // The identifier alone, so that a work can be looked for before it is added again.
        doi: {
          type: 'string',
          translatable: false,
          pattern: '10\\.[0-9]{4,9}/\\S+',
          label: 'DOI',
          description: 'The identifier alone, such as 10.1000/182, without the doi.org address',
        },
        url: {
          type: 'url',
          label: 'Link',
          description: 'The address where it is found online',
        },
        pdf: {
          type: 'file',
          mime_types: ['application/pdf'],
          label: 'PDF',
          description: 'The publication as a PDF: a file, or its address',
        },
        keywords: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Keywords',
          description: "The publication's subjects, in a word or two each",
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: 'The cover of a book, or a figure, shown with the publication and in lists',
        },
      },
    },
    about: {
      label: 'About',
      fields: {
        abstract: {
          type: 'richtext',
          max_length: 5000,
          label: 'Abstract',
          description: 'What the publication says, in a paragraph',
        },
      },
    },
    materials: {
      label: 'Materials',
      description: 'What goes with the publication, such as its data or the slides of a talk',
      fields: {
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
      },
    },
    details: {
      label: 'Details',
      description: 'Its other identifiers, and an award it received',
      fields: {
        isbn: {
          type: 'string',
          translatable: false,
          label: 'ISBN',
          description: "A book's international number, such as 978-3-16-148410-0",
        },
        arxiv: {
          type: 'string',
          translatable: false,
          label: 'arXiv',
          description: "The publication's number on arXiv, such as 2101.00001",
        },
        pmid: {
          type: 'string',
          translatable: false,
          label: 'PubMed ID',
          description: "The publication's number in PubMed",
        },
        award: {
          type: 'string',
          label: 'Award',
          description: 'An award the publication received, such as Best paper',
        },
      },
    },
  },
})
