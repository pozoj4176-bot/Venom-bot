
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import { toPTT } from '../lib/converter.js'

const execPromise = promisify(exec);

const TMP_DIR = "/data/data/com.termux/files/home/Venom-bot/tmp";

if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
}

const handler = async (m, { conn, text, command }) => {
  await m.react('⚡️');

  if (!text || !text.trim()) {
    return conn.reply(m.chat, "*Ｏ(≧∇≦)Ｏ🧃*\nDime el nombre de la canción o video que estás buscando", m);
  }

  let outputFile;

  try {
    const searchCmd = `yt-dlp --dump-json --skip-download --playlist-items 1 --extractor-args "youtube:player_client=android" "ytsearch1:${text}"`;
    let searchOut;
    try {
      const { stdout } = await execPromise(searchCmd, { timeout: 60000 });
      searchOut = stdout;
    } catch (e) {
      return m.reply("*(>_<)🧃*\n No se encontró nada con ese nombre...");
    }
    if (!searchOut || !searchOut.trim()) {
      return m.reply("*(>_<)🧃*\n No se encontró nada con ese nombre...");
    }
    const raw = JSON.parse(searchOut.trim().split("\n")[0]);
    const videoInfo = {
      title: raw.title,
      thumbnail: raw.thumbnail,
      timestamp: raw.duration ? new Date(raw.duration * 1000).toISOString().substr(11, 8) : "N/A",
      views: raw.view_count || 0,
      ago: raw.upload_date ? `${raw.upload_date.slice(0,4)}-${raw.upload_date.slice(4,6)}-${raw.upload_date.slice(6,8)}` : "N/A",
      url: raw.webpage_url || raw.original_url || `https://youtube.com/watch?v=${raw.id}`,
      author: { name: raw.uploader || raw.channel || "Desconocido" }
    };
    const { title, thumbnail, timestamp, views, ago, url } = videoInfo;
    const vistas = formatViews(views);
    const thumb = (await conn.getFile(thumbnail))?.data;

    const infoMessage = `
╔═══════════════════════════════
║ 🕷️ 𝕍𝕖𝕟𝕠𝕞 𝔻𝕠𝕨𝕟𝕝𝕠𝕒𝕕 🕸️
╠═══════════════════════════════
║ 🩸 *Título:* ${title}
║ ⏳ *Duración:* ${timestamp}
║ 🖤 *Canal:* ${(videoInfo.author?.name) || "Desconocido"}
║ 👁️ *Vistas:* ${vistas}
║ 📅 *Publicado:* ${ago}
║ 🔗 *Enlace:* ${url}
╚═══════════════════════════════
      ⚰️ 𝑖𝑛𝑣𝑜𝑐𝑎𝑛𝑑𝑜 𝑒𝑙 𝑎𝑢𝑑𝑖𝑜... ⚰️
`;

    await m.react('🎧');
    await conn.sendMessage(m.chat, { image: thumb, caption: infoMessage }, { quoted: m });

    const safeId = Date.now() + '_' + Math.floor(Math.random() * 10000);

    if (["play", "yta", "ytmp3"].includes(command)) {
      outputFile = path.join(TMP_DIR, `${safeId}.mp3`);

      const cmd = `yt-dlp -x --audio-format mp3 --cookies "${process.env.HOME}/Venom-bot/cookies.txt" --extractor-args "youtube:player_client=android" -o "${outputFile}" "${url}"`;
      await execPromise(cmd, { timeout: 300000 });

      if (!fs.existsSync(outputFile)) {
        return m.reply("❌ La descarga de audio falló. Puede que el video no esté disponible.");
      }

      const { data: pttBuffer } = await toPTT(fs.readFileSync(outputFile), 'mp3')
      await conn.sendMessage(m.chat, {
        audio: pttBuffer,
        mimetype: 'audio/ogg; codecs=opus',
        ptt: true,
      }, { quoted: m });

      return;
    }

    if (["play2", "ytv", "ytmp4"].includes(command)) {
      outputFile = path.join(TMP_DIR, `${safeId}.mp4`);

      const cmd = `yt-dlp -N 4 -f "best[ext=mp4]/best" --cookies "${process.env.HOME}/Venom-bot/cookies.txt" --extractor-args "youtube:player_client=android" -o "${outputFile}" "${url}"`;
      await execPromise(cmd, { timeout: 300000 });

      if (!fs.existsSync(outputFile)) {
        return m.reply("❌ La descarga de video falló. Puede que el video no esté disponible.");
      }

      await conn.sendMessage(m.chat, {
        video: fs.readFileSync(outputFile),
        fileName: `${title}.mp4`,
        mimetype: "video/mp4",
        thumbnail: thumb,
      }, { quoted: m });

      return;
    }

  } catch (error) {
    console.error("❌ Error en .play:", error);
    return m.reply(`⚠️ Ocurrió un error: ${error.message}`);
  } finally {
    if (outputFile && fs.existsSync(outputFile)) {
      fs.unlink(outputFile, () => {});
    }
  }
};

handler.command = handler.help = ["play", "play2", "ytmp3", "yta", "ytmp4", "ytv"];
handler.tags = ["downloader"];
handler.register = false;

export default handler;

function formatViews(views) {
  if (typeof views !== "number" || isNaN(views)) return "Desconocido";
  return views >= 1000
    ? (views / 1000).toFixed(1) + "k (" + views.toLocaleString() + ")"
    : views.toString();
}
