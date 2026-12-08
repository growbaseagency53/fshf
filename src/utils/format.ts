import { match } from '../data/match'

export function formatPrice(value: number): string {
  return `${value.toLocaleString('en-US')} ${match.currency}`
}

export function cartTotal(seats: { price: number }[]): number {
  return seats.reduce((sum, s) => sum + s.price, 0)
}
