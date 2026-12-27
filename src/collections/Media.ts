import path from 'path'
import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/policies'
import { isValidHttpsUrl } from '../lib/validation'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'licensedBy', 'licenseCheckedAt'],
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'public/uploads'),
    // Block SVG / script payloads; raster images only
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'licensedBy',
      type: 'select',
      required: true,
      options: [
        { label: 'Issuing Bank (Written/Portal License)', value: 'bank' },
        { label: 'Affiliate Network Asset Kit', value: 'affiliate-network' },
        { label: 'In-house Neutral Asset (Non-bank)', value: 'in-house' },
      ],
    },
    {
      name: 'licenseSourceUrl',
      type: 'text',
      required: true,
      admin: {
        description: 'Required official bank or affiliate network asset license URL (AGENTS.md Rule 2).',
      },
      validate: (val: unknown) => {
        if (!isValidHttpsUrl(val)) {
          return 'Valid https:// license source URL is required for uploaded artwork (Rule 2).'
        }
        return true
      },
    },
    {
      name: 'licenseCheckedAt',
      type: 'text',
      required: true,
      admin: {
        description: 'YYYY-MM-DD',
      },
    },
  ],
}
