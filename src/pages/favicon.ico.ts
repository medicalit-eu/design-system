import sharp from 'sharp'

export async function GET() {
  const png = await sharp('public/favicon.svg').resize(32, 32).png().toBuffer()
  // ICONDIR followed by one 32-bit ICONDIRENTRY pointing to a PNG at byte 22.
  const ico = Buffer.alloc(22 + png.length)
  ico.writeUInt16LE(1, 2)
  ico.writeUInt16LE(1, 4)
  ico[6] = ico[7] = 32
  ico.writeUInt16LE(1, 10)
  ico.writeUInt16LE(32, 12)
  ico.writeUInt32LE(png.length, 14)
  ico.writeUInt32LE(22, 18)
  png.copy(ico, 22)
  return new Response(new Uint8Array(ico), { headers: { 'Content-Type': 'image/x-icon' } })
}
