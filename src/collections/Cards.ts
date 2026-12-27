import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrEditor, publishedOrStaff } from '../access/policies'
import { validateCardCanPublish } from '../lib/validation'

export const Cards: CollectionConfig = {
  slug: 'cards',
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

        // Keep GST-inclusive fees deterministic (18% GST)
        const joining = Number(merged.joiningFeeInr || 0)
        const annual = Number(merged.annualFeeInr || 0)
        data.joiningFeeGstInr = Math.round(joining * 1.18)
        data.annualFeeGstInr = Math.round(annual * 1.18)
        data.isLifetimeFree = joining === 0 && annual === 0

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
                imageLicensed = Boolean(mediaDoc?.licenseSourceUrl && mediaDoc?.licensedBy)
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
            verifiedFacts: merged.verifiedFacts,
            cardImage: merged.cardImage,
            cardImageLicenseVerified: imageLicensed,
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
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'bankName',
      type: 'text',
      required: true,
      admin: {
        description: 'Issuer text name only — never display bank logos (Rule 2).',
      },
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
      admin: {
        description: 'Optional licensed artwork only. Leave blank to render a neutral placeholder.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'joiningFeeInr', type: 'number', min: 0, defaultValue: 0 },
        { name: 'joiningFeeGstInr', type: 'number', min: 0, defaultValue: 0, admin: { readOnly: true } },
        { name: 'annualFeeInr', type: 'number', min: 0, defaultValue: 0 },
        { name: 'annualFeeGstInr', type: 'number', min: 0, defaultValue: 0, admin: { readOnly: true } },
      ],
    },
    {
      name: 'isLifetimeFree',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true },
    },
    { name: 'waiverSpendInr', type: 'number', min: 0, defaultValue: 0 },
    { name: 'feeWaiverRule', type: 'text', defaultValue: 'Not available' },
    { name: 'headlineBenefit', type: 'text', required: true },
    { name: 'summary', type: 'textarea', required: true },
    {
      name: 'benefits',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'rate', type: 'text', required: true },
        { name: 'monthlyCap', type: 'text', defaultValue: 'Not available' },
        { name: 'notes', type: 'text' },
      ],
    },
    {
      name: 'comparisonAttributes',
      type: 'group',
      fields: [
        { name: 'rewardPoints', type: 'text', defaultValue: 'Not available' },
        { name: 'welcomeBenefits', type: 'text', defaultValue: 'Not available' },
        { name: 'loungeAccess', type: 'text', defaultValue: 'Not available' },
        { name: 'fuelSurchargeWaiver', type: 'text', defaultValue: 'Not available' },
        { name: 'milestoneBenefits', type: 'text', defaultValue: 'Not available' },
        { name: 'eligibility', type: 'text', defaultValue: 'Not available' },
        { name: 'importantExclusions', type: 'textarea', defaultValue: 'Not available' },
      ],
    },
    {
      name: 'officialProductUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'officialMitcUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'affiliateUrl',
      type: 'text',
      defaultValue: '',
      admin: {
        description: 'Admin-only managed affiliate URL (always rendered with rel="sponsored nofollow noopener").',
      },
      access: {
        create: isAdminField,
        update: isAdminField,
      },
    },
    {
      name: 'verifiedFacts',
      type: 'array',
      admin: {
        description: 'Every published fact requires an official https:// sourceUrl and lastCheckedAt date.',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'sourceUrl', type: 'text' },
        { name: 'lastCheckedAt', type: 'text' },
      ],
    },
    {
      name: 'lastCheckedAt',
      type: 'text',
      admin: { description: 'YYYY-MM-DD' },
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
