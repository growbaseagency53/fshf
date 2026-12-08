import { useMemo, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTicketStore, MAX_SEATS_PER_ORDER } from '../../store/useTicketStore'
import { getSector, generateRows, isSeatSold, STAND_LABELS } from '../../data/stadiumLayout'
import { SeatButton } from './SeatButton'
import { Button } from '../ui/Button'
import { IconChevronLeft, IconZoomIn, IconZoomOut } from '../ui/Icons'
import { formatPrice, cartTotal } from '../../utils/format'
import { useT } from '../../utils/i18n'

export function SeatMapPanel() {
  const selectedSectorId = useTicketStore((s) => s.selectedSectorId)
  const selectedSeats = useTicketStore((s) => s.selectedSeats)
  const toggleSeat = useTicketStore((s) => s.toggleSeat)
  const closeSeatMap = useTicketStore((s) => s.closeSeatMap)
  const goTo = useTicketStore((s) => s.goTo)
  const t = useT()
  const [zoom, setZoom] = useState(1)

  const sector = getSector(selectedSectorId)
  const rows = useMemo(() => (sector ? generateRows(sector) : []), [sector])
  const maxSeats = useMemo(() => rows.reduce((m, r) => Math.max(m, r.seatCount), 1), [rows])

  const selectedKeysInSector = useMemo(() => {
    if (!sector) return new Set<string>()
    return new Set(selectedSeats.filter((s) => s.sectorId === sector.id).map((s) => s.key))
  }, [selectedSeats, sector])

  if (!sector) return null

  const seatBase = window.innerWidth < 480 ? 19 : 24
  const seatSize = Math.round(seatBase * zoom)
  const rowColWidth = Math.round(22 * Math.max(0.85, zoom * 0.85))
  const atMax = selectedSeats.length >= MAX_SEATS_PER_ORDER

  return (
    <AnimatePresence>
      <motion.div
        key="seatmap"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="fixed inset-x-0 bottom-0 z-30 flex max-h-[78vh] flex-col overflow-hidden rounded-t-3xl glass-panel shadow-2xl lg:inset-x-auto lg:top-24 lg:bottom-4 lg:right-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
          <div>
            <button onClick={closeSeatMap} className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-mist hover:text-cloud">
              <IconChevronLeft className="h-3.5 w-3.5" /> {t('back')}
            </button>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: sector.color }} />
              <h2 className="font-display text-2xl font-semibold tracking-wide text-cloud">{sector.id}</h2>
            </div>
            <p className="text-xs text-mist">{STAND_LABELS[sector.stand]} · {formatPrice(sector.price)} {t('perSeat')}</p>
          </div>

          <div className="flex shrink-0 gap-1.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
              className="rounded-lg bg-white/5 p-2 text-mist transition hover:bg-white/10 hover:text-cloud"
              aria-label={t('ariaZoomOut')}
            >
              <IconZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              className="rounded-lg bg-white/5 p-2 text-mist transition hover:bg-white/10 hover:text-cloud"
              aria-label={t('ariaZoomIn')}
            >
              <IconZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 border-b border-white/10 px-4 py-2.5 text-[11px] text-mist sm:px-5">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[4px] border" style={{ borderColor: `${sector.color}80` }} /> {t('legendAvailable')}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[4px]" style={{ background: sector.color }} /> {t('legendSelected')}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[4px] bg-white/10" /> {t('legendSold')}</span>
        </div>

        {/* Pitch indicator */}
        <div className="mx-4 mt-3 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-pitch/0 via-pitch/25 to-pitch/0 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-emerald-300/80 sm:mx-5">
          ▾ {t('pitchSide')} ▾
        </div>

        {/* Seat grid */}
        <div className="scroll-thin flex flex-1 flex-col overflow-auto px-4 py-4 sm:px-5">
          <div
            className="mx-auto my-auto flex w-fit flex-col gap-[3px]"
            style={{ '--seat-size': `${seatSize}px` } as CSSProperties}
          >
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-1.5" style={{ width: rowColWidth + maxSeats * (seatSize + 3) }}>
                <span
                  className="shrink-0 text-right text-[10px] font-semibold text-mist/70"
                  style={{ width: rowColWidth, fontSize: Math.max(9, 10 * zoom) }}
                >
                  {row.label}
                </span>
                <div className="flex flex-1 justify-center gap-[3px]">
                  {Array.from({ length: row.seatCount }, (_, i) => i + 1).map((seatNum) => {
                    const key = `${sector.id}-${row.label}-${seatNum}`
                    const sold = isSeatSold(sector.id, row.label, seatNum)
                    const selected = selectedKeysInSector.has(key)
                    const status = sold ? 'sold' : selected ? 'selected' : 'available'
                    return (
                      <SeatButton
                        key={key}
                        seat={seatNum}
                        status={status}
                        color={sector.color}
                        disabled={!selected && atMax}
                        onToggle={() => toggleSeat({ key, sectorId: sector.id, row: row.label, seat: seatNum, price: sector.price })}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 p-4 sm:p-5">
          {atMax && (
            <p className="mb-2 text-center text-[11px] text-gold">
              {t('maxSeatsLabel')} {MAX_SEATS_PER_ORDER} {t('seatsPerOrder')}
            </p>
          )}
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-mist">
              {selectedSeats.length} {t('seatsSelected')}
            </span>
            <span className="font-display text-lg font-semibold text-gold">{formatPrice(cartTotal(selectedSeats))}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="subtle" className="flex-1" onClick={closeSeatMap}>
              {t('back')}
            </Button>
            <Button variant="primary" className="flex-1" disabled={selectedSeats.length === 0} onClick={() => goTo('checkout')}>
              {t('continue')}
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
