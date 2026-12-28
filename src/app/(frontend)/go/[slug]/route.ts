import { NextResponse } from 'next/server'
import { resolveGoCardUrl } from '@/lib/data/payload'
import { isValidHttpsUrl } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const { dbStatus, destinationUrl } = await resolveGoCardUrl(slug)

  if (dbStatus !== 'ok') {
    return NextResponse.json(
      { error: 'Redirect service is temporarily unavailable due to a database error.' },
      {
        status: 503,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'no-store, private',
        },
      }
    )
  }

  if (!destinationUrl || !isValidHttpsUrl(destinationUrl)) {
    return NextResponse.json(
      { error: 'Published card destination URL is not available.' },
      {
        status: 404,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'no-store, private',
        },
      }
    )
  }

  return NextResponse.redirect(destinationUrl, {
    status: 302,
    headers: {
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store, private',
    },
  })
}
