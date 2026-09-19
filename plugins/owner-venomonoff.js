let handler = async (m, { conn, args, isOwner }) => {
  if (!isOwner) return m.reply('❌ Solo el dueño puede usar este comando.')
  global.db.data.settings[conn.user.jid] = global.db.data.settings[conn.user.jid] || {}
  let bot = global.db.data.settings[conn.user.jid]

  if (args[0] === 'on') {
    bot.venomOff = false
    return conn.reply(m.chat, '🟢 *Venom-Bot ACTIVADO*', m)
  } else if (args[0] === 'off') {
    bot.venomOff = true
    return conn.reply(m.chat, '🔴 *Venom-Bot DESACTIVADO.* Solo el dueño podrá usar comandos.', m)
  } else {
    const estado = bot.venomOff ? '🔴 DESACTIVADO' : '🟢 ACTIVADO'
    return m.reply(`⚙️ Usa:\n.venom on\n.venom off\n\nEstado actual: ${estado}`)
  }
}
handler.command = ['venom']
handler.owner = true
export default handler
