/**
 * Profile schema - a person's public page at an academic institution
 *
 * `@std/person` is someone a page shows: a name, a role and a photo. A profile is the page a person
 * keeps about themself, so it holds more: their appointments, their degrees, their office hours, and
 * the work they choose to show. The `brief` is the card, what a list of people shows of each one.
 *
 * `publications` and `articles` are lists of links, one item for each. A publication and an article
 * are entries of their own, and neither names a profile, so the profile is where a page finds the ones
 * to show. Adding, moving or removing an item changes the list and never the entry. A project and a
 * group do name their people (`members`), so a profile lists neither.
 *
 * No field says whether a profile is public: an entry's draft state does, for every type.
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

  sections: {
    brief: {
      brief: true,
      label: 'Identity',
      description: 'Your name, position and picture, as your page and lists of people show them',
      fields: {
        first_name: {
          type: 'string',
          translatable: false,
          label: 'First name',
          description: 'Your given name. Leave it empty if you have only one name.',
        },
        middle_name: {
          type: 'string',
          translatable: false,
          label: 'Middle name',
          description: 'A middle name or its initial, if you use one',
        },
        // The one name a profile must have: some people have a single name.
        family_name: {
          type: 'string',
          required: true,
          translatable: false,
          label: 'Family name',
          description: 'Your family name, or your only name',
        },
        name_suffix: {
          type: 'string',
          max_length: 40,
          label: 'Name suffix',
          description: 'Shown after your name, such as PhD or FRSC',
        },
        pronouns: {
          type: 'string',
          max_length: 40,
          label: 'Pronouns',
          description: 'The pronouns you use, such as she/her or they/them',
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
          description: 'The kind of position you hold, so lists can group people by it',
        },
        position_title: {
          type: 'string',
          max_length: 250,
          label: 'Position title',
          description: 'Your title as it should appear publicly, such as Associate Professor of Biology',
        },
        short_bio: {
          type: 'string',
          max_length: 140,
          label: 'One-line bio',
          description: 'Shown under your name and in lists of people',
        },
        keywords: {
          type: 'string',
          many: true,
          translatable: false,
          label: 'Research interests',
          description: 'What you work on, in a word or two each',
        },
        photo: {
          type: 'image',
          label: 'Photo',
          description: 'A photo of you, for your page and lists of people',
        },
        cover: {
          type: 'image',
          label: 'Cover picture',
          description: 'A wide picture for the top of your page',
        },
      },
    },
    contact: {
      label: 'Contact',
      description: 'How people can reach you. All of it is public.',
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
          description: 'Your ORCID identifier, such as 0000-0002-1825-0097',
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
          description: 'Your background and work, told in full',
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
          description: 'What you work on and why, for readers who may not know your field',
        },
      },
    },
    publications: {
      many: true,
      label: 'Publications',
      description: "The publications shown on your public profile. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'publication' }],
      fields: {
        publication: {
          ref: '@std/publication',
          required: true,
          label: 'Publication',
          description: 'A publication to show on your profile',
        },
      },
    },
    articles: {
      many: true,
      label: 'Articles',
      description: "The articles shown on your public profile. Removing one here doesn't delete it.",
      constraints: [{ kind: 'unique_field', field: 'article' }],
      fields: {
        article: {
          ref: '@std/article',
          required: true,
          label: 'Article',
          description: 'An article to show on your profile',
        },
      },
    },
    appointments: {
      many: true,
      label: 'Current appointments',
      description: 'Your positions at the institution, cross-appointments included',
      fields: {
        unit: {
          type: 'string',
          required: true,
          max_length: 250,
          label: 'Department or unit',
          description: 'The part of the institution it is with, such as Department of Biology',
        },
        position_title: {
          type: 'string',
          max_length: 250,
          label: 'Title',
          description: 'Your title there, such as Adjunct Professor',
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
      description: 'Your roles at other organizations',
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
          description: 'Your role there, such as Scientific Advisor',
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
      description: "The degrees to show on your page. They don't have to be all of them.",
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
          description: 'What you do in the course, such as Professor or Lab Coordinator',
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
      description: 'The students you supervise. Their names will be public.',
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
      description: "Your other pages, such as your lab's website or Google Scholar",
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
