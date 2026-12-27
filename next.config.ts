import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig: NextConfig = {
  images: {
    unoptimized: false,
  },
}

export default withPayload(nextConfig)
