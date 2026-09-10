// lib/print.js
// Muestra en consola la información de cada mensaje entrante.

export default async function printMessage(m, conn) {
    try {
        const chatType = m.isGroup ? '🕸️ Grupo' : '🩸 Privado'
        const sender = (m.name || m.pushName || m.sender?.split('@')[0] || 'Desconocido')
        const chatName = m.isGroup
            ? (await conn.groupMetadata(m.chat).catch(() => null))?.subject || m.chat
            : sender

        const type = m.mtype ? m.mtype.replace('Message', '') : 'unknown'
        const text = (m.text || '').trim()
        const preview = text.length > 60 ? text.slice(0, 60) + '…' : text

        const time = new Date().toLocaleTimeString('es-ES', { hour12: false })

        console.log(`
╔═══════════════════════════════
║ 🕷️  ${time}
║ ${chatType} ${chatName ? '→ ' + chatName : ''}
║ 🩸 De: ${sender}
║ 📩 Tipo: ${type}${preview ? `
║ 💬 "${preview}"` : ''}
╚═══════════════════════════════`)
    } catch (e) {
        console.log('⚠️ Error en print.js:', e.message)
    }
}
