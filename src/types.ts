export type Stand = 'east' | 'west' | 'north' | 'south'
export type Tier = 0 | 1

export interface SectorDef {
  id: string
  stand: Stand
  tier: Tier
  /** VIP/suite sectors get a bespoke 3D box instead of a tiered curve segment. */
  vip?: boolean
  price: number
  color: string
  rows: number
  startSeats: number
  endSeats: number
  /** Relative seating "weight" used to size this sector's arc along its stand. */
  weight: number
}

export interface SectorPlacement extends SectorDef {
  t0: number
  t1: number
}

export interface RowDef {
  label: string
  seatCount: number
}

export type SeatStatus = 'available' | 'sold' | 'selected'

export interface SelectedSeat {
  key: string
  sectorId: string
  row: string
  seat: number
  price: number
}

export interface Customer {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export type AppStep = 'home' | 'stadium' | 'seats' | 'checkout' | 'confirmation'

export type Lang = 'en' | 'al'
