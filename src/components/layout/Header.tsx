import clsx from 'clsx'
import { useTicketStore } from '../../store/useTicketStore'
import { Logo } from '../ui/Logo'
import { IconCart, IconGlobe } from '../ui/Icons'
import { cartTotal } from '../../utils/format'
import { useT } from '../../utils/i18n'

export function Header() {
  const language = useTicketStore((s) => s.language)
  const setLanguage = useTicketStore((s) => s.setLanguage)
  const selectedSeats = useTicketStore((s) => s.selectedSeats)
  const setCartOpen = useTicketStore((s) => s.setCartOpen)
  const step = useTicketStore((s) => s.step)
  const reset = useTicketStore((s) => s.reset)
  const t = useT()

  const count = selectedSeats.length
  const showCart = step === 'stadium' || step === 'seats'

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 p-4 sm:p-6">
      <button
        onClick={reset}
        className="pointer-events-auto flex items-center gap-3 rounded-2xl glass-panel px-3 py-2 text-left transition hover:bg-white/10"
      >
        <Logo className="h-9 w-8 shrink-0" />
        <span className="hidden sm:block leading-tight">
          <span className="block font-display text-sm font-semibold tracking-wide text-cloud">AIR ALBANIA STADIUM</span>
          <span className="block text-[11px] uppercase tracking-[0.2em] text-mist">{t('heroKicker')}</span>
        </span>
      </button>

      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-full glass-panel p-1 text-xs font-semibold">
          <IconGlobe className="ml-2 h-3.5 w-3.5 text-mist" />
          {(['en', 'al'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={clsx(
                'rounded-full px-2.5 py-1.5 uppercase tracking-wide transition',
                language === l ? 'bg-brand text-white' : 'text-mist hover:text-cloud',
              )}
            >
              {l}
            </button>
          ))}
        </div>

        {showCart && (
          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-full glass-panel p-3 transition hover:bg-white/10"
            aria-label={t('ariaOpenCart')}
          >
            <IconCart className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        )}

        {count > 0 && showCart && (
          <div className="hidden md:flex items-center rounded-full glass-panel px-4 py-2.5 text-sm font-semibold text-gold">
            {cartTotal(selectedSeats).toLocaleString('en-US')} Lekë
          </div>
        )}
      </div>
    </header>
  )
}
