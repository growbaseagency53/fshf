import { useMemo } from 'react'
import { getSector, sectorAvailableCount, sectorCapacity, STAND_LABELS } from '../../data/stadiumLayout'
import { formatPrice } from '../../utils/format'
import { useT } from '../../utils/i18n'
import type { HoverInfo } from '../../three/StadiumScene'

export function SectorTooltip({ hover }: { hover: HoverInfo | null }) {
  const t = useT()
  const info = useMemo(() => {
    if (!hover) return null
    const sector = getSector(hover.id)
    if (!sector) return null
    return {
      sector,
      available: sectorAvailableCount(sector),
      capacity: sectorCapacity(sector),
    }
  }, [hover?.id])

  if (!hover || !info) return null

  const nearRight = hover.x > window.innerWidth - 220
  const nearBottom = hover.y > window.innerHeight - 140

  return (
    <div
      className="pointer-events-none fixed z-40 w-56 rounded-xl glass-panel p-3 shadow-2xl transition-opacity"
      style={{
        left: hover.x + (nearRight ? -232 : 18),
        top: hover.y + (nearBottom ? -150 : 18),
      }}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-semibold tracking-wide text-cloud">{info.sector.id}</span>
        <span className="h-3 w-3 rounded-full" style={{ background: info.sector.color }} />
      </div>
      <div className="text-xs uppercase tracking-wide text-mist">{STAND_LABELS[info.sector.stand]}</div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-gold">{formatPrice(info.sector.price)}</span>
        <span className="text-xs text-mist">
          {info.available}/{info.capacity} {t('freeSuffix')}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(4, (info.available / info.capacity) * 100)}%`, background: info.sector.color }}
        />
      </div>
    </div>
  )
}
