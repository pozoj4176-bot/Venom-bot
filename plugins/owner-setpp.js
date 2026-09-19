let handler = async (m, { conn }) => {
    if (!m.quoted || !/image/.test(m.quoted.mtype)) {
        return conn.reply(m.chat, `${emojis} Responde a una imagen con el comando para cambiar la foto de perfil del bot.`, m)
    }

    try {
        let buffer = await m.quoted.download(false);
        await conn.updateProfilePicture(conn.user.id, buffer);
        conn.reply(m.chat, `${emojis} 🕷️ Foto de perfil actualizada con éxito.`, m);
    } catch (e) {
        console.error('[ERROR SETPP]', e);
        conn.reply(m.chat, `${emojis} Error al cambiar la foto de perfil.`, m);
    }
}

handler.help = ['setpp']
handler.tags = ['owner']
handler.command = ['setpp', 'setfoto', 'setprofilepic']
handler.rowner = true

export default handler
