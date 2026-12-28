import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access/policies'
import { isValidHttpsUrl, validateGuideCanPublish } from '../lib/validation'

export const Guides: CollectionConfig = {
  slug: 'guides',
  timestamps: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'lastCheckedAt'],
  },
  access: {
    read: publishedOrStaff,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const merged = { ...(originalDoc || {}), ...data }
        const check = validateGuideCanPublish({
          officialSources: merged.officialSources,
          lastCheckedAt: merged.lastCheckedAt,
          status: merged.status,
        })
        if (!check.valid) {
          throw new Error(check.errors.join(' '))
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        'Credit Card Basics',
        'Cashback Explained',
        'Credit Score',
        'Credit Card Fees',
        'Rewards and Benefits',
        'Travel Cards',
        'Credit Card Comparisons',
        'Financial Awareness',
      ],
    },
    { name: 'summary', type: 'textarea', required: true },
    {
      name: 'sections',
      type: 'array',
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
    {
      name: 'officialSources',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'url',
          type: 'text',
          required: true,
          validate: (val: unknown) => (isValidHttpsUrl(val) ? true : 'Official source URL must use https://.'),
        },
      ],
    },
    {
      name: 'relatedCards',
      type: 'relationship',
      relationTo: 'cards',
      hasMany: true,
    },
    {
      name: 'lastCheckedAt',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'canonicalUrl', type: 'text' },
      ],
    },
  ],
}
