import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import { toPTT } from '../lib/converter.js'
import { getCachedVoiceNote, setCachedVoiceNote, extractVideoId } from '../lib/audioCache.js'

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
    const searchCmd = `yt-dlp --dump-json --skip-download --playlist-items 1 --extractor-args "youtube:player_client=tv,web,android" "ytsearch1:${text}"`;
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
      const videoId = extractVideoId(url);
      let pttBuffer = videoId ? getCachedVoiceNote(videoId) : null;

      if (pttBuffer) {
        console.log('[AUDIO CACHE] hit:', videoId);
      } else {
        const outputTemplate = path.join(TMP_DIR, `${safeId}.%(ext)s`);
        const cmd = `yt-dlp -f "best[ext=mp4]/best" --no-part --no-continue --extractor-args "youtube:player_client=tv,web,android" -o "${outputTemplate}" "${url}"`;
        await execPromise(cmd, { timeout: 300000 });

        const downloaded = fs.readdirSync(TMP_DIR).find(f => f.startsWith(`${safeId}.`));
        if (!downloaded) {
          return m.reply("❌ La descarga de audio falló. Puede que el video no esté disponible.");
        }
        outputFile = path.join(TMP_DIR, downloaded);
        const ext = path.extname(downloaded).slice(1);

        const { data } = await toPTT(fs.readFileSync(outputFile), ext);
        pttBuffer = data;

        if (videoId) setCachedVoiceNote(videoId, pttBuffer);
      }

      await conn.sendMessage(m.chat, {
        audio: pttBuffer,
        mimetype: 'audio/ogg; codecs=opus',
        ptt: true,
      }, { quoted: m });

      await m.react('✅');
      return;
    }

    if (["play2", "ytv", "ytmp4"].includes(command)) {
      outputFile = path.join(TMP_DIR, `${safeId}.mp4`);
      const cmd = `yt-dlp -N 4 -f "best[ext=mp4]/best" --extractor-args "youtube:player_client=tv,web,android" -o "${outputFile}" "${url}"`;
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

      await m.react('✅');
      return;
    }

  } catch (error) {
    console.error("❌ Error en .play:", error.message.split("\n")[0]);
    await m.react('❌');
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
