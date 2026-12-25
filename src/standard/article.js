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
 * language (`i18n`). An editor shows them beside words of its own, such as when the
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
export default {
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

  // Every label and help text above, in the other languages the framework's words come in.
  i18n: {
    fr: {
      'model.label': 'Article',
      'model.plural': 'Articles',
      'model.description': 'Un billet de blogue, une nouvelle ou une page de documentation',
      'section.brief.label': 'Détails',
      'section.brief.description': "Ce que les listes et les liens montrent de l'article",
      'section.brief.field.title.label': 'Titre',
      'section.brief.field.title.description': 'Le titre, tel que les lecteurs le voient',
      'section.brief.field.excerpt.label': 'Résumé',
      'section.brief.field.excerpt.description': "Une ou deux lignes sur le sujet de l'article, affichées dans les listes et lorsqu'il est partagé",
      'section.brief.field.author.label': 'Auteur',
      'section.brief.field.author.description': "Le ou les noms sous lesquels l'article est publié",
      'section.brief.field.date.label': 'Date de publication',
      'section.brief.field.date.description': "Le jour où l'article est publié. Les listes des derniers articles suivent cette date.",
      'section.brief.field.updated.label': 'Date de révision',
      'section.brief.field.updated.description': "Seulement si l'article a été révisé après sa publication : le jour de sa dernière modification importante",
      'section.brief.field.image.label': 'Image',
      'section.brief.field.image.description': "L'image de l'article, affichée avec lui, dans les listes et lorsqu'il est partagé",
      'section.brief.field.tags.label': 'Mots-clés',
      'section.brief.field.tags.description': "Les sujets de l'article, en un ou deux mots chacun, comme santé ou climat",
      'section.body.label': 'Texte',
      'section.body.field.content.label': 'Texte',
      'section.body.field.content.description': "L'article lui-même",
    },
    es: {
      'model.label': 'Artículo',
      'model.plural': 'Artículos',
      'model.description': 'Una entrada de blog, una noticia o una página de documentación',
      'section.brief.label': 'Detalles',
      'section.brief.description': 'Lo que las listas y los enlaces muestran del artículo',
      'section.brief.field.title.label': 'Título',
      'section.brief.field.title.description': 'El título, tal como lo ven los lectores',
      'section.brief.field.excerpt.label': 'Resumen',
      'section.brief.field.excerpt.description': 'Una o dos líneas sobre el tema del artículo, que se muestran en las listas y al compartirlo',
      'section.brief.field.author.label': 'Autor',
      'section.brief.field.author.description': 'El nombre o los nombres con los que se publica el artículo',
      'section.brief.field.date.label': 'Fecha de publicación',
      'section.brief.field.date.description': 'El día en que se publica el artículo. Las listas de los últimos artículos siguen esta fecha.',
      'section.brief.field.updated.label': 'Fecha de revisión',
      'section.brief.field.updated.description': 'Solo si el artículo se revisó después de publicarse: el día de su último cambio importante',
      'section.brief.field.image.label': 'Imagen',
      'section.brief.field.image.description': 'La imagen del artículo, que se muestra con él, en las listas y al compartirlo',
      'section.brief.field.tags.label': 'Palabras clave',
      'section.brief.field.tags.description': 'Los temas del artículo, en una o dos palabras cada uno, como salud o clima',
      'section.body.label': 'Texto',
      'section.body.field.content.label': 'Texto',
      'section.body.field.content.description': 'El artículo en sí',
    },
    de: {
      'model.label': 'Artikel',
      'model.plural': 'Artikel',
      'model.description': 'Ein Blogbeitrag, eine Nachricht oder eine Dokumentationsseite',
      'section.brief.label': 'Angaben',
      'section.brief.description': 'Was Listen und Links vom Artikel zeigen',
      'section.brief.field.title.label': 'Titel',
      'section.brief.field.title.description': 'Die Überschrift, wie Leser sie sehen',
      'section.brief.field.excerpt.label': 'Zusammenfassung',
      'section.brief.field.excerpt.description': 'Ein oder zwei Zeilen zum Thema des Artikels, zu sehen in Listen und beim Teilen',
      'section.brief.field.author.label': 'Autor',
      'section.brief.field.author.description': 'Der Name oder die Namen, unter denen der Artikel erscheint',
      'section.brief.field.date.label': 'Veröffentlichungsdatum',
      'section.brief.field.date.description': 'Der Tag, an dem der Artikel erscheint. Listen der neuesten Artikel richten sich danach.',
      'section.brief.field.updated.label': 'Überarbeitungsdatum',
      'section.brief.field.updated.description': 'Nur wenn der Artikel nach dem Erscheinen überarbeitet wurde: der Tag der letzten wesentlichen Änderung',
      'section.brief.field.image.label': 'Bild',
      'section.brief.field.image.description': 'Das Bild zum Artikel, zu sehen beim Artikel, in Listen und beim Teilen',
      'section.brief.field.tags.label': 'Schlüsselwörter',
      'section.brief.field.tags.description': 'Die Themen des Artikels, in je ein oder zwei Wörtern, etwa Gesundheit oder Klima',
      'section.body.label': 'Text',
      'section.body.field.content.label': 'Text',
      'section.body.field.content.description': 'Der Artikel selbst',
    },
    zh: {
      'model.label': '文章',
      'model.plural': '文章',
      'model.description': '博客文章、新闻或文档页面',
      'section.brief.label': '基本信息',
      'section.brief.description': '列表和链接中显示的文章信息',
      'section.brief.field.title.label': '标题',
      'section.brief.field.title.description': '读者看到的标题',
      'section.brief.field.excerpt.label': '摘要',
      'section.brief.field.excerpt.description': '用一两句话介绍文章内容，显示在列表中和分享时',
      'section.brief.field.author.label': '作者',
      'section.brief.field.author.description': '文章的署名，可以是一人或多人',
      'section.brief.field.date.label': '发布日期',
      'section.brief.field.date.description': '文章发布的日期。最新文章列表按此日期排序。',
      'section.brief.field.updated.label': '修订日期',
      'section.brief.field.updated.description': '仅当文章发布后修订过才填写：最近一次重要修改的日期',
      'section.brief.field.image.label': '图片',
      'section.brief.field.image.description': '文章的配图，随文章显示，也用于列表和分享',
      'section.brief.field.tags.label': '关键词',
      'section.brief.field.tags.description': '文章涉及的主题，每个一两个词，例如健康或气候',
      'section.body.label': '正文',
      'section.body.field.content.label': '正文',
      'section.body.field.content.description': '文章本身',
    },
  },
}
