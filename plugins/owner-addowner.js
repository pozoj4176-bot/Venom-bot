let handler = async (m, { conn, args, isOwner }) => {
  if (!isOwner) return m.reply('❌ Solo el dueño puede usar este comando.')

  let target = m.quoted ? m.quoted.sender : (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : m.mentionedJid?.[0])
  if (!target) return m.reply('⚠️ Responde al mensaje de la persona, o manda .addowner <numero>, o menciónala con @')

  global.db.data.settings[conn.user.jid] = global.db.data.settings[conn.user.jid] || {}
  let bot = global.db.data.settings[conn.user.jid]
  bot.extraOwners = bot.extraOwners || []

  if (bot.extraOwners.includes(target)) {
    return m.reply('ℹ️ Esa persona ya es dueño.')
  }

  bot.extraOwners.push(target)
  return conn.reply(m.chat, `✅ Se agregó a *${target}* como dueño del bot.`, m)
}
handler.command = ['addowner']
handler.owner = true
export default handler
