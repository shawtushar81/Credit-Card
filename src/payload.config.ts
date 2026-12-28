import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Cards } from './collections/Cards'
import { Offers } from './collections/Offers'
import { Guides } from './collections/Guides'
import { validateDatabaseUrlForEnv } from './lib/validation'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const configuredDatabaseUrl = process.env.DATABASE_URL?.trim() || ''
if (configuredDatabaseUrl) {
  validateDatabaseUrlForEnv(configuredDatabaseUrl, process.env.NODE_ENV)
}

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— Cashback Credit Card Admin',
    },
  },
  collections: [Users, Media, Cards, Offers, Guides],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET?.trim() || 'build-placeholder-secret-replace-in-env',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: configuredDatabaseUrl,
  }),
  onInit: async () => {
    if (!process.env.DATABASE_URL?.trim() || !process.env.PAYLOAD_SECRET?.trim()) {
      throw new Error('DATABASE_URL and PAYLOAD_SECRET must be configured in .env before initializing Payload.')
    }
    validateDatabaseUrlForEnv(process.env.DATABASE_URL, process.env.NODE_ENV)
  },
  sharp,
})
