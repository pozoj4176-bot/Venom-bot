const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let handler = async (m, { conn, text, usedPrefix, command }) => {
    const emoji = '❗'
    const emoji2 = '⚠️'
    const done = '✅'
    const msm = '❌'

    const args = text.split('|').map(v => v.trim());
    if (args.length < 5) {
        return m.reply(`${emoji} Uso: ${usedPrefix + command} link | mensaje | cantidad\n\nEjemplo:\n${usedPrefix + command} https://chat.whatsapp.com/ABC | Hola | 3`)
    }

    const [groupLink, message, countStr] = args;
    const count = parseInt(countStr, 5);

    if (!groupLink.includes('chat.whatsapp.com/')) return m.reply(`${emoji2} Link inválido`)
    if (isNaN(count) || count <= 0 || count > 10) return m.reply(`${emoji2} Máximo 5 mensajes para evitar ban`)

    try {
        const code = groupLink.split('chat.whatsapp.com/')[1].split('?')[0];
        m.reply(`${done} Intentando unirme...`)

        const groupId = await conn.groupAcceptInvite(code);
        if(!groupId) return m.reply(`${msm} No se pudo unir`)

        m.reply(`${done} Unido. Enviando ${count} msgs con 5s de delay...`)

        for (let i = 0; i < count; i++) {
            await conn.sendMessage(groupId, { text: `${message} (${i+1}/${count})` });
            await delay(5000);
        }

        await delay(3000)
        m.reply(`${done} Terminado. Saliendo...`)
        await conn.groupLeave(groupId);

    } catch (error) {
        if(error.data === 409 || error.message.includes('conflict')){
            return m.reply(`❌ Error 409: Tienes restricción de WhatsApp. No puedes unirte a grupos por 24h-7 días.`)
        }
        if(error.message.includes('account_reachout_restricted')){
            return m.reply(`❌ Ban temporal activo. Espera 1 semana sin usar este comando.`)
        }
        console.error(error);
        m.reply(`${msm} Error: ${error.message}`)
    }
};

handler.help = ['spam2 <link|mensaje|cantidad>'];
handler.tags = ['owner'];
handler.command = ['spam2'];
handler.owner = true;
export default handler;
