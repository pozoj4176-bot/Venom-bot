export default function getMensajeSistema({ comando = '', verifyaleatorio = 'verify', user2 = 'Usuario', edades = [] } = {}) {
    return {
        smsrowner: `╭━〔 🕷️ *SOLO OWNER* 🕷️ 〕━╮\n│\n│ El comando *${comando}* solo puede\n│ ser usado por el Owner principal\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsowner: `╭━〔 🕷️ *SOLO OWNER* 🕷️ 〕━╮\n│\n│ El comando *${comando}* solo puede\n│ ser usado por el Owner\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsmods: `╭━〔 🕷️ *SOLO MODS* 🕷️ 〕━╮\n│\n│ El comando *${comando}* solo puede\n│ ser usado por Moderadores\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smspremium: `╭━〔 🕷️ *SOLO PREMIUM* 🕷️ 〕━╮\n│\n│ El comando *${comando}* es exclusivo\n│ para usuarios Premium\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsgroup: `╭━〔 🕷️ *SOLO GRUPOS* 🕷️ 〕━╮\n│\n│ El comando *${comando}* solo\n│ funciona en grupos\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsprivate: `╭━〔 🕷️ *SOLO PRIVADO* 🕷️ 〕━╮\n│\n│ El comando *${comando}* solo\n│ funciona en chat privado\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsadmin: `╭━〔 🕷️ *SOLO ADMINS* 🕷️ 〕━╮\n│\n│ Hola ${user2}, el comando *${comando}*\n│ solo puede ser usado por\n│ administradores del grupo\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsbotAdmin: `╭━〔 🕷️ *BOT NO ES ADMIN* 🕷️ 〕━╮\n│\n│ Necesito ser admin del grupo\n│ para usar *${comando}*\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsunreg: `╭━〔 🕷️ *NO REGISTRADO* 🕷️ 〕━╮\n│\n│ Hola ${user2}, debes registrarte\n│ primero con *.${verifyaleatorio}*\n│\n╰━━━━━━━━━━━━━━━━━━━╯`,
        smsrestrict: `╭━〔 🕷️ *COMANDO RESTRINGIDO* 🕷️ 〕━╮\n│\n│ El comando *${comando}* está\n│ desactivado actualmente\n│\n╰━━━━━━━━━━━━━━━━━━━╯`
    }
}
