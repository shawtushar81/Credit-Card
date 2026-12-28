import type { Field } from 'payload'
import { isValidHttpsUrl } from '../../lib/validation'

export const sourceFields: Field[] = [
  {
    name: 'sourceUrl',
    type: 'text',
    validate: (val: unknown) => {
      if (!val || (typeof val === 'string' && !val.trim())) return true
      if (!isValidHttpsUrl(val)) {
        return 'Source URL must be a valid https:// link.'
      }
      return true
    },
  },
  {
    name: 'lastCheckedAt',
    type: 'date',
    admin: {
      date: {
        pickerAppearance: 'dayOnly',
      },
    },
  },
]
