import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useTicketStore } from '../../store/useTicketStore'
import { getSector } from '../../data/stadiumLayout'
import { match } from '../../data/match'
import { generateQrDataUrl } from '../../utils/qrTicket'
import { formatPrice, cartTotal } from '../../utils/format'
import { Button } from '../ui/Button'
import { IconCheck, IconDownload } from '../ui/Icons'
import { Logo } from '../ui/Logo'
import { useT } from '../../utils/i18n'

export function ConfirmationPanel() {
  const t = useT()
  const orderId = useTicketStore((s) => s.orderId)
  const selectedSeats = useTicketStore((s) => s.selectedSeats)
  const customer = useTicketStore((s) => s.customer)
  const reset = useTicketStore((s) => s.reset)
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    generateQrDataUrl(`AASTICKET|${orderId}|${customer.email}|${selectedSeats.length}`).then(setQr)
  }, [orderId, customer.email, selectedSeats.length])

  if (!orderId) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-30 flex items-center justify-center overflow-auto p-4 sm:p-8"
    >
      <div className="w-full max-w-lg">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 14, stiffness: 200, delay: 0.1 }}
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_0_40px_-6px_rgba(16,185,129,0.8)]"
        >
          <IconCheck className="h-8 w-8 text-white" strokeWidth={3} />
        </motion.div>

        <h2 className="text-center font-display text-2xl font-semibold text-cloud">{t('confirmTitle')}</h2>
        <p className="mt-1 text-center text-sm text-mist">{t('confirmSentTo')} {customer.email || t('yourEmail')}.</p>

        <div className="ticket-print relative mt-6 overflow-hidden rounded-3xl glass-panel">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/20 blur-3xl" />
          <div className="flex items-center justify-between border-b border-dashed border-white/15 p-5">
            <div className="flex items-center gap-3">
              <Logo className="h-9 w-8" />
              <div>
                <div className="font-display text-sm font-semibold tracking-wide">{match.venue}</div>
                <div className="text-[11px] text-mist">{match.date} · {match.kickoff}</div>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">{t('confirmedBadge')}</span>
          </div>

          <div className="p-5">
            <div className="text-center font-display text-lg font-semibold text-cloud">
              {match.home} <span className="text-mist">vs</span> {match.away}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {selectedSeats.map((seat) => {
                const sector = getSector(seat.sectorId)
                return (
                  <div key={seat.key} className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-sm">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: sector?.color }} />
                      {t('sectorWord')} {seat.sectorId} · {t('rowWord')} {seat.row} · {t('seatWord')} {seat.seat}
                    </span>
                    <span className="text-mist">{formatPrice(seat.price)}</span>
                  </div>
                )
              })}
            </div>

            <div className="my-5 flex items-center gap-4 border-t border-dashed border-white/15 pt-5">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                {qr && <img src={qr} alt={t('qrAlt')} className="h-full w-full" />}
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-mist">{t('orderReference')}</div>
                <div className="font-display text-xl font-semibold tracking-wider text-gold">{orderId}</div>
                <div className="mt-1 text-sm text-mist">
                  {customer.firstName} {customer.lastName}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm">
              <span className="text-mist">{t('totalPaid')}</span>
              <span className="font-display text-xl font-semibold text-cloud">{formatPrice(cartTotal(selectedSeats))}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="subtle" className="flex-1" onClick={() => window.print()} icon={<IconDownload className="h-4 w-4" />}>
            {t('saveTicket')}
          </Button>
          <Button variant="primary" className="flex-1" onClick={reset}>
            {t('bookAnother')}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
