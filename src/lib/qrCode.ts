/**
 * Local QR code generation (canvas / PNG data URL).
 * Zero network requests: URLs never leave the user's device.
 */
import QRCode from 'qrcode'

export async function generateLocalQrDataUrl(text: string, size = 300): Promise<string> {
  const safeText = String(text ?? '').trim()
  if (!safeText) throw new Error('QR content is empty')
  if (safeText.length > 4096) throw new Error('QR content is too long')
  return QRCode.toDataURL(safeText, {
    width: Math.max(128, Math.min(1024, size)),
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#111827',
      light: '#ffffff'
    }
  })
}
