import { motion } from 'framer-motion'
import { useTicketStore } from '../../store/useTicketStore'
import { Button } from '../ui/Button'
import { IconChevronLeft } from '../ui/Icons'
import { useT } from '../../utils/i18n'

export function StadiumHud() {
  const goTo = useTicketStore((s) => s.goTo)
  const t = useT()

  const LEGEND = [
    { label: t('standEastCurves'), price: '248 Lekë', color: '#60a5fa' },
    { label: t('standMain'), price: '4,121 – 12,359 Lekë', color: '#f97316' },
    { label: t('standVip'), price: `${t('from')} 1,048 Lekë`, color: '#22c55e' },
  ]

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        className="pointer-events-none absolute left-4 top-24 z-20 sm:left-6 sm:top-28"
      >
        <Button variant="ghost" className="pointer-events-auto px-4 py-2.5" onClick={() => goTo('home')} icon={<IconChevronLeft className="h-4 w-4" />}>
          {t('back')}
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="pointer-events-none absolute inset-x-0 top-40 z-20 flex justify-center px-4 sm:top-28"
      >
        <span className="max-w-full rounded-full glass-panel px-4 py-2 text-center text-[11px] font-medium tracking-wide text-mist sm:text-xs">{t('stadiumHint')}</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="pointer-events-none absolute bottom-6 left-4 z-20 hidden flex-col gap-2 sm:flex sm:left-6"
      >
        <div className="rounded-2xl glass-panel p-3">
          <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist">{t('priceGuide')}</div>
          {LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-2 px-1 py-1 text-xs">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
              <span className="w-28 text-cloud/90">{l.label}</span>
              <span className="text-mist">{l.price}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  )
}
