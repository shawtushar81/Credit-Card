import fs from 'node:fs'
import path from 'node:path'
import type { Guide } from '@/types'
import {
  estimateReadingTime,
  extractToc,
  normalizeGuideFrontmatter,
  parseFrontmatter,
} from '@/lib/markdown'

const GUIDES_DIR = path.resolve(process.cwd(), 'content/guides')

/**
 * Loads all `.md` and `.mdx` guide files from `content/guides/`.
 * Only guides with `status: 'published'` are exposed on public pages.
 */
export function loadGuideFiles(): Guide[] {
  if (!fs.existsSync(GUIDES_DIR)) return []

  const files = fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => /\.(md|mdx)$/i.test(f) && !f.startsWith('_'))
    .sort()

  return files.map((fileName) => {
    const raw = fs.readFileSync(path.join(GUIDES_DIR, fileName), 'utf8')
    const { data, body } = parseFrontmatter(raw)
    const fallbackSlug = fileName.replace(/\.(md|mdx)$/i, '')
    const frontmatter = normalizeGuideFrontmatter(data, fallbackSlug)

    return {
      ...frontmatter,
      readingTimeMinutes: estimateReadingTime(body),
      body,
      toc: extractToc(body),
    }
  })
}
