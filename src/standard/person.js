/**
 * Person schema - team members, authors, contacts
 */
import { withTranslations } from '../standard-translations.js'

export default /* @__PURE__ */ withTranslations({
  name: 'person',
  version: '1.0.0',
  label: 'Person',
  plural: 'People',
  icon: 'lu-user',
  description: 'A team member, an author or a contact',
  preview: { description: ['shortBio', 'bio', 'role'], thumbnail: 'avatar' },

  fields: {
    // Identity
    name: {
      type: 'string',
      required: true,
      label: 'Name',
      description: "The person's full name, as it should appear",
    },
    role: {
      type: 'string',
      label: 'Role',
      description: "The person's job title or role, such as Professor or Design lead",
    },
    department: {
      type: 'string',
      label: 'Department',
      description: 'The department or team the person is part of',
    },

    // Bio
    bio: {
      type: 'markdown',
      label: 'Biography',
      description: "The person's background and work, told in full",
    },
    shortBio: {
      type: 'string',
      label: 'Short biography',
      description: 'One line about the person, for lists',
    },

    // Media
    avatar: {
      type: 'image',
      label: 'Photo',
      description: 'A photo of the person',
    },

    // Contact
    email: {
      type: 'string',
      format: 'email',
      translatable: false,
      label: 'Email',
      description: 'The address people can write to',
    },
    phone: {
      type: 'string',
      translatable: false,
      label: 'Phone',
      description: "The person's phone number, as it should appear",
    },
    location: {
      type: 'string',
      label: 'Location',
      description: 'Where the person is based, such as a city or an office',
    },

    // Links
    website: {
      type: 'url',
      label: 'Website',
      description: "The address of the person's own website",
    },
    social: {
      type: 'object',
      label: 'Social media',
      description: "The person's accounts on social networks",
      fields: {
        twitter: {
          type: 'string',
          translatable: false,
          label: 'X (Twitter)',
          description: "The name of the person's account on X",
        },
        linkedin: {
          type: 'string',
          translatable: false,
          label: 'LinkedIn',
          description: "The address of the person's LinkedIn profile",
        },
        github: {
          type: 'string',
          translatable: false,
          label: 'GitHub',
          description: "The person's username on GitHub",
        },
        mastodon: {
          type: 'string',
          translatable: false,
          label: 'Mastodon',
          description: "The person's account on Mastodon, with its server, such as @name@mastodon.social",
        },
        bluesky: {
          type: 'string',
          translatable: false,
          label: 'Bluesky',
          description: "The name of the person's account on Bluesky, such as name.bsky.social",
        },
      },
    },

    // Metadata
    featured: {
      type: 'boolean',
      label: 'Featured',
      description: 'Whether to give the person a prominent place',
    },
    order: {
      type: 'number',
      label: 'Display order',
      description: "A number for the person's place in lists: 1 comes before 2",
    },
  },
})
