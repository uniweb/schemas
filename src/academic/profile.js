/**
 * Profile schema - what a person says of themself at an academic institution
 *
 * `@std/person` is someone a site shows: a name, a role and a photo. A profile is written by the person
 * it is about, so it holds more: their appointments, their degrees, their office hours, and the work
 * they choose to show. The `brief` is the card, what a list of people shows of each one.
 *
 * `publications` and `articles` are lists of links, one item for each. A publication and an article
 * are entries of their own, and neither names a profile, so the profile is where a page finds the ones
 * to show. Adding, moving or removing an item changes the list and never the entry. A project and a
 * group do name their people (`members`), so a profile lists neither.
 *
 * It names units in two places. The brief holds the person's own: the main one, and a second for whoever
 * belongs to two, so a card shows both and a query finds the person by either. They are the person's to
 * set, and only to units they are placed in. `appointments` lists the positions they hold in others, such
 * as a research centre's director, each with its title.
 *
 * No field says whether a profile is public: an entry's draft state does, for every type.
 *
 * Its words speak of the person and never to them, since someone they let edit it fills it in too.
 */
import { withTranslations } from '../academic-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'profile',
  version: '1.0.0',
  label: 'Profile',
  plural: 'Profiles',
  icon: 'lu-user',
  source_locale: 'en',
  description: "A person's public profile: who they are, what they work on, and the work they choose to show",
  preview: { title: ['first_name', 'family_name'], description: ['short_bio', 'position_title'], thumbnail: 'photo' },

  sections: {
    brief: {
      brief: true,
      label: 'Identity',
      description: "The person's name, position and picture, as their page and lists of people show them",
      // A person says which units are theirs, and a backend takes only ones they are placed in: a member of
      // Computer Science names neither Law nor the faculty above it. `appointments` has no such rule, since
      // a centre's director may be placed in their department alone.
      constraints: [
        { kind: 'requires_direct_membership', field: 'unit' },
        { kind: 'requires_direct_membership', field: 'second_unit' },
      ],
      fields: {
        first_name: {
          type: 'string',
          translatable: false,
          label: 'First name',
          description: 'The given name. Leave it empty for someone with a single name.',
        },
        middle_name: {
          type: 'string',
          translatable: false,
          label: 'Middle name',
          description: 'A middle name or its initial, for someone who uses one',
        },
        // The one name a profile must have: some people have a single name.
        family_name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Family name',
          description: "The family name, or the person's only name",
        },
        name_suffix: {
          type: 'string',
          max_length: 40,
          label: 'Name suffix',
          description: 'Shown after the name, such as PhD or FRSC',
        },
        pronouns: {
          type: 'string',
          max_length: 40,
          label: 'Pronouns',
          description: "The person's pronouns, such as she/her or they/them",
        },
        member_type: {
          type: 'string',
          enum: [
            { value: 'faculty', label: 'Faculty member' },
            { value: 'librarian', label: 'Librarian' },
            { value: 'researcher', label: 'Researcher' },
            { value: 'postdoc', label: 'Postdoctoral fellow' },
            { value: 'graduate_student', label: 'Graduate student' },
            { value: 'staff', label: 'Staff' },
            { value: 'emeritus', label: 'Emeritus' },
            { value: 'other', label: 'Other' },
          ],
          label: 'Type of position',
          description: 'The kind of position the person holds, so lists can group people by it',
        },
        position_title: {
          type: 'string',
          max_length: 250,
          label: 'Position title',
          description: 'The title as it should appear publicly, such as Associate Professor of Biology',
        },
        unit: {
          ref: '@academic/unit',
          label: 'Academic unit',
          description: "The person's main unit, such as their department",
        },
        second_unit: {
          ref: '@academic/unit',
          label: 'Second unit',
          description: 'For someone who belongs to two units, such as Computer Science and Mathematics. A position in a research centre goes under Current appointments.',
        },
        short_bio: {
          type: 'string',
          max_length: 140,
          label: 'One-line bio',
          description: 'Shown under the name and in lists of people',
        },
        keywords: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Research interests',
          description: 'What the person works on, in a word or two each',
        },
        photo: {
          type: 'image',
          label: 'Photo',
          description: 'A photo of the person, for their page and lists of people',
        },
        cover: {
          type: 'image',
          label: 'Cover picture',
          description: 'A wide picture for the top of the page',
        },
      },
    },
    contact: {
      label: 'Contact',
      description: 'How to reach the person, as the profile shows it',
      fields: {
        email: {
          type: 'email',
          max_length: 100,
          label: 'Email',
          description: 'The address people can write to',
        },
        phone: {
          type: 'string',
          translatable: false,
          max_length: 40,
          label: 'Phone',
          description: 'The number people can call',
        },
        office: {
          type: 'string',
          max_length: 100,
          label: 'Office',
          description: 'Building and room',
        },
        orcid: {
          type: 'string',
          translatable: false,
          pattern: '[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]',
          label: 'ORCID iD',
          description: 'The identifier alone, such as 0000-0002-1825-0097, without the orcid.org address',
        },
      },
    },
    biography: {
      label: 'Biography',
      fields: {
        text: {
          type: 'richtext',
          max_length: 5000,
          label: 'Biography',
          description: "The person's background and work, told in full",
        },
      },
    },
    research: {
      label: 'Research',
      fields: {
        description: {
          type: 'richtext',
          max_length: 5000,
          label: 'Research description',
          description: 'What the person works on and why, for readers who may not know the field',
        },
      },
    },
    publications: {
      many: true,
      label: 'Publications',
      description: "The publications shown on the profile. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'publication' }],
      fields: {
        publication: {
          ref: '@academic/publication',
          required: true,
          label: 'Publication',
          description: 'A publication to show on the profile',
        },
      },
    },
    articles: {
      many: true,
      label: 'Articles',
      description: "The articles shown on the profile. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'article' }],
      fields: {
        article: {
          ref: '@std/article',
          required: true,
          label: 'Article',
          description: 'An article to show on the profile',
        },
      },
    },
    appointments: {
      many: true,
      label: 'Current appointments',
      description: "The person's other positions at the institution, such as director of a research centre",
      fields: {
        unit: {
          ref: '@academic/unit',
          required: true,
          label: 'Unit',
          description: 'The unit the position is in, such as a research centre',
        },
        position_title: {
          type: 'string',
          max_length: 250,
          label: 'Title',
          description: 'The title there, such as Adjunct Professor',
        },
        additional_information: {
          type: 'richtext',
          max_length: 2000,
          label: 'More about it',
          description: 'Anything else to say about the appointment',
        },
      },
    },
    affiliations: {
      many: true,
      label: 'Affiliations',
      description: "The person's roles at other organizations",
      constraints: [{ kind: 'field_order', before: 'start_date', after: 'end_date' }],
      fields: {
        organization: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Organization',
          description: 'The organization, such as a hospital or a learned society',
        },
        department: {
          type: 'string',
          max_length: 250,
          label: 'Department',
          description: 'The part of the organization, if there is one to name',
        },
        position_title: {
          type: 'string',
          max_length: 250,
          label: 'Role',
          description: 'The role there, such as Scientific Advisor',
        },
        description: {
          type: 'richtext',
          max_length: 1000,
          label: 'Description',
          description: 'What the role involves',
        },
        start_date: {
          type: 'date',
          format: 'year-month',
          label: 'Start',
          description: 'The month it began',
        },
        end_date: {
          type: 'date',
          format: 'year-month',
          label: 'End',
          description: 'The month it ended. Leave it empty while it continues.',
        },
      },
    },
    degrees: {
      many: true,
      label: 'Selected degrees',
      description: "The degrees to show on the profile. They don't have to be all of them.",
      fields: {
        degree_name: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Degree',
          description: 'The degree, such as PhD or Master of Science',
        },
        specialty: {
          type: 'string',
          max_length: 250,
          label: 'Specialty',
          description: 'The field of study, such as Molecular Biology',
        },
        institution: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Institution',
          description: 'The university or college that granted it',
        },
        year: {
          type: 'date',
          format: 'year',
          label: 'Year',
          description: 'The year it was granted',
        },
      },
    },
    teaching: {
      many: true,
      label: 'Current teaching',
      fields: {
        course_name: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Course',
          description: "The course's title, with its code if it has one",
        },
        role: {
          type: 'string',
          max_length: 250,
          label: 'Role',
          description: 'What the person does in the course, such as Professor or Lab Coordinator',
        },
        url: {
          type: 'url',
          max_length: 250,
          label: 'Course page',
          description: "The address of the course's page",
        },
      },
    },
    office_hours: {
      many: true,
      label: 'Office hours',
      fields: {
        day: {
          type: 'string',
          required: true,
          enum: [
            { value: 'monday', label: 'Monday' },
            { value: 'tuesday', label: 'Tuesday' },
            { value: 'wednesday', label: 'Wednesday' },
            { value: 'thursday', label: 'Thursday' },
            { value: 'friday', label: 'Friday' },
            { value: 'saturday', label: 'Saturday' },
            { value: 'sunday', label: 'Sunday' },
          ],
          label: 'Day',
          description: 'The day of the week',
        },
        start_time: {
          type: 'string',
          translatable: false,
          pattern: '([01][0-9]|2[0-3]):[0-5][0-9]',
          label: 'From',
          description: 'On the 24-hour clock, such as 14:30',
        },
        end_time: {
          type: 'string',
          translatable: false,
          pattern: '([01][0-9]|2[0-3]):[0-5][0-9]',
          label: 'To',
          description: 'On the 24-hour clock, such as 16:00',
        },
        building: {
          type: 'string',
          max_length: 250,
          label: 'Building',
          description: 'A building, or Online',
        },
        room: {
          type: 'string',
          translatable: false,
          max_length: 20,
          label: 'Room',
          description: "The room's number",
        },
        notes: {
          type: 'string',
          max_length: 1000,
          label: 'Notes',
          description: 'Anything else to know, such as whether to write first',
        },
      },
    },
    supervision: {
      many: true,
      label: 'Current supervision',
      description: 'The students the person supervises, named on the profile',
      fields: {
        supervisee: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Student',
          description: "The student's name, as it should appear",
        },
        expected_end_date: {
          type: 'date',
          format: 'year-month',
          label: 'Expected completion',
          description: 'The month the student should finish',
        },
      },
    },
    links: {
      many: true,
      label: 'Links',
      description: "The person's other pages, such as a lab's website or Google Scholar",
      fields: {
        link_type: {
          type: 'string',
          enum: [
            { value: 'personal', label: 'Personal website' },
            { value: 'lab', label: 'Lab website' },
            { value: 'institutional', label: 'Page at the institution' },
            { value: 'scholar', label: 'Google Scholar' },
            { value: 'linkedin', label: 'LinkedIn' },
            { value: 'bluesky', label: 'Bluesky' },
            { value: 'mastodon', label: 'Mastodon' },
            { value: 'x', label: 'X' },
            { value: 'github', label: 'GitHub' },
            { value: 'other', label: 'Other' },
          ],
          label: 'Type',
          description: 'What the link leads to',
        },
        label: {
          type: 'string',
          max_length: 250,
          label: 'Text',
          description: 'What the link says, if not its type',
        },
        url: {
          type: 'url',
          required: true,
          label: 'Address',
          description: 'The full address, starting with https://',
        },
      },
    },
  },
})
