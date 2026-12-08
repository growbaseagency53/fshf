import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import { StadiumScene, type HoverInfo } from './three/StadiumScene'
import { Header } from './components/layout/Header'
import { HeroOverlay } from './components/hero/HeroOverlay'
import { StadiumHud } from './components/stadium/StadiumHud'
import { SectorTooltip } from './components/stadium/SectorTooltip'
import { SeatMapPanel } from './components/seatmap/SeatMapPanel'
import { CartDrawer } from './components/cart/CartDrawer'
import { CheckoutPanel } from './components/checkout/CheckoutPanel'
import { ConfirmationPanel } from './components/confirmation/ConfirmationPanel'
import { useTicketStore } from './store/useTicketStore'

export default function App() {
  const step = useTicketStore((s) => s.step)
  const selectedSectorId = useTicketStore((s) => s.selectedSectorId)
  const selectSector = useTicketStore((s) => s.selectSector)
  const [hover, setHover] = useState<HoverInfo | null>(null)

  const interactive = step === 'stadium' || step === 'seats'
  const dimmed = step === 'checkout' || step === 'confirmation'

  function handleSelectSector(id: string) {
    setHover(null)
    selectSector(id)
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-ink select-none">
      <StadiumScene
        step={step}
        focusedSectorId={step === 'seats' ? selectedSectorId : null}
        interactive={interactive}
        onHoverSector={setHover}
        onSelectSector={handleSelectSector}
      />

      <div
        className={clsx(
          'pointer-events-none absolute inset-0 z-10 bg-black/70 transition-opacity duration-700',
          dimmed ? 'opacity-100' : 'opacity-0',
        )}
      />

      <Header />

      {step === 'home' && <HeroOverlay />}

      {step === 'stadium' && (
        <>
          <StadiumHud />
          <SectorTooltip hover={hover} />
        </>
      )}

      {step === 'seats' && (
        <>
          <SectorTooltip hover={hover} />
          <SeatMapPanel />
        </>
      )}

      <AnimatePresence>
        {step === 'checkout' && <CheckoutPanel key="checkout" />}
        {step === 'confirmation' && <ConfirmationPanel key="confirmation" />}
      </AnimatePresence>

      <CartDrawer />
    </div>
  )
}
