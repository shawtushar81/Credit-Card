import React from 'react'

interface FieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}

export function FormField({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5 min-w-0">
      <label htmlFor={id} className="block text-xs font-semibold text-[#172033]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-[#687386] bg-[#FFFFFF]">{hint}</p>}
      {error && (
        <p role="alert" className="text-[11px] font-medium text-[#C94343] bg-[#FFFFFF]">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = '', ...rest } = props
  return (
    <input
      className={`w-full px-3 py-2.5 text-sm rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#172033] placeholder:text-[#687386] ${className}`}
      {...rest}
    />
  )
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = '', children, ...rest } = props
  return (
    <select
      className={`w-full px-3 py-2.5 text-sm rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#172033] ${className}`}
      {...rest}
    >
      {children}
    </select>
  )
}
