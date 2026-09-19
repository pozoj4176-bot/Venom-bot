import { sticker } from '../lib/sticker.js'
import fs from 'fs'
import path from 'path'

const metaPath = path.join(process.cwd(), 'meta.json')
function getPackname(sender) {
  try {
    const data = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
    return data[sender] || 'Venom-Bot'
  } catch {
    return 'Venom-Bot'
  }
}

let handler = async (m, { conn, args, usedPrefix, command }) => {

let stiker = false
try {
let q = m.quoted ? m.quoted : m
let mime = (q.msg || q).mimetype || q.mediaType || ''
if (/webp|image|video/g.test(mime)) {
if (/video/g.test(mime)) if ((q.msg || q).seconds > 8) return m.reply(`${emojis} *¡El video no puede durar mas de 8 segundos!*`)
let img = await q.download?.()

if (!img) return conn.reply(m.chat, `${emojis} *_La conversión ha fallado, intenta enviar primero imagen/video/gif y luego responde con el comando._*`, m, fake)

try {
stiker = await sticker(img, false, args.join(' ') || m.pushName || getPackname(m.sender), '')
} catch (e) {
    console.error("❌ Error al crear sticker:", e.stderr || e.message)
stiker = false
}
} else if (args[0]) {
if (isUrl(args[0])) stiker = await sticker(false, args[0], args.slice(1).join(' ') || m.pushName || getPackname(m.sender), '')

else return m.reply(`${emojis} El url es incorrecto`)

}
} catch (e) {
    console.error("❌ Error al crear sticker:", e.stderr || e.message)
if (!stiker) stiker = false
} finally {
if (stiker) conn.sendFile(m.chat, stiker, 'sticker.webp', ``, m, true, { quoted: m })

else return conn.reply(m.chat, `${emojis} *_La conversión ha fallado, intenta enviar primero imagen/video/gif y luego responde con el comando._*`, m, fake)


}}
handler.help = ['stiker <img>', 'sticker <url>']
handler.tags = ['sticker']
handler.group = false;
handler.register = true
handler.command = ['s', 'sticker', 'stiker']

export default handler

const isUrl = (text) => {
return text.match(new RegExp(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)(jpe?g|gif|png)/, 'gi'))}
