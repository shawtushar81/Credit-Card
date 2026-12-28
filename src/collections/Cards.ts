import type { CollectionConfig, Field } from 'payload'
import {
  isAdmin,
  isAdminField,
  isAdminOrEditor,
  isAdminOrEditorField,
  publishedOrStaff,
} from '../access/policies'
import {
  computeFeeGroupTotal,
  computeIsLifetimeFree,
  isValidHttpsUrl,
  validateCardCanPublish,
} from '../lib/validation'
import { sourceFields } from './shared/sourceFields'

function createFeeGroup(name: 'joiningFee' | 'annualFee', label: string): Field {
  return {
    name,
    label,
    type: 'group',
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'amountInr',
            type: 'number',
            min: 0,
          },
          {
            name: 'gstPercent',
            type: 'number',
            min: 0,
            max: 100,
          },
          {
            name: 'gstTotalInr',
            type: 'number',
            admin: {
              readOnly: true,
              description: 'Auto-computed only when both amountInr and gstPercent are provided.',
            },
          },
        ],
      },
      ...sourceFields,
    ],
  }
}

export const Cards: CollectionConfig = {
  slug: 'cards',
  timestamps: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'bankName', 'verificationStatus', 'status', 'lastCheckedAt'],
  },
  access: {
    read: publishedOrStaff,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        const merged = { ...(originalDoc || {}), ...data }

        // Compute GST totals ONLY when both amountInr and gstPercent exist
        if (merged.joiningFee) {
          data.joiningFee = {
            ...merged.joiningFee,
            gstTotalInr: computeFeeGroupTotal(merged.joiningFee),
          }
        }
        if (merged.annualFee) {
          data.annualFee = {
            ...merged.annualFee,
            gstTotalInr: computeFeeGroupTotal(merged.annualFee),
          }
        }

        // True ONLY when both fee amounts are explicitly 0 (null/empty is NEVER lifetime free)
        data.isLifetimeFree = computeIsLifetimeFree(
          data.joiningFee ?? merged.joiningFee,
          data.annualFee ?? merged.annualFee
        )

        if (merged.status === 'published') {
          let imageLicensed = true
          if (merged.cardImage) {
            const mediaId = typeof merged.cardImage === 'object' ? merged.cardImage.id : merged.cardImage
            if (mediaId && req?.payload) {
              try {
                const mediaDoc = await req.payload.findByID({
                  collection: 'media',
                  id: mediaId,
                  req,
                })
                imageLicensed = Boolean(
                  mediaDoc?.licenseSourceUrl && mediaDoc?.licensedBy && mediaDoc?.licenseCheckedAt
                )
              } catch {
                imageLicensed = false
              }
            }
          }

          const check = validateCardCanPublish({
            name: merged.name,
            slug: merged.slug,
            bankName: merged.bankName,
            status: merged.status,
            verificationStatus: merged.verificationStatus,
            lastCheckedAt: merged.lastCheckedAt,
            officialProductUrl: merged.officialProductUrl,
            officialMitcUrl: merged.officialMitcUrl,
            cardImage: merged.cardImage,
            cardImageLicenseVerified: imageLicensed,
            joiningFee: data.joiningFee ?? merged.joiningFee,
            annualFee: data.annualFee ?? merged.annualFee,
            waivers: merged.waivers,
            cashbackRules: merged.cashbackRules,
            exclusions: merged.exclusions,
            charges: merged.charges,
            eligibility: merged.eligibility,
            otherFacts: merged.otherFacts,
          })

          if (!check.valid) {
            throw new Error(`Cannot publish card "${merged.name || merged.slug}": ${check.errors.join(' ')}`)
          }
        }

        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'bankName',
      type: 'text',
      required: true,
      admin: { description: 'Issuer text name only — never display bank logos (Rule 2).' },
    },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
    },
    {
      name: 'verificationStatus',
      type: 'select',
      required: true,
      defaultValue: 'UNVERIFIED',
      options: [
        { label: 'UNVERIFIED (Draft Only)', value: 'UNVERIFIED' },
        { label: 'VERIFIED (Official MITC/KFS Backed)', value: 'VERIFIED' },
      ],
    },
    {
      name: 'categories',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Cashback Cards', value: 'cashback' },
        { label: 'Lifetime Free Cards', value: 'lifetime-free' },
        { label: 'Shopping Cards', value: 'shopping' },
        { label: 'Travel Cards', value: 'travel' },
        { label: 'Fuel Cards', value: 'fuel' },
        { label: 'Dining Cards', value: 'dining' },
        { label: 'Premium Cards', value: 'premium' },
        { label: 'Beginner Cards', value: 'beginner' },
      ],
    },
    {
      name: 'cardImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Optional licensed artwork only. Leave blank for a neutral placeholder.' },
    },
    {
      name: 'network',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Visa', value: 'visa' },
        { label: 'Mastercard', value: 'mastercard' },
        { label: 'RuPay', value: 'rupay' },
        { label: 'American Express', value: 'amex' },
        { label: 'Diners Club', value: 'diners' },
      ],
    },
    { name: 'headlineBenefit', type: 'text', required: true },
    { name: 'summary', type: 'textarea', required: true },

    createFeeGroup('joiningFee', 'Joining Fee'),
    createFeeGroup('annualFee', 'Annual / Renewal Fee'),
    {
      name: 'isLifetimeFree',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        description: 'True only when both joiningFee and annualFee amounts are explicitly 0.',
      },
    },

    {
      name: 'waivers',
      type: 'array',
      fields: [
        {
          name: 'appliesTo',
          type: 'select',
          required: true,
          options: [
            { label: 'Joining Fee', value: 'joining' },
            { label: 'Renewal / Annual Fee', value: 'renewal' },
          ],
        },
        { name: 'spendInr', type: 'number', min: 0 },
        { name: 'periodDays', type: 'number', min: 1 },
        { name: 'excludedSpends', type: 'text' },
        ...sourceFields,
      ],
    },

    {
      name: 'cashbackRules',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'ratePercent', type: 'number', min: 0, max: 100 },
        {
          name: 'channel',
          type: 'select',
          options: [
            { label: 'Online', value: 'online' },
            { label: 'Offline / POS', value: 'offline' },
            { label: 'UPI', value: 'upi' },
            { label: 'Partner App', value: 'app' },
            { label: 'Any', value: 'any' },
          ],
        },
        { name: 'merchants', type: 'text' },
        { name: 'mccCodes', type: 'text' },
        { name: 'condition', type: 'text', admin: { description: 'e.g. Prime members only' } },
        { name: 'minTxnInr', type: 'number', min: 0 },
        { name: 'earnStepInr', type: 'number', min: 1 },
        {
          name: 'capType',
          type: 'select',
          options: [
            { label: 'None (Uncapped)', value: 'none' },
            { label: 'Fixed INR', value: 'fixedInr' },
            { label: 'Multiple of Base Cashback', value: 'multipleOfBaseCashback' },
            { label: 'Percent of Credit Limit', value: 'percentOfCreditLimit' },
          ],
        },
        { name: 'capValue', type: 'number', min: 0 },
        { name: 'capGroup', type: 'text' },
        {
          name: 'capPeriod',
          type: 'select',
          options: [
            { label: 'Statement Cycle', value: 'statement' },
            { label: 'Calendar Month', value: 'calendarMonth' },
            { label: 'Year', value: 'year' },
          ],
        },
        { name: 'isBaseRate', type: 'checkbox', defaultValue: false },
        { name: 'effectiveFrom', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'effectiveTo', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        ...sourceFields,
      ],
    },

    {
      name: 'exclusions',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'mccCodes', type: 'text', hasMany: true },
        { name: 'effectiveFrom', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        ...sourceFields,
      ],
    },

    {
      name: 'charges',
      type: 'array',
      admin: { description: 'Rent, wallet load, fuel surcharge, forex markup, etc.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'ratePercent', type: 'number', min: 0, max: 100 },
        { name: 'flatInr', type: 'number', min: 0 },
        { name: 'thresholdInr', type: 'number', min: 0 },
        { name: 'gstPercent', type: 'number', min: 0, max: 100 },
        ...sourceFields,
      ],
    },

    {
      name: 'eligibility',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'minAge', type: 'number', min: 18 },
            { name: 'maxAge', type: 'number', min: 18 },
            { name: 'minMonthlyIncomeInr', type: 'number', min: 0 },
          ],
        },
        { name: 'inviteOnly', type: 'checkbox' },
        { name: 'notes', type: 'textarea' },
        ...sourceFields,
      ],
    },

    {
      name: 'otherFacts',
      type: 'array',
      admin: { description: 'Lounge access, welcome benefits, milestone benefits, redemption rules.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        ...sourceFields,
      ],
    },

    {
      name: 'officialProductUrl',
      type: 'text',
      validate: (val: unknown) => (!val || isValidHttpsUrl(val) ? true : 'Must be a valid https:// URL.'),
    },
    {
      name: 'officialMitcUrl',
      type: 'text',
      validate: (val: unknown) => (!val || isValidHttpsUrl(val) ? true : 'Must be a valid https:// URL.'),
    },
    {
      name: 'affiliateUrl',
      type: 'text',
      admin: {
        description: 'Admin-only write; readable only by admin and editor (hidden from public API).',
      },
      validate: (val: unknown) => (!val || isValidHttpsUrl(val) ? true : 'Must be a valid https:// URL.'),
      access: {
        read: isAdminOrEditorField,
        create: isAdminField,
        update: isAdminField,
      },
    },
    {
      name: 'lastCheckedAt',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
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
