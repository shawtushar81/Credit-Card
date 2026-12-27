import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access/policies'
import { isValidHttpsUrl } from '../lib/validation'

export const Offers: CollectionConfig = {
  slug: 'offers',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'bankName', 'endsAt', 'status', 'lastCheckedAt'],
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
        if (merged.status === 'published' && !isValidHttpsUrl(merged.officialSourceUrl)) {
          throw new Error('Published offers require a valid official https:// source URL.')
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'bankName', type: 'text', required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'conditions', type: 'textarea', defaultValue: 'Not available' },
    {
      name: 'eligibleCards',
      type: 'relationship',
      relationTo: 'cards',
      hasMany: true,
    },
    { name: 'officialSourceUrl', type: 'text', required: true },
    { name: 'startsAt', type: 'text', required: true, admin: { description: 'YYYY-MM-DD' } },
    { name: 'endsAt', type: 'text', required: true, admin: { description: 'YYYY-MM-DD' } },
    { name: 'lastCheckedAt', type: 'text', required: true, admin: { description: 'YYYY-MM-DD' } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Expired', value: 'expired' },
      ],
    },
  ],
}
