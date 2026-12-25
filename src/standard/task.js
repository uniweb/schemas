/**
 * Task schema - something to be done
 *
 * A piece of work as people plan and track it: what is to be done, where it stands, how much it
 * matters, when it is due, and the steps that get it done. A team's work, a client's requests, a
 * member's own list, a site's public roadmap.
 *
 * Three sections. The `brief` is the card, what a list of tasks and a reference to one carry: its
 * title, status, priority, due date and tags, and the task it is part of. `notes` holds what only
 * the task's own page needs, kept out of every list. `checklist` holds its steps, in order, each
 * ticked off on its own: done as part of the task, by the people who do it.
 *
 * A part of a task that is done on its own, by other people or on another schedule, is a task of
 * its own, which names the task it is part of as its `parent`: its lifecycle, and who may work on
 * it, are its own. Since `parent` is in the brief, a list of tasks says which are part of which.
 *
 * Who does a task is not a field of it. On a backend, people reach an entry as its owner or by a
 * grant on it, so a task is shared, to edit it, with whoever does it, and what a site calls that,
 * such as assigned, is the site's. A field names an entry, never an account.
 *
 * Left out: when it was started or finished, how long it should take, and what it waits on, which
 * a site that tracks them keeps in a type of its own.
 */
import { withTranslations } from '../standard-translations.js'

const STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
  { value: 'cancelled', label: 'Cancelled' },
]

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export default /* @__PURE__ */ withTranslations({
  name: 'task',
  version: '1.0.0',
  label: 'Task',
  plural: 'Tasks',
  icon: 'lu-square-check',
  description: 'Something to be done: where it stands, when it is due, and its steps',

  sections: {
    // The card: what a list of tasks and a reference to one carry.
    brief: {
      brief: true,
      label: 'Details',
      description: 'What lists and links show of the task',
      fields: {
        title: {
          type: 'string',
          required: true,
          label: 'Title',
          description: 'What is to be done',
        },
        status: {
          type: 'string',
          translatable: false,
          enum: STATUSES,
          label: 'Status',
          description: 'Where the task stands. Left empty, to do.',
        },
        priority: {
          type: 'string',
          translatable: false,
          enum: PRIORITIES,
          label: 'Priority',
          description: 'How much the task matters next to others. Left empty, it has none.',
        },
        due: {
          type: 'date',
          label: 'Due date',
          description: 'The day the task is due',
        },
        tags: {
          type: 'string',
          many: true,
          translatable: false, // a grouping key, not prose
          label: 'Keywords',
          description: 'Words to group tasks by, such as a project or an area',
        },
        parent: {
          ref: '@std/task',
          label: 'Part of',
          description: 'The task this one is part of, for a part done on its own',
        },
      },
    },

    // What only the task's own page needs, never carried by a list or a reference.
    notes: {
      label: 'Notes',
      fields: {
        content: {
          type: 'json',
          format: 'richtext',
          label: 'Notes',
          description: 'What someone doing the task needs to know',
        },
      },
    },

    // Its steps, in order, each ticked off on its own.
    checklist: {
      many: true,
      label: 'Checklist',
      description: "The task's steps, in order, each checked off on its own",
      fields: {
        title: {
          type: 'string',
          required: true,
          label: 'Step',
          description: 'What the step is',
        },
        done: {
          type: 'boolean',
          label: 'Done',
          description: 'Whether the step is done',
        },
      },
    },
  },
})
