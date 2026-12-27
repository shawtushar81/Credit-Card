import Link from 'next/link'
import React from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'subtle'
type ButtonSize = 'sm' | 'md' | 'lg'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] border border-[#101D35]',
  secondary: 'bg-[#192B49] hover:bg-[#101D35] text-[#FFFFFF] border border-[#192B49]',
  outline: 'bg-[#FFFFFF] hover:bg-[#F5F6F8] text-[#101D35] border border-[#101D35]',
  subtle: 'bg-[#FFFFFF] hover:bg-[#F5F6F8] text-[#172033] border border-[#E5E8ED]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-md font-semibold transition cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  )
}

interface ButtonLinkProps {
  href: string
  children: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  rel?: string
  target?: string
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  rel,
  target,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      rel={rel}
      target={target}
      className={`inline-flex items-center justify-center rounded-md font-semibold transition ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </Link>
  )
}
