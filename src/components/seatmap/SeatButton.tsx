import { memo } from 'react'
import clsx from 'clsx'
import { IconCheck } from '../ui/Icons'
import { useT } from '../../utils/i18n'

interface SeatButtonProps {
  seat: number
  status: 'available' | 'sold' | 'selected'
  color: string
  disabled: boolean
  onToggle: () => void
}

function SeatButtonImpl({ seat, status, color, disabled, onToggle }: SeatButtonProps) {
  const t = useT()
  return (
    <button
      type="button"
      disabled={status === 'sold' || disabled}
      onClick={onToggle}
      title={`${t('seatWord')} ${seat}`}
      style={
        status === 'selected'
          ? { background: color, borderColor: color }
          : status === 'available'
            ? { borderColor: `${color}80`, color }
            : undefined
      }
      className={clsx(
        'seat-btn flex shrink-0 items-center justify-center rounded-[6px] border text-[10px] font-semibold transition-all duration-150',
        status === 'sold' && 'cursor-not-allowed border-white/5 bg-white/5 text-white/20',
        status === 'available' && 'bg-white/[0.04] hover:scale-110 hover:bg-white/10 cursor-pointer',
        status === 'selected' && 'scale-105 text-ink shadow-[0_0_0_2px_rgba(255,255,255,0.25)]',
        disabled && status === 'available' && 'cursor-not-allowed opacity-30 hover:scale-100',
      )}
    >
      {status === 'selected' ? <IconCheck className="h-[55%] w-[55%]" strokeWidth={3} /> : seat}
    </button>
  )
}

export const SeatButton = memo(SeatButtonImpl)
