import type { RowDef, SectorDef, SectorPlacement, Stand } from '../types'
import { seededChance } from '../utils/prng'

/** Half-length of the straight sides (east/west stands), in world units. */
export const PITCH_HALF_LENGTH = 56
/** Half-width of the straights / radius of the north & south corner caps. */
export const STAND_RADIUS = 36

export const PITCH = {
  halfLength: 50,
  halfWidth: 32,
}

const PERIMETER = 4 * PITCH_HALF_LENGTH + 2 * Math.PI * STAND_RADIUS
const STRAIGHT_FRAC = (2 * PITCH_HALF_LENGTH) / PERIMETER
const CAP_FRAC = (Math.PI * STAND_RADIUS) / PERIMETER

export const T_EAST_END = STRAIGHT_FRAC
export const T_NORTH_END = T_EAST_END + CAP_FRAC
export const T_WEST_END = T_NORTH_END + STRAIGHT_FRAC
// south cap runs from T_WEST_END back to 1.0

export interface BoundaryPoint {
  x: number
  z: number
  nx: number
  nz: number
}

/** Maps t in [0,1) to a point on the stadium's rounded-rectangle perimeter. */
export function stadiumBoundary(tRaw: number): BoundaryPoint {
  const t = ((tRaw % 1) + 1) % 1
  const L = PITCH_HALF_LENGTH
  const R = STAND_RADIUS

  if (t < T_EAST_END) {
    const local = t / T_EAST_END
    return { x: R, z: -L + local * 2 * L, nx: 1, nz: 0 }
  }
  if (t < T_NORTH_END) {
    const local = (t - T_EAST_END) / (T_NORTH_END - T_EAST_END)
    const phi = local * Math.PI
    const nx = Math.cos(phi)
    const nz = Math.sin(phi)
    return { x: R * nx, z: L + R * nz, nx, nz }
  }
  if (t < T_WEST_END) {
    const local = (t - T_NORTH_END) / (T_WEST_END - T_NORTH_END)
    return { x: -R, z: L - local * 2 * L, nx: -1, nz: 0 }
  }
  const local = (t - T_WEST_END) / (1 - T_WEST_END)
  const phi = Math.PI + local * Math.PI
  const nx = Math.cos(phi)
  const nz = Math.sin(phi)
  return { x: R * nx, z: -L + R * nz, nx, nz }
}

// ---------------------------------------------------------------------------
// Sector definitions
// ---------------------------------------------------------------------------

const GENERAL_PRICE = 248
const VIP_PRICE = 1048

function rect(id: string, stand: Stand, tier: 0 | 1, price: number, color: string, rows: number, seats: number): SectorDef {
  return { id, stand, tier, price, color, rows, startSeats: seats, endSeats: seats, weight: rows * seats }
}

function wedge(id: string, stand: Stand, tier: 0 | 1, price: number, color: string, rows: number, start: number, end: number): SectorDef {
  return { id, stand, tier, price, color, rows, startSeats: start, endSeats: end, weight: (rows * (start + end)) / 2 }
}

// East stand — lower tier (wedge → rect → rect → rect → rect → rect → rect → rect → wedge)
const eastLower: SectorDef[] = [
  wedge('E101', 'east', 0, GENERAL_PRICE, '#22d3ee', 17, 17, 3),
  rect('E102', 'east', 0, GENERAL_PRICE, '#2563eb', 17, 30),
  rect('E103', 'east', 0, GENERAL_PRICE, '#d946ef', 17, 36),
  rect('E104', 'east', 0, GENERAL_PRICE, '#ef4444', 17, 36),
  rect('E105', 'east', 0, GENERAL_PRICE, '#4ade80', 17, 36),
  rect('E106', 'east', 0, GENERAL_PRICE, '#2dd4bf', 17, 36),
  rect('E107', 'east', 0, GENERAL_PRICE, '#60a5fa', 17, 36),
  rect('E108', 'east', 0, GENERAL_PRICE, '#8b5cf6', 17, 30),
  wedge('E109', 'east', 0, GENERAL_PRICE, '#ec4899', 17, 17, 3),
]

