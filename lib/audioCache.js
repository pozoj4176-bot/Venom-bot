import fs from 'fs'
import path from 'path'

const CACHE_DIR = path.join(process.cwd(), 'cache_audio')
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true })

export function extractVideoId(url) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/))([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

export function getCachedVoiceNote(videoId) {
  const file = path.join(CACHE_DIR, `${videoId}.ogg`)
  if (fs.existsSync(file)) return fs.readFileSync(file)
  return null
}

export function setCachedVoiceNote(videoId, buffer) {
  const file = path.join(CACHE_DIR, `${videoId}.ogg`)
  fs.writeFileSync(file, buffer)
}
