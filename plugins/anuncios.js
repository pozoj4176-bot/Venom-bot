let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) throw `✳️ Uso: ${usedPrefix}${command} <mensaje>\n\nEjemplo: ${usedPrefix}${command} El bot estará en mantenimiento mañana a las 10am`

  const groups = await conn.groupFetchAllParticipating()
  const groupIds = Object.keys(groups)

  if (groupIds.length === 0) return m.reply('❌ El bot no está en ningún grupo.')

  m.reply(`📢 Enviando anuncio a ${groupIds.length} grupo(s)...`)

  let enviados = 0
  let fallidos = 0

  for (const id of groupIds) {
    try {
      const metadata = groups[id]
      const mentions = metadata.participants.map(p => p.id)

      await conn.sendMessage(id, {
        text: `»»————- ANUNCIO -————««\n\n${text}\n\n── 🕷️ Venom-bot ──`,
        mentions
      })

      enviados++
      await new Promise(resolve => setTimeout(resolve, 2000))
    } catch (e) {
      console.log(`[anuncios] Error enviando a ${id}:`, e)
      fallidos++
    }
  }

  m.reply(`✅ Anuncio enviado a ${enviados}/${groupIds.length} grupos (${fallidos} fallidos), etiquetando a todos los miembros de cada grupo.`)
}

handler.help = ['anuncios <mensaje>']
handler.tags = ['owner']
handler.command = ['anuncios', 'anuncio']
handler.owner = true

export default handler