// East stand — upper tier, more (narrower) sectors riding above the lower bowl
const eastUpper: SectorDef[] = [
  'E201', 'E202', 'E203', 'E204', 'E205', 'E206', 'E207', 'E208', 'E209', 'E210', 'E211',
].map((id, i, arr) => {
  const hues = ['#38bdf8', '#818cf8', '#f472b6', '#fb923c', '#a3e635', '#2dd4bf', '#f59e0b', '#c084fc', '#34d399', '#fb7185', '#60a5fa']
  const edge = i === 0 || i === arr.length - 1
  return wedge(id, 'east', 1, GENERAL_PRICE, hues[i % hues.length], 14, edge ? 14 : 22, edge ? 5 : 16)
})

// West stand (main stand) — premium single tier, center sector priciest
const west: SectorDef[] = [
  rect('W101', 'west', 0, 4121, '#f97316', 8, 10),
  rect('W102', 'west', 0, 6182, '#facc15', 8, 30),
  rect('W103', 'west', 0, 6182, '#86efac', 8, 34),
  rect('W104', 'west', 0, 12359, '#67e8f9', 7, 28),
  rect('W105', 'west', 0, 6182, '#a5b4fc', 8, 34),
  rect('W106', 'west', 0, 6182, '#f0abfc', 8, 32),
  rect('W107', 'west', 0, 4121, '#fca5a5', 8, 10),
]

// North end — lower & upper
const northLower: SectorDef[] = ['N101', 'N102', 'N103', 'N104', 'N105', 'N106', 'N107'].map((id, i, arr) => {
  const hues = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#f472b6', '#4ade80']
  const edge = i === 0 || i === arr.length - 1
  return wedge(id, 'north', 0, GENERAL_PRICE, hues[i % hues.length], 15, edge ? 10 : 24, edge ? 4 : 10)
})
const northUpper: SectorDef[] = ['N201', 'N202', 'N203', 'N204', 'N205', 'N206', 'N207'].map((id, i, arr) => {
  const hues = ['#f87171', '#facc15', '#2dd4bf', '#60a5fa', '#c084fc', '#f9a8d4', '#86efac']
  const edge = i === 0 || i === arr.length - 1
  return wedge(id, 'north', 1, GENERAL_PRICE, hues[i % hues.length], 12, edge ? 8 : 20, edge ? 3 : 8)
})

// South end — smaller, shares its western corner with the VIP suites
const southLower: SectorDef[] = ['S101', 'S102', 'S103', 'S104'].map((id, i, arr) => {
  const hues = ['#38bdf8', '#fb923c', '#a3e635', '#f472b6']
  const edge = i === 0 || i === arr.length - 1
  return wedge(id, 'south', 0, GENERAL_PRICE, hues[i % hues.length], 15, edge ? 9 : 22, edge ? 4 : 9)
})
const southUpper: SectorDef[] = ['S201', 'S202', 'S203', 'S204', 'S205'].map((id, i, arr) => {
  const hues = ['#f59e0b', '#2dd4bf', '#818cf8', '#fb7185', '#4ade80']
  const edge = i === 0 || i === arr.length - 1
  return wedge(id, 'south', 1, GENERAL_PRICE, hues[i % hues.length], 12, edge ? 7 : 18, edge ? 3 : 7)
})

// VIP suites — bespoke boxes tucked at the south-west corner
const vip: SectorDef[] = [
  rect('V101', 'west', 0, VIP_PRICE, '#facc15', 10, 32),
  rect('V102', 'west', 0, VIP_PRICE, '#22c55e', 10, 32),
  rect('V103', 'west', 0, VIP_PRICE, '#38bdf8', 10, 32),
  rect('V201', 'west', 0, VIP_PRICE + 260, '#f472b6', 8, 24),
  rect('V202', 'west', 0, VIP_PRICE + 260, '#a78bfa', 8, 24),
].map((s) => ({ ...s, vip: true }))

