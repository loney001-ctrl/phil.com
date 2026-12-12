import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {defineField, defineType} from 'sanity'

/** A highlighted call to action inside a portable text body. */
export default defineType({
  name: 'callout',
  title: 'Call to action',
  type: 'object',
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'linkLabel',
      title: 'Button label',
      type: 'string',
    }),
    defineField({
      name: 'href',
      title: 'Button link',
      description: 'A full URL, or a site path such as /#contact.',
      type: 'url',
      validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto']}),
    }),
  ],
  preview: {
    select: {title: 'text'},
    prepare: ({title}) => ({title, subtitle: 'Call to action'}),
  },
})
