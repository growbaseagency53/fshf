import { create } from 'zustand'
import type { AppStep, Customer, Lang, SelectedSeat } from '../types'

const MAX_SEATS = 8

interface TicketState {
  step: AppStep
  selectedSectorId: string | null
  selectedSeats: SelectedSeat[]
  customer: Customer
  orderId: string | null
  language: Lang
  cartOpen: boolean

  goTo: (step: AppStep) => void
  selectSector: (sectorId: string) => void
  closeSeatMap: () => void
  toggleSeat: (seat: SelectedSeat) => void
  removeSeat: (key: string) => void
  clearCart: () => void
  setCustomer: (patch: Partial<Customer>) => void
  placeOrder: () => void
  reset: () => void
  setLanguage: (lang: Lang) => void
  setCartOpen: (open: boolean) => void
}

const emptyCustomer: Customer = { firstName: '', lastName: '', email: '', phone: '' }

export const useTicketStore = create<TicketState>((set, get) => ({
  step: 'home',
  selectedSectorId: null,
  selectedSeats: [],
  customer: emptyCustomer,
  orderId: null,
  language: 'en',
  cartOpen: false,

  goTo: (step) => set({ step }),

  selectSector: (sectorId) => set({ selectedSectorId: sectorId, step: 'seats' }),

  closeSeatMap: () => set({ step: 'stadium' }),

  toggleSeat: (seat) => {
    const { selectedSeats } = get()
    const exists = selectedSeats.some((s) => s.key === seat.key)
    if (exists) {
      set({ selectedSeats: selectedSeats.filter((s) => s.key !== seat.key) })
      return
    }
    if (selectedSeats.length >= MAX_SEATS) return
    set({ selectedSeats: [...selectedSeats, seat] })
  },

  removeSeat: (key) => set((s) => ({ selectedSeats: s.selectedSeats.filter((seat) => seat.key !== key) })),

  clearCart: () => set({ selectedSeats: [] }),

  setCustomer: (patch) => set((s) => ({ customer: { ...s.customer, ...patch } })),

  placeOrder: () => {
    const id = `AAS-${Math.floor(100000 + Math.random() * 900000)}`
    set({ orderId: id, step: 'confirmation' })
  },

  reset: () =>
    set({
      step: 'home',
      selectedSectorId: null,
      selectedSeats: [],
      customer: emptyCustomer,
      orderId: null,
      cartOpen: false,
    }),

  setLanguage: (language) => set({ language }),
  setCartOpen: (cartOpen) => set({ cartOpen }),
}))

export const MAX_SEATS_PER_ORDER = MAX_SEATS
