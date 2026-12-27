import React from 'react'

interface DataTableProps {
  caption?: string
  columns: { key: string; label: string; sticky?: boolean; align?: 'left' | 'right' }[]
  rows: Record<string, React.ReactNode>[]
}

export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div className="overflow-x-auto border border-[#E5E8ED] rounded-xl bg-[#FFFFFF]">
      <table className="w-full min-w-[560px] text-left text-xs border-collapse tabular-nums">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-[#101D35] text-[#FFFFFF]">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`p-3.5 font-heading font-bold border-r border-[#192B49] last:border-r-0 ${
                  col.sticky ? 'sticky left-0 z-10 bg-[#101D35]' : ''
                } ${col.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E8ED] bg-[#FFFFFF]">
          {rows.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => {
                const cellClass = `p-3.5 border-r border-[#E5E8ED] last:border-r-0 align-top ${
                  col.sticky ? 'sticky left-0 z-10 bg-[#F5F6F8] font-semibold text-[#101D35]' : 'text-[#172033]'
                } ${col.align === 'right' ? 'text-right' : 'text-left'}`
                return col.sticky ? (
                  <th key={col.key} scope="row" className={cellClass}>
                    {row[col.key]}
                  </th>
                ) : (
                  <td key={col.key} className={cellClass}>
                    {row[col.key]}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
