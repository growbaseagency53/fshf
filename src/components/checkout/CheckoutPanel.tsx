import { useState } from 'react'
import type { FormEvent, InputHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useTicketStore } from '../../store/useTicketStore'
import { getSector } from '../../data/stadiumLayout'
import { Button } from '../ui/Button'
import { IconChevronLeft, IconMail, IconPhone, IconUser } from '../ui/Icons'
import { formatPrice, cartTotal } from '../../utils/format'
import { useT } from '../../utils/i18n'

function Field({
  label,
  icon,
  ...props
}: { label: string; icon: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-mist">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 transition focus-within:border-brand/60 focus-within:bg-white/[0.08]">
        <span className="text-mist">{icon}</span>
        <input
          {...props}
          required
          className="w-full bg-transparent text-sm text-cloud placeholder:text-mist/50 focus:outline-none"
        />
      </div>
    </label>
  )
}

export function CheckoutPanel() {
  const selectedSeats = useTicketStore((s) => s.selectedSeats)
  const customer = useTicketStore((s) => s.customer)
  const setCustomer = useTicketStore((s) => s.setCustomer)
  const placeOrder = useTicketStore((s) => s.placeOrder)
  const goTo = useTicketStore((s) => s.goTo)
  const [submitting, setSubmitting] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const t = useT()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!agreed || submitting) return
    setSubmitting(true)
    window.setTimeout(() => placeOrder(), 1100)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      className="absolute inset-0 z-30 flex items-center justify-center overflow-auto p-4 sm:p-8"
    >
      <div className="w-full max-w-4xl">
        <button onClick={() => goTo('seats')} className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-mist hover:text-cloud">
          <IconChevronLeft className="h-3.5 w-3.5" /> {t('backToSeats')}
        </button>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <form onSubmit={handleSubmit} className="scroll-thin max-h-[82vh] overflow-auto rounded-3xl glass-panel p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-cloud">{t('checkoutTitle')}</h2>
            <p className="mt-1 text-sm text-mist">{t('checkoutSub')}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                label={t('fieldFirstName')}
                icon={<IconUser className="h-4 w-4" />}
                placeholder="Arben"
                value={customer.firstName}
                onChange={(e) => setCustomer({ firstName: e.target.value })}
              />
              <Field
                label={t('fieldLastName')}
                icon={<IconUser className="h-4 w-4" />}
                placeholder="Krasniqi"
                value={customer.lastName}
                onChange={(e) => setCustomer({ lastName: e.target.value })}
              />
              <Field
                label={t('fieldEmail')}
                icon={<IconMail className="h-4 w-4" />}
                type="email"
                placeholder="you@example.com"
                value={customer.email}
                onChange={(e) => setCustomer({ email: e.target.value })}
              />
              <Field
                label={t('fieldPhone')}
                icon={<IconPhone className="h-4 w-4" />}
                type="tel"
                placeholder="+355 69 000 0000"
                value={customer.phone}
                onChange={(e) => setCustomer({ phone: e.target.value })}
              />
            </div>

            <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-mist">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
              />
              {t('agreeText')}
            </label>

            <Button type="submit" className="mt-6 w-full" disabled={!agreed || selectedSeats.length === 0} variant="primary">
              {submitting ? t('processingPayment') : `${t('payNow')} · ${formatPrice(cartTotal(selectedSeats))}`}
            </Button>
            <p className="mt-3 text-center text-[11px] text-mist/70">{t('demoNotice')}</p>
          </form>

          <aside className="scroll-thin max-h-[82vh] overflow-auto rounded-3xl glass-panel p-6">
            <h3 className="font-display text-lg font-semibold text-cloud">{t('orderSummary')}</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {selectedSeats.map((seat) => {
                const sector = getSector(seat.sectorId)
                return (
                  <li key={seat.key} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-cloud/90">
                      <span className="h-2 w-2 rounded-full" style={{ background: sector?.color }} />
                      {seat.sectorId} · {seat.row}{seat.seat}
                    </span>
                    <span className="text-mist">{formatPrice(seat.price)}</span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-mist">{t('total')}</span>
              <span className="font-display text-2xl font-semibold text-gold">{formatPrice(cartTotal(selectedSeats))}</span>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  )
}
