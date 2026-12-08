import { useTicketStore } from '../store/useTicketStore'

const dict = {
  heroKicker: { en: 'Official Ticketing', al: 'Biletat Zyrtare' },
  heroCta: { en: 'Explore the Stadium', al: 'Eksploro Stadiumin' },
  heroSub: {
    en: 'Step inside a full 3D model of Air Albania Stadium, pick your stand and choose your exact seat.',
    al: 'Hyr brenda një modeli 3D të Air Albania Stadium, zgjidh tribunën dhe vendin tënd saktësisht.',
  },
  stadiumHint: { en: 'Drag to orbit • Scroll to zoom • Tap a stand to select', al: 'Zvarrit për të rrotulluar • Zoom me scroll • Prek një tribunë për ta zgjedhur' },
  seatsSelected: { en: 'seat(s) selected', al: 'vende të zgjedhura' },
  from: { en: 'from', al: 'nga' },
  continue: { en: 'Continue', al: 'Vazhdo' },
  back: { en: 'Back', al: 'Mbrapa' },
  checkoutTitle: { en: 'Your details', al: 'Të dhënat e tua' },
  payNow: { en: 'Confirm & Pay', al: 'Konfirmo & Paguaj' },
  total: { en: 'Total', al: 'Total' },

  // Stadium HUD
  priceGuide: { en: 'Price guide', al: 'Udhëzuesi i çmimeve' },
  standEastCurves: { en: 'East & Curves', al: 'Lindore & Kthesat' },
  standMain: { en: 'Main Stand', al: 'Tribuna Kryesore' },
  standVip: { en: 'VIP Suites', al: 'Suitat VIP' },

  // Sector tooltip
  freeSuffix: { en: 'free', al: 'të lira' },

  // Seat map panel
  legendAvailable: { en: 'Available', al: 'Të lira' },
  legendSelected: { en: 'Selected', al: 'Të zgjedhura' },
  legendSold: { en: 'Sold', al: 'Të shitura' },
  pitchSide: { en: 'Pitch side', al: 'Ana e fushës' },
  perSeat: { en: '/ seat', al: '/ vend' },
  maxSeatsLabel: { en: 'Maximum', al: 'Maksimumi' },
  seatsPerOrder: { en: 'seats per order', al: 'vende për porosi' },
  seatWord: { en: 'Seat', al: 'Vendi' },
  rowWord: { en: 'Row', al: 'Rreshti' },
  sectorWord: { en: 'Sector', al: 'Sektori' },
  yourEmail: { en: 'your email', al: 'email-in tënd' },
  qrAlt: { en: 'Ticket QR code', al: 'Kodi QR i biletës' },
  ariaOpenCart: { en: 'Open cart', al: 'Hap shportën' },
  ariaZoomIn: { en: 'Zoom in', al: 'Zmadho' },
  ariaZoomOut: { en: 'Zoom out', al: 'Zvogëlo' },

  // Cart drawer
  cartTitle: { en: 'Your Tickets', al: 'Biletat e Tua' },
  emptyCart: { en: 'No seats selected yet.', al: 'Ende nuk ke zgjedhur vende.' },
  proceedCheckout: { en: 'Proceed to checkout', al: 'Vazhdo te pagesa' },

  // Checkout panel
  backToSeats: { en: 'Back to seats', al: 'Mbrapa te vendet' },
  checkoutSub: {
    en: 'Tickets are issued to the name below and sent to your email.',
    al: 'Biletat lëshohen në emrin më poshtë dhe dërgohen në email-in tënd.',
  },
  fieldFirstName: { en: 'First name', al: 'Emri' },
  fieldLastName: { en: 'Last name', al: 'Mbiemri' },
  fieldEmail: { en: 'Email', al: 'Email' },
  fieldPhone: { en: 'Phone', al: 'Telefoni' },
  agreeText: {
    en: 'I agree to the stadium entry policy and accept that tickets are non-refundable.',
    al: 'Pranoj rregullat e hyrjes në stadium dhe konfirmoj se biletat nuk kthehen.',
  },
  processingPayment: { en: 'Processing payment…', al: 'Po procesohet pagesa…' },
  demoNotice: {
    en: 'Demo checkout — no real payment is processed.',
    al: 'Checkout demo — nuk kryhet asnjë pagesë reale.',
  },
  orderSummary: { en: 'Order summary', al: 'Përmbledhja e porosisë' },

  // Confirmation panel
  confirmTitle: { en: "You're going to the match!", al: 'Po shkon në ndeshje!' },
  confirmSentTo: { en: 'A confirmation was sent to', al: 'Një konfirmim u dërgua te' },
  confirmedBadge: { en: 'CONFIRMED', al: 'KONFIRMUAR' },
  orderReference: { en: 'Order reference', al: 'Numri i porosisë' },
  totalPaid: { en: 'Total paid', al: 'Totali i paguar' },
  saveTicket: { en: 'Save ticket', al: 'Ruaj biletën' },
  bookAnother: { en: 'Book another', al: 'Rezervo përsëri' },
} as const

export type TKey = keyof typeof dict

export function useT() {
  const lang = useTicketStore((s) => s.language)
  return (key: TKey) => dict[key][lang]
}
