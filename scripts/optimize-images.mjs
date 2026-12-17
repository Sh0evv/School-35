import sharp from 'sharp'
import { basename, extname, join } from 'node:path'
import { stat } from 'node:fs/promises'

const imageDir = join(process.cwd(), 'public', 'images')
const jobs = [
  { source: 'stem-opening.jpg', widths: [640, 1280, 2048], quality: 84 },
  { source: 'dushanbe.jpg', widths: [960, 1920], quality: 84 },
]

for (const job of jobs) {
  const input = join(imageDir, job.source)
  const stem = basename(job.source, extname(job.source))
  for (const width of job.widths) {
    const output = join(imageDir, `${stem}-${width}.webp`)
    await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: job.quality, effort: 6, smartSubsample: true })
      .toFile(output)
    const { size } = await stat(output)
    process.stdout.write(`${basename(output)} ${(size / 1024).toFixed(1)} KB\n`)
  }
}

for (const name of ['unesco-7997.jpg', 'unesco-7766.webp', 'unesco-7771.jpg', 'unesco-7905.jpg', 'yusufbekov.jpg']) {
  const metadata = await sharp(join(imageDir, name)).metadata()
  process.stdout.write(`${name}: ${metadata.format} ${metadata.width}x${metadata.height}\n`)
}
