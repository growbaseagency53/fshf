import type { ButtonHTMLAttributes, ReactNode } from 'react'
import clsx from 'clsx'

type Variant = 'primary' | 'ghost' | 'subtle' | 'gold'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  icon?: ReactNode
  iconRight?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-[#ff3b52] to-[#c20e24] text-white shadow-[0_8px_30px_-8px_rgba(226,18,42,0.65)] hover:brightness-110 active:brightness-95',
  ghost: 'glass-panel text-cloud hover:bg-white/10',
  subtle: 'bg-white/5 text-cloud hover:bg-white/10 border border-white/10',
  gold: 'bg-gradient-to-b from-[#ffd166] to-[#dba520] text-[#2b1a00] shadow-[0_8px_30px_-8px_rgba(240,180,41,0.55)] hover:brightness-105',
}

export function Button({ variant = 'primary', icon, iconRight, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold tracking-wide transition-all duration-200',
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale',
        variants[variant],
        className,
      )}
      disabled={disabled}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  )
}
