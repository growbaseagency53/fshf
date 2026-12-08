import { AnimatePresence, motion } from 'framer-motion'
import { useTicketStore } from '../../store/useTicketStore'
import { getSector } from '../../data/stadiumLayout'
import { Button } from '../ui/Button'
import { IconClose, IconTrash } from '../ui/Icons'
import { formatPrice, cartTotal } from '../../utils/format'
import { useT } from '../../utils/i18n'

export function CartDrawer() {
  const t = useT()
  const cartOpen = useTicketStore((s) => s.cartOpen)
  const setCartOpen = useTicketStore((s) => s.setCartOpen)
  const selectedSeats = useTicketStore((s) => s.selectedSeats)
  const removeSeat = useTicketStore((s) => s.removeSeat)
  const goTo = useTicketStore((s) => s.goTo)

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col glass-panel shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <h3 className="font-display text-lg font-semibold">{t('cartTitle')}</h3>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-1.5 hover:bg-white/10">
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="scroll-thin flex-1 overflow-auto p-5">
              {selectedSeats.length === 0 ? (
                <p className="mt-10 text-center text-sm text-mist">{t('emptyCart')}</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {selectedSeats.map((seat) => {
                    const sector = getSector(seat.sectorId)
                    return (
                      <li key={seat.key} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                        <div className="flex items-center gap-3">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: sector?.color }} />
                          <div>
                            <div className="text-sm font-semibold text-cloud">{seat.sectorId} · {t('rowWord')} {seat.row} · {t('seatWord')} {seat.seat}</div>
                            <div className="text-xs text-mist">{formatPrice(seat.price)}</div>
                          </div>
                        </div>
                        <button onClick={() => removeSeat(seat.key)} className="rounded-lg p-2 text-mist hover:bg-white/10 hover:text-brand-light">
                          <IconTrash className="h-4 w-4" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-white/10 p-5">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-mist">{t('total')} ({selectedSeats.length})</span>
                <span className="font-display text-xl font-semibold text-gold">{formatPrice(cartTotal(selectedSeats))}</span>
              </div>
              <Button
                className="w-full"
                disabled={selectedSeats.length === 0}
                onClick={() => {
                  setCartOpen(false)
                  goTo('checkout')
                }}
              >
                {t('proceedCheckout')}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
