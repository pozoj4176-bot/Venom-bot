import fs from 'fs'
import path from 'path'

const metaPath = path.join(process.cwd(), 'meta.json')

function readMeta() {
  try {
    return JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  } catch {
    return {}
  }
}

const handler = async (m, { conn, text }) => {
  if (!text || !text.trim()) {
    return m.reply(`
╔═══════════════════════════════
║ 🕷️ 𝕍𝕖𝕟𝕠𝕞 𝕊𝕖𝕥𝕄𝕖𝕥𝕒 🕸️
╠═══════════════════════════════
║ ⚠️ Debes escribir un nombre.
║
║ 📌 *Uso:*
║ .setmeta <nombre>
║
║ 📎 *Ejemplo:*
║ .setmeta Venom me domina
╚═══════════════════════════════
`)
  }

  const nombre = text.trim()
  const data = readMeta()
  data[m.sender] = nombre
  fs.writeFileSync(metaPath, JSON.stringify(data, null, 2))

  await m.react('✅')

  return m.reply(`
╔═══════════════════════════════
║ 🕷️ 𝕍𝕖𝕟𝕠𝕞 𝕊𝕖𝕥𝕄𝕖𝕥𝕒 🕸️
╠═══════════════════════════════
║ ✅ *Tu nombre de pack fue actualizado*
║
║ 🏷️ Nuevo nombre:
║ ${nombre}
║
║ ⚰️ Solo tus stickers nuevos
║ usarán este nombre.
╚═══════════════════════════════
`)
}

handler.command = ['setmeta']
handler.help = ['setmeta <nombre>']
handler.tags = ['owner']
handler.register = true

export default handler
