/**
 * Report schema - a report's definition, which an app runs
 *
 * Not the finished document: the text it is written from, the questions it asks of the records it is
 * about, and the document's own words. An app runs it for a subject and a period, and again for the
 * next, so a definition names no person and no dates. No section type of a site shows one.
 *
 * What the values of `subject`, `opens_on`, `type`, `part` and `section` mean is the app's, so they are
 * plain strings here. The `json` fields are the app's too, kept as it writes them.
 *
 * `words`, `blocks`, `questions` and `choices` are lists whose items are known by their `name`, which no
 * other item of the list has: the text names a question, and a choice names the question it reads.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'report',
  version: '1.0.0',
  label: 'Report',
  plural: 'Reports',
  icon: 'lu-file-text',
  source_locale: 'en',
  description:
    "A report's definition: the text a document is written from, the questions it asks of the records it is about, and the document's words. It is run again for each subject and period.",

  sections: {
    info: {
      brief: true,
      label: 'Report',
      description: 'What the report is called, what it is for and whom it is about',
      fields: {
        name: {
          type: 'string',
          required: true,
          label: 'Name',
          description: "The report's name, as a list of reports shows it",
        },
        description: {
          type: 'string',
          label: 'Description',
          description: 'What the report is for',
        },
        subject: {
          type: 'string',
          translatable: false,
          label: 'Subject',
          description:
            "Whom a run is about, in the app's words: person, the reader, or unit, the people placed in a unit or below it",
        },
        made_from: {
          ref: '@academic/report',
          label: 'Made from',
          description: "The report this one was copied from. A copy is its owner's own and does not follow the original.",
        },
      },
    },
    settings: {
      label: 'Settings',
      description: 'What holds for the whole report',
      fields: {
        languages: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Languages',
          description: 'The languages its text is written in',
        },
        opens_on: {
          type: 'string',
          translatable: false,
          label: 'Opening period',
          description: "The period a run opens on, as a rule rather than dates, in the app's words",
        },
      },
    },
    words: {
      many: true,
      label: 'Words',
      description: "The document's own words, one item per word",
      constraints: [{ kind: 'unique_field', field: 'name' }],
      fields: {
        name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Name',
          description: "The word's name, as the app names it",
        },
        text: {
          type: 'string',
          label: 'Text',
          description: 'The word, one text for every language or one per language',
        },
      },
    },
    blocks: {
      many: true,
      label: 'Blocks',
      description: "The report's text, block by block, in order",
      constraints: [{ kind: 'unique_field', field: 'name' }],
      fields: {
        name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Name',
          description: "The block's name, which the report knows it by",
        },
        type: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Type',
          description: "What kind of block it is, in the app's words",
        },
        params: {
          type: 'json',
          label: 'Settings',
          description: "The block's settings, kept as written",
        },
        text: {
          type: 'markdown',
          label: 'Text',
          description: "The block's text, in markdown",
        },
      },
    },
    questions: {
      many: true,
      label: 'Questions',
      description: 'What the report reads, one question per list its text names',
      constraints: [{ kind: 'unique_field', field: 'name' }],
      fields: {
        name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Name',
          description: "The name the report's text gives the list",
        },
        part: {
          type: 'string',
          translatable: false,
          label: 'Part',
          description: "Where the list is read from, in the app's words",
        },
        section: {
          type: 'string',
          translatable: false,
          label: 'Section',
          description: "Where within that part the list is read from, in the app's words",
        },
        dated: {
          type: 'json',
          label: 'Dates',
          description: "Where the list's entries are dated, kept as the app writes it",
        },
        where: {
          type: 'json',
          label: 'Conditions',
          description: 'Which entries the list keeps, kept as the app writes it',
        },
        sort: {
          type: 'json',
          label: 'Order',
          description: "The list's order, kept as the app writes it",
        },
        same: {
          type: 'json',
          label: 'Same entry',
          description: 'When two entries are the same thing, kept as the app writes it',
        },
      },
    },
    choices: {
      many: true,
      label: 'Choices',
      description: "The choices of a list the report's text tests, one item per test",
      constraints: [{ kind: 'unique_field', field: 'name' }],
      fields: {
        name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Name',
          description: "The name the report's text tests the choices by",
        },
        question: {
          type: 'string',
          translatable: false,
          label: 'Question',
          description: 'The question whose list holds the choices',
        },
        field: {
          type: 'string',
          translatable: false,
          label: 'Field',
          description: 'The field of that list the choices are values of',
        },
        names: {
          type: 'json',
          label: 'Choices',
          description: 'The names of the choices, kept as the app writes them',
        },
      },
    },
  },
})
