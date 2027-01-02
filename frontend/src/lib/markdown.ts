import type { GuideFaqItem, GuideFrontmatter, GuidePillarSlug, GuideSource, GuideTocItem } from '@/types'

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/**
 * Minimal, dependency-free YAML frontmatter parser tailored for guide files.
 * Supports scalar strings/booleans and simple arrays (strings or { label, url } objects).
 */
export function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized }
  }
  const endIdx = normalized.indexOf('\n---\n', 4)
  if (endIdx === -1) {
    return { data: {}, body: normalized }
  }

  const fmText = normalized.slice(4, endIdx)
  const body = normalized.slice(endIdx + 5).trim()
  const data: Record<string, unknown> = {}
  const lines = fmText.split('\n')

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1
      continue
    }
    const keyMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/)
    if (!keyMatch) {
      i += 1
      continue
    }
    const key = keyMatch[1]
    const rest = keyMatch[2].trim()

    if (rest === '') {
      // Collect indented list items
      const list: unknown[] = []
      i += 1
      while (i < lines.length && (/^\s+- /.test(lines[i]) || /^\s{4,}\S/.test(lines[i]))) {
        const itemLine = lines[i]
        const objStart = itemLine.match(/^\s+-\s+([a-zA-Z0-9_]+):\s*(.*)$/)
        if (objStart) {
          const obj: Record<string, string> = { [objStart[1]]: unquote(objStart[2]) }
          i += 1
          while (i < lines.length && /^\s{4,}([a-zA-Z0-9_]+):\s*(.*)$/.test(lines[i])) {
            const sub = lines[i].match(/^\s{4,}([a-zA-Z0-9_]+):\s*(.*)$/)
            if (sub) obj[sub[1]] = unquote(sub[2])
            i += 1
          }
          list.push(obj)
        } else {
          const strMatch = itemLine.match(/^\s+-\s+(.*)$/)
          if (strMatch) list.push(unquote(strMatch[1]))
          i += 1
        }
      }
      data[key] = list
      continue
    }

    if (rest === 'true') data[key] = true
    else if (rest === 'false') data[key] = false
    else data[key] = unquote(rest)
    i += 1
  }

  return { data, body }
}

export function normalizeGuideFrontmatter(data: Record<string, unknown>, fallbackSlug: string): GuideFrontmatter {
  const rawSources = Array.isArray(data.officialSources) ? data.officialSources : []
  const officialSources: GuideSource[] = rawSources
    .map((item) => {
      if (typeof item === 'string') return { label: item, url: item }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>
        const url = typeof obj.url === 'string' ? obj.url : ''
        const label = typeof obj.label === 'string' && obj.label.trim() ? obj.label : url
        return { label, url }
      }
      return null
    })
    .filter((s): s is GuideSource => Boolean(s && s.url))

  const rawFaqs = Array.isArray(data.faqs) ? data.faqs : []
  const faqs: GuideFaqItem[] = rawFaqs
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const obj = item as Record<string, unknown>
      const question = typeof obj.question === 'string' ? obj.question.trim() : ''
      const answer = typeof obj.answer === 'string' ? obj.answer.trim() : ''
      if (!question || !answer) return null
      return { question, answer }
    })
    .filter((f): f is GuideFaqItem => Boolean(f))

  const validPillars: readonly GuidePillarSlug[] = [
    'credit-card-reviews',
    'credit-card-comparisons',
    'credit-card-benefits',
    'credit-card-how-to',
    'financial-education',
  ]
  const rawPillar = typeof data.pillar === 'string' ? data.pillar.trim() : ''
  const pillar = validPillars.includes(rawPillar as GuidePillarSlug)
    ? (rawPillar as GuidePillarSlug)
    : undefined

  const validIntents = ['informational', 'commercial', 'navigational', 'transactional'] as const
  const rawIntent = typeof data.searchIntent === 'string' ? data.searchIntent.trim().toLowerCase() : ''
  const searchIntent = (validIntents as readonly string[]).includes(rawIntent)
    ? (rawIntent as GuideFrontmatter['searchIntent'])
    : undefined

  const statusRaw = String(data.status || (data.draft === true || data.published === false ? 'draft' : 'draft'))
  const status = statusRaw === 'published' ? 'published' : 'draft'
  const slug = String(data.slug || fallbackSlug).replace(/^\/+guides\/+|\/+$/g, '')

  return {
    title: String(data.title || 'Untitled Guide'),
    slug,
    description: String(data.description || ''),
    category: String(data.category || 'Credit Card Basics'),
    pillar,
    primaryKeyword: typeof data.primaryKeyword === 'string' ? data.primaryKeyword.trim() || undefined : undefined,
    secondaryKeywords: Array.isArray(data.secondaryKeywords) ? data.secondaryKeywords.map(String) : [],
    searchIntent,
    quickAnswer: typeof data.quickAnswer === 'string' ? data.quickAnswer.trim() || undefined : undefined,
    publishedAt: String(data.publishedAt || data.lastChecked || ''),
    updatedAt: String(data.updatedAt || data.lastChecked || ''),
    lastVerifiedAt: String(data.lastVerifiedAt || data.lastChecked || ''),
    author: String(data.author || 'Editorial Team'),
    coverImage: typeof data.coverImage === 'string' ? data.coverImage : undefined,
    coverImageAlt: typeof data.coverImageAlt === 'string' ? data.coverImageAlt : undefined,
    featured: data.featured === true,
    popular: data.popular === true,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    seoTitle: typeof data.seoTitle === 'string' ? data.seoTitle : undefined,
    seoDescription: typeof data.seoDescription === 'string' ? data.seoDescription : undefined,
    status,
    officialSources,
    faqs,
    relatedCardSlugs: Array.isArray(data.relatedCardSlugs) ? data.relatedCardSlugs.map(String) : [],
    relatedGuideSlugs: Array.isArray(data.relatedGuideSlugs) ? data.relatedGuideSlugs.map(String) : [],
  }
}

export function extractToc(markdown: string): GuideTocItem[] {
  const toc: GuideTocItem[] = []
  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    const m = line.match(/^(#{2,3})\s+(.+)$/)
    if (!m) continue
    const level = m[1].length as 2 | 3
    const text = m[2].replace(/[`*]/g, '').trim()
    toc.push({ id: slugifyHeading(text), text, level })
  }
  return toc
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown.replace(/[#*_`|>-]/g, ' ').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'blockquote'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'hr' }

/**
 * Parses a safe subset of Markdown into structured blocks so React can render
 * them directly without dangerouslySetInnerHTML.
 */
export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: MarkdownBlock[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i += 1
      continue
    }

    if (/^-{3,}$/.test(line)) {
      blocks.push({ type: 'hr' })
      i += 1
      continue
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3
      const text = headingMatch[2].trim()
      blocks.push({ type: 'heading', level, text, id: slugifyHeading(text) })
      i += 1
      continue
    }

    if (line.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') })
      continue
    }

    if (line.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const splitRow = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim())

      const headers = splitRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]))
        i += 1
      }
      blocks.push({ type: 'table', headers, rows })
      continue
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i += 1
      }
      blocks.push({ type: 'ul', items })
      continue
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      blocks.push({ type: 'ol', items })
      continue
    }

    const paraLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s|>|\||-{3,}$|[-*]\s|\d+\.\s)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') })
  }

  return blocks
}
