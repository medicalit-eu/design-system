import sharp from 'sharp'
import press from '../generated/press.json'
import catalog from '../generated/catalog.json'

export async function GET() {
  const logo = press.logos.find((mark) => mark.id === 'white-on-dark')!
  const background = catalog.colors.find((color) => color.id === 'maroon')!.hex
  const mark = await sharp('public/' + logo.svg, { density: 600 })
    .resize(720)
    .png()
    .toBuffer()
  const image = await sharp({ create: { width: 1200, height: 630, channels: 3, background } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer()
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } })
}
