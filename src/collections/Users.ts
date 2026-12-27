import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access/policies'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'totpEnabled'],
  },
  auth: {
    // Limit brute-force login attempts (5 failed tries -> 15-minute lockout)
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 7200,
  },
  access: {
    admin: ({ req: { user } }) => {
      const role = (user as { role?: string } | null)?.role
      return role === 'admin' || role === 'editor'
    },
    read: isAdminOrSelf,
    create: isAdmin,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: {
        create: isAdminField,
        update: isAdminField,
      },
    },
    {
      name: 'totpEnabled',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Proposed 2FA flag — enabled after authenticator QR verification.',
      },
      access: {
        update: isAdminField,
      },
    },
    {
      name: 'totpSecretEncrypted',
      type: 'text',
      hidden: true,
      access: {
        read: () => false,
        update: () => false,
      },
    },
  ],
}
