import { motion } from 'framer-motion'
import { match } from '../../data/match'
import { useTicketStore } from '../../store/useTicketStore'
import { Button } from '../ui/Button'
import { IconArrowRight, IconSparkles } from '../ui/Icons'
import { useT } from '../../utils/i18n'

export function HeroOverlay() {
  const goTo = useTicketStore((s) => s.goTo)
  const t = useT()

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-5 pb-16 sm:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="pointer-events-auto w-full max-w-3xl text-center"
      >
        <span className="mb-5 inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <IconSparkles className="h-3.5 w-3.5" />
          {t('heroKicker')}
        </span>

        <h1 className="font-display text-[clamp(2rem,6vw,3.6rem)] font-semibold uppercase leading-[1.05] tracking-tight text-cloud">
          {match.home}
          <span className="px-3 text-gradient-brand">vs</span>
          {match.away}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-mist">
          <span>{match.competition}</span>
          <span className="h-1 w-1 rounded-full bg-mist/60" />
          <span>{match.date} · {match.kickoff}</span>
          <span className="h-1 w-1 rounded-full bg-mist/60" />
          <span>{match.venue}, {match.city}</span>
        </div>

        <p className="mx-auto mt-5 max-w-lg text-sm text-mist/90">{t('heroSub')}</p>

        <div className="mt-8 flex justify-center">
          <Button variant="primary" className="px-7 py-3.5 text-base" onClick={() => goTo('stadium')} iconRight={<IconArrowRight className="h-4 w-4" />}>
            {t('heroCta')}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
