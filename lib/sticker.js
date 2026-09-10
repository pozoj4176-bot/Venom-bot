import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import webp from "node-webpmux";

const execAsync = promisify(exec);

/**
 * @param {Buffer|false} buffer - Buffer de imagen/video, o false si se usa url
 * @param {string|false} url - URL de imagen, o false si se usa buffer
 * @param {string} packname - Nombre del pack
 * @param {string} author - Autor del sticker
 * @returns {Promise<Buffer>} sticker webp final
 */
export async function sticker(buffer, url, packname = "Venom-Bot", author = "🕷️ Venom") {
  const tmpDir = os.tmpdir();
  const id = crypto.randomBytes(6).toString("hex");
  const inputPath = path.join(tmpDir, `sticker-in-${id}`);
  const outputPath = path.join(tmpDir, `sticker-out-${id}.webp`);

  try {
    if (buffer) {
      fs.writeFileSync(inputPath, buffer);
    } else if (url) {
      const res = await fetch(url);
      const arrBuf = await res.arrayBuffer();
      fs.writeFileSync(inputPath, Buffer.from(arrBuf));
    } else {
      throw new Error("No se recibió buffer ni url");
    }

    const filter = "scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=#00000000";
    const framesDir = path.join(tmpDir, `frames-${id}`);
    fs.mkdirSync(framesDir, { recursive: true });
    await execAsync(`convert "${inputPath}" "${framesDir}/f-%04d.png"`);
    const cmd = `ffmpeg -y -framerate 15 -i "${framesDir}/f-%04d.png" -vf "${filter}" -vcodec libwebp -lossless 0 -qscale 60 -preset default -loop 0 -an -fps_mode passthrough -s 512:512 "${outputPath}"`;

    await execAsync(cmd);
    fs.rmSync(framesDir, { recursive: true, force: true });

    const img = new webp.Image();
    await img.load(outputPath);

    const json = {
      "sticker-pack-id": `venom-${id}`,
      "sticker-pack-name": packname,
      "sticker-pack-publisher": author,
      emojis: ["🕷️"],
    };

    const exifAttr = Buffer.from([
      0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57,
      0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
    ]);
    const jsonBuffer = Buffer.from(JSON.stringify(json), "utf-8");
    const exif = Buffer.concat([exifAttr, jsonBuffer]);
    exif.writeUIntLE(jsonBuffer.length, 14, 4);

    img.exif = exif;
    return await img.save(null);
  } finally {
    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
  }
}
