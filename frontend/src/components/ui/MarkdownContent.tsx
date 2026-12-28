import Link from 'next/link'
import React from 'react'
import { parseMarkdownBlocks } from '@/lib/markdown'

/**
 * Renders inline **bold**, `code`, and [label](url) safely as React nodes (no dangerouslySetInnerHTML).
 */
function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-semibold text-[#101D35]">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1 py-0.5 rounded bg-[#F5F6F8] border border-[#E5E8ED] text-[0.9em] text-[#101D35]">
          {part.slice(1, -1)}
        </code>
      )
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      const [, label, href] = linkMatch
      if (href.startsWith('/')) {
        return (
          <Link key={idx} href={href} className="underline text-[#101D35] font-medium">
            {label}
          </Link>
        )
      }
      if (/^https:\/\//.test(href)) {
        return (
          <a key={idx} href={href} target="_blank" rel="noopener noreferrer" className="underline text-[#101D35] font-medium">
            {label}
          </a>
        )
      }
      return label
    }
    return part
  })
}

export function MarkdownContent({ markdown }: { markdown: string }) {
  const blocks = parseMarkdownBlocks(markdown)

  return (
    <div className="space-y-5 text-sm sm:text-base text-[#172033] leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.type === 'hr') {
          return <hr key={idx} className="border-[#E5E8ED]" />
        }
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h2 key={idx} id={block.id} className="font-heading font-extrabold text-2xl text-[#101D35] pt-2 scroll-mt-24">
                {block.text}
              </h2>
            )
          }
          if (block.level === 2) {
            return (
              <h2 key={idx} id={block.id} className="font-heading font-bold text-xl sm:text-2xl text-[#101D35] pt-3 scroll-mt-24">
                {block.text}
              </h2>
            )
          }
          return (
            <h3 key={idx} id={block.id} className="font-heading font-bold text-lg text-[#101D35] pt-2 scroll-mt-24">
              {block.text}
            </h3>
          )
        }
        if (block.type === 'blockquote') {
          return (
            <blockquote key={idx} className="border-l-4 border-[#101D35] bg-[#F5F6F8] px-4 py-3 text-sm text-[#172033] rounded-r-md">
              {renderInline(block.text)}
            </blockquote>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ul>
          )
        }
        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1.5">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ol>
          )
        }
        if (block.type === 'table') {
          return (
            <div key={idx} className="overflow-x-auto border border-[#E5E8ED] rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#F5F6F8] border-b border-[#E5E8ED]">
                  <tr>
                    {block.headers.map((h, i) => (
                      <th key={i} className="px-3 py-2.5 font-semibold text-[#101D35] whitespace-nowrap">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8ED] bg-[#FFFFFF]">
                  {block.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2.5 align-top text-[#172033]">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return <p key={idx}>{renderInline(block.text)}</p>
      })}
    </div>
  )
}
