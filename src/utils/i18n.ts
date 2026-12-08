import { useTicketStore } from '../store/useTicketStore'

const dict = {
  navTickets: { en: 'Tickets', al: 'Biletat' },
  navGuide: { en: 'Purchase Guide', al: 'Udhëzues' },
  navLogin: { en: 'Login', al: 'Hyr' },
  heroKicker: { en: 'Official Ticketing', al: 'Biletat Zyrtare' },
  heroCta: { en: 'Explore the Stadium', al: 'Eksploro Stadiumin' },
  heroSub: {
    en: 'Step inside a full 3D model of Air Albania Stadium, pick your stand and choose your exact seat.',
    al: 'Hyr brenda një modeli 3D të Air Albania Stadium, zgjidh tribunën dhe vendin tënd saktësisht.',
  },
  stadiumHint: { en: 'Drag to orbit • Scroll to zoom • Tap a stand to select', al: 'Zvarrit për të rrotulluar • Zoom me scroll • Prek një tribunë për ta zgjedhur' },
  pickSector: { en: 'Select a stand to view seats', al: 'Zgjidh një tribunë për të parë vendet' },
  seatsAvailable: { en: 'available', al: 'të lira' },
  seatsSelected: { en: 'seat(s) selected', al: 'vende të zgjedhura' },
  from: { en: 'from', al: 'nga' },
  continue: { en: 'Continue', al: 'Vazhdo' },
  back: { en: 'Back', al: 'Mbrapa' },
  yourSeats: { en: 'Your seats', al: 'Vendet e tua' },
  checkoutTitle: { en: 'Your details', al: 'Të dhënat e tua' },
  payNow: { en: 'Confirm & Pay', al: 'Konfirmo & Paguaj' },
  total: { en: 'Total', al: 'Total' },
} as const

export type TKey = keyof typeof dict

export function useT() {
  const lang = useTicketStore((s) => s.language)
  return (key: TKey) => dict[key][lang]
}
