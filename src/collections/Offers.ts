import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access/policies'
import { isValidHttpsUrl, validateOfferCanPublish } from '../lib/validation'

export const Offers: CollectionConfig = {
  slug: 'offers',
  timestamps: true,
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
        const check = validateOfferCanPublish({
          officialSourceUrl: merged.officialSourceUrl,
          lastCheckedAt: merged.lastCheckedAt,
          startsAt: merged.startsAt,
          endsAt: merged.endsAt,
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
    { name: 'bankName', type: 'text', required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'conditions', type: 'textarea' },
    {
      name: 'eligibleCards',
      type: 'relationship',
      relationTo: 'cards',
      hasMany: true,
    },
    {
      name: 'officialSourceUrl',
      type: 'text',
      required: true,
      validate: (val: unknown) => (isValidHttpsUrl(val) ? true : 'Official source URL must use https://.'),
    },
    {
      name: 'startsAt',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'endsAt',
      type: 'date',
      required: true,
      index: true,
      admin: { date: { pickerAppearance: 'dayOnly' } },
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
        { label: 'Expired', value: 'expired' },
      ],
    },
  ],
}
