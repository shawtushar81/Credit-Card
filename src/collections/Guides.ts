import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access/policies'

export const Guides: CollectionConfig = {
  slug: 'guides',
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
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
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
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'lastCheckedAt', type: 'text', required: true, admin: { description: 'YYYY-MM-DD' } },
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
