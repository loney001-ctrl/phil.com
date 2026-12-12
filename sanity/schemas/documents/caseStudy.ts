import {DocumentIcon} from '@sanity/icons/Document'
import {ImageIcon} from '@sanity/icons/Image'
import {PinIcon} from '@sanity/icons/Pin'
import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'caseStudy',
  title: 'Case Study',
  type: 'document',
  icon: DocumentIcon,
  // Uncomment below to have edits publish automatically as you type
  // liveEdit: true,
  fieldsets: [
    {
      name: 'homepage',
      title: 'Homepage feed',
      description:
        'Controls how this case study appears in the Case Files section of the homepage.',
      options: {collapsible: true, collapsed: false},
    },
  ],
  fields: [
    defineField({
      name: 'title',
      description: 'This field is the title of your case study.',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      description:
        'Shown as a subheading under the title, e.g. "How Team Partner International reached Australian real estate agencies". Also added to the page title for search engines.',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      description: 'Unpinned case studies are listed newest first on the homepage.',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'pinned',
      title: 'Pin to homepage',
      description: 'Pinned case studies always appear first in the homepage Case Files feed.',
      type: 'boolean',
      fieldset: 'homepage',
      initialValue: false,
    }),
    defineField({
      name: 'pinOrder',
      title: 'Pin order',
      description: 'Lower numbers appear first among pinned case studies.',
      type: 'number',
      fieldset: 'homepage',
      hidden: ({document}) => !document?.pinned,
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: 'signal',
      title: 'Signal',
      description: 'Short mechanism label shown on the homepage card, e.g. "Referral density".',
      type: 'string',
      fieldset: 'homepage',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'cardHeadline',
      title: 'Card headline',
      description: 'Short headline for the homepage card. Falls back to the title.',
      type: 'string',
      fieldset: 'homepage',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: 'resultStat',
      title: 'Headline result',
      description: 'The big number on the homepage card, e.g. "25×" or "+340%".',
      type: 'string',
      fieldset: 'homepage',
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: 'resultLabel',
      title: 'Result label',
      description: 'What the headline result measures, e.g. "monthly revenue to retainer".',
      type: 'string',
      fieldset: 'homepage',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: 'overview',
      description: 'Used both for the <meta> description tag for SEO, and case study subheader.',
      title: 'Overview',
      type: 'array',
      of: [
        // Paragraphs
        defineArrayMember({
          lists: [],
          marks: {
            annotations: [],
            decorators: [
              {
                title: 'Italic',
                value: 'em',
              },
              {
                title: 'Strong',
                value: 'strong',
              },
            ],
          },
          styles: [],
          type: 'block',
        }),
      ],
      validation: (rule) => rule.max(155).required(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      description:
        'This image will be used as the cover image for the case study. If you choose to add it to the showcase case studies, this is the image displayed in the list within the homepage.',
      type: 'image',
      options: {
        hotspot: true,
      },
      // A warning rather than an error, so a case study can be published before its hero image
      // exists. The page shows a branded hero panel until one is added.
      validation: (rule) => rule.required().warning('Add a cover image for the hero.'),
    }),
    defineField({
      name: 'clientLogo',
      title: 'Client logo',
      description: 'Shown in a circle badge on the case study hero. A square image works best.',
      type: 'image',
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          description: 'Usually "<Client name> logo".',
        }),
      ],
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'duration',
    }),
    defineField({
      name: 'client',
      title: 'Client',
      type: 'string',
    }),
    defineField({
      name: 'site',
      title: 'Site',
      type: 'url',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        layout: 'tags',
      },
    }),
    defineField({
      name: 'description',
      title: 'Case Study Description',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          marks: {
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  {
                    name: 'href',
                    type: 'url',
                    title: 'Url',
                  },
                ],
              },
            ],
          },
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 2', value: 'h2'},
            {title: 'Heading 3', value: 'h3'},
            {title: 'Quote', value: 'blockquote'},
          ],
        }),
        // Custom blocks
        defineArrayMember({
          name: 'timeline',
          type: 'timeline',
        }),
        defineArrayMember({type: 'table'}),
        defineArrayMember({type: 'callout'}),
        defineField({
          type: 'image',
          icon: ImageIcon,
          name: 'image',
          title: 'Image',
          options: {
            hotspot: true,
          },
          preview: {
            select: {
              media: 'asset',
              title: 'caption',
            },
          },
          fields: [
            defineField({
              title: 'Caption',
              name: 'caption',
              type: 'string',
            }),
            defineField({
              name: 'alt',
              type: 'string',
              title: 'Alt text',
              description: 'Alternative text for screenreaders. Falls back on caption if not set',
            }),
          ],
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: 'Homepage order (pinned first)',
      name: 'homepageOrder',
      by: [
        {field: 'pinned', direction: 'desc'},
        {field: 'pinOrder', direction: 'asc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
  ],
  preview: {
    select: {
      title: 'title',
      client: 'client',
      pinned: 'pinned',
      media: 'coverImage',
    },
    prepare({title, client, pinned, media}) {
      return {
        title,
        subtitle: [pinned ? 'Pinned' : null, client].filter(Boolean).join(' · '),
        media: pinned && !media ? PinIcon : media,
      }
    },
  },
})
