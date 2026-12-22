// Generates a poster JPG for each testimonial video by grabbing a representative,
// non-black frame from near the start (skips a black/blank intro if there is one).
// Usage: node scripts/generate-video-posters.mjs [--force]
import { existsSync, mkdirSync } from 'fs'
import { execFileSync } from 'child_process'
import path from 'path'
import ffmpegPath from 'ffmpeg-static'

const VIDEO_DIR = path.join(process.cwd(), 'public', 'videos', 'testimonials')
const POSTER_DIR = path.join(VIDEO_DIR, 'posters')
const force = process.argv.includes('--force')

if (!existsSync(POSTER_DIR)) mkdirSync(POSTER_DIR, { recursive: true })

const { readdirSync } = await import('fs')
const videos = readdirSync(VIDEO_DIR).filter((f) => f.toLowerCase().endsWith('.mp4'))

if (videos.length === 0) {
  console.log('No .mp4 files found in', VIDEO_DIR)
  process.exit(0)
}

for (const file of videos) {
  const name = file.replace(/\.mp4$/i, '')
  const inputPath = path.join(VIDEO_DIR, file)
  const outputPath = path.join(POSTER_DIR, `${name}.jpg`)

  if (existsSync(outputPath) && !force) {
    console.log(`Skip (exists): ${name}.jpg`)
    continue
  }

  console.log(`Generating poster for ${file}...`)
  // -ss 0.5: skip past a possible black first half-second.
  // thumbnail filter scans the next ~100 frames and picks the most representative
  // (non-blank/non-black) one, so we don't just grab frame 0.
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-ss', '0.5',
      '-i', inputPath,
      '-vf', 'thumbnail,scale=960:-1',
      '-frames:v', '1',
      '-q:v', '3',
      outputPath,
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] }
  )

  // Sanity check: reject an almost-entirely-black result and retry further into the clip.
  let blackPct = 0
  try {
    execFileSync(
      ffmpegPath,
      ['-i', outputPath, '-vf', 'blackframe=98', '-f', 'null', '-'],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    )
  } catch (err) {
    const out = (err.stderr ?? '').toString()
    const match = out.match(/pblack:(\d+)/)
    if (match) blackPct = Number(match[1])
  }

  if (blackPct >= 98) {
    console.log(`  Frame looked black (${blackPct}% black), retrying at 3s...`)
    execFileSync(
      ffmpegPath,
      [
        '-y',
        '-ss', '3',
        '-i', inputPath,
        '-vf', 'thumbnail,scale=960:-1',
        '-frames:v', '1',
        '-q:v', '3',
        outputPath,
      ],
      { stdio: ['ignore', 'ignore', 'inherit'] }
    )
  }

  console.log(`  -> ${path.relative(process.cwd(), outputPath)}`)
}

console.log('Done.')