export const SECTORS: SectorDef[] = [
  ...eastLower, ...eastUpper,
  ...west,
  ...northLower, ...northUpper,
  ...southLower, ...southUpper,
  ...vip,
]

export const SECTOR_MAP: Record<string, SectorDef> = Object.fromEntries(SECTORS.map((s) => [s.id, s]))

export function getSector(id: string | null | undefined): SectorDef | undefined {
  if (!id) return undefined
  return SECTOR_MAP[id]
}

// ---------------------------------------------------------------------------
// Placement — distributes each stand's sectors along the boundary curve
// ---------------------------------------------------------------------------

function distribute(t0: number, t1: number, sectors: SectorDef[]): SectorPlacement[] {
  const totalWeight = sectors.reduce((sum, s) => sum + s.weight, 0)
  const span = t1 - t0
  let cursor = t0
  return sectors.map((s) => {
    const frac = s.weight / totalWeight
    const start = cursor
    const end = cursor + frac * span
    cursor = end
    return { ...s, t0: start, t1: end }
  })
}

const WEST_VIP_RESERVE = 0.24 // fraction of the west straight reserved for VIP suites, nearest the SW corner

let cachedPlacements: SectorPlacement[] | null = null

export function computeSectorPlacements(): SectorPlacement[] {
  if (cachedPlacements) return cachedPlacements

  const westSpan = T_WEST_END - T_NORTH_END
  const westSectorsEnd = T_NORTH_END + westSpan * (1 - WEST_VIP_RESERVE)

  const placements: SectorPlacement[] = [
    ...distribute(0, T_EAST_END, eastLower),
    ...distribute(0, T_EAST_END, eastUpper),
    ...distribute(T_NORTH_END, westSectorsEnd, west),
    ...distribute(T_EAST_END, T_NORTH_END, northLower),
    ...distribute(T_EAST_END, T_NORTH_END, northUpper),
    ...distribute(T_WEST_END, 1, southLower),
    ...distribute(T_WEST_END, 1, southUpper),
    // VIP boxes occupy the reserved sliver, each as an equal share
    ...distribute(westSectorsEnd, T_WEST_END, vip),
  ]

  cachedPlacements = placements
  return placements
}

// ---------------------------------------------------------------------------
// Seat-map row generation (2D), plus deterministic mock availability
// ---------------------------------------------------------------------------

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function generateRows(sector: SectorDef): RowDef[] {
  const rows: RowDef[] = []
  for (let i = 0; i < sector.rows; i++) {
    const frac = sector.rows === 1 ? 0 : i / (sector.rows - 1)
    const count = Math.round(sector.startSeats + (sector.endSeats - sector.startSeats) * frac)
    rows.push({ label: ROW_LABELS[i] ?? `R${i + 1}`, seatCount: Math.max(1, count) })
  }
  return rows
}

/** Stable mock "sold" state so the chart doesn't reshuffle on every render. */
export function isSeatSold(sectorId: string, row: string, seat: number): boolean {
  const base = sectorId === 'E104' ? 0.62 : sectorId.startsWith('V') || sectorId.startsWith('W') ? 0.22 : 0.3
  return seededChance(`${sectorId}:${row}:${seat}`, base)
}

export function sectorAvailableCount(sector: SectorDef): number {
  const rows = generateRows(sector)
  let total = 0
  let sold = 0
  for (const r of rows) {
    for (let s = 1; s <= r.seatCount; s++) {
      total++
      if (isSeatSold(sector.id, r.label, s)) sold++
    }
  }
  return total - sold
}

export function sectorCapacity(sector: SectorDef): number {
  return generateRows(sector).reduce((sum, r) => sum + r.seatCount, 0)
}

export const STAND_LABELS: Record<Stand, string> = {
  east: 'East Stand',
  west: 'West Stand (Main)',
  north: 'North Curve',
  south: 'South Curve',
}
