import { toDataURL } from 'qrcode'

export async function generateQrDataUrl(text: string): Promise<string> {
  return toDataURL(text, {
    margin: 0,
    width: 240,
    color: { dark: '#0a0e1a', light: '#00000000' },
  })
}
