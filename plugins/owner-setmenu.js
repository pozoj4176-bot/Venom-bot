import fs from 'fs'

let handler = async (m, { conn }) => {
    if (!m.quoted || !/image/.test(m.quoted.mtype)) {
        return conn.reply(m.chat, `${emojis} Responde a una imagen con este comando para cambiar la imagen del menú.`, m)
    }

    try {
        let buffer = await m.quoted.download(false);
        fs.writeFileSync('./media/menu.jpg', buffer);
        conn.reply(m.chat, `${emojis} 🕷️ Imagen del menú actualizada con éxito.`, m);
    } catch (e) {
        console.error('[ERROR SETMENU]', e);
        conn.reply(m.chat, `${emojis} Error al cambiar la imagen del menú.`, m);
    }
}

handler.help = ['setmenu']
handler.tags = ['owner']
handler.command = ['setmenu', 'setmenuimg']
handler.rowner = true

export default handler
