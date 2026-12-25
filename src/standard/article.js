/**
 * Article schema - blog posts, news items, documentation
 *
 * Two sections. The `brief` is the card: what a list of articles, a reference to one
 * and the page about one are made from — its title, summary, author, dates, picture and
 * tags. `body` holds what only the article's own page needs: the content, as a
 * ProseMirror document per language, kept out of every list and reference.
 *
 * An article starts as a title and is written over time, so only the title is required
 * and no text has a length limit: an editor that saves as the person writes would meet a
 * limit, or a missing date, as a refused save. Lists go by `date`, never by `updated`: a
 * revision doesn't make an article new. It names no `sort_date` for now, since naming one
 * changes what a filter by a whole day finds on a backend.
 *
 * Its labels and the help under each field are read by whoever fills it in, in their own
 * language (`../standard-translations.js`). An editor shows them beside words of its own, such as when the
 * article was last saved and the tags a site files it under, so `updated` is a revision
 * date and `tags` are keywords: two things with one name on a screen can't be told apart.
 * The help says nothing of a page, since a site may show an article only within another.
 *
 * A site's own choices about an article are not fields of it. Whether the site features
 * it, and how the site groups it, belong to where the site places it — a folder entry's
 * tags and label, and the branch a query selects with `scope:`. Whether it is live is
 * the record's draft state.
 *
 * ⛔ Until version 4.0.0 `body` also held `thumbnail`, `author`, `updated`, `category`,
 * `status`, `featured`, `seo` and `readTime`. `author` and `updated` moved to the brief,
 * where a list can show them. The rest are gone: a list never receives a body field,
 * so a thumbnail there reached no card; a folder entry says what `featured` and
 * `category` said, and the draft state what `status` said; a reading time is the
 * component's to work out from the content; and the page about an article takes its
 * title, description and shared image from the brief, so `seo` reached no page.
 *
 * ⛔ The sections were named `article` and `article_body` until version 3.0.0: every
 * standard schema names its brief section `brief`, and a section name needs no
 * prefix, since sections are namespaces of their own.
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'article',
  version: '4.0.0',
  label: 'Article',
  plural: 'Articles',
  icon: 'lu-newspaper',
  description: 'A blog post, a news item or a page of documentation',

  sections: {
    // The card — what a list and a reference (an entity_ref) carry.
    brief: {
      brief: true,
      label: 'Details',
      description: 'What lists and links show of the article',
      fields: {
        title: {
          type: 'string',
          required: true,
          label: 'Title',
          description: 'The headline, as readers see it',
        },
        excerpt: {
          type: 'string',
          label: 'Summary',
          description: 'A line or two on what the article is about, shown in lists and when it is shared',
        },
        author: {
          type: 'string',
          translatable: false, // a name is the same in every language, and a list may filter by it
          label: 'Author',
          description: 'The name or names the article is published under',
        },
        date: {
          type: 'date',
          label: 'Publication date',
          description: 'The day the article is published. Lists of the latest articles go by it.',
        },
        updated: {
          type: 'date',
          label: 'Revision date',
          description: 'Only if the article was revised after it was published: the day of its last real change',
        },
        image: {
          type: 'image',
          label: 'Picture',
          description: "The article's picture, shown with it, in lists and when it is shared",
        },
        tags: {
          type: 'string',
          many: true,
          translatable: false, // a grouping key, not prose
          label: 'Keywords',
          description: "The article's subjects, in a word or two each, such as health or climate",
        },
      },
    },

    // What only the article's own page needs — never carried by a list or a reference.
    body: {
      label: 'Text',
      fields: {
        // A rich document on the wire (`format: richtext`; md authoring side).
        content: {
          type: 'json',
          format: 'richtext',
          label: 'Text',
          description: 'The article itself',
        },
      },
    },
  },
})
