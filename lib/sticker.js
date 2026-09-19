import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import webp from "node-webpmux";

const execAsync = promisify(exec);

async function getFrameCount(filePath) {
  try {
    const img = new webp.Image();
    await img.load(filePath);
    return img.hasAnim && img.frames ? img.frames.length : 1;
  } catch (e) {
    console.log("[sticker] node-webpmux load error:", e.message);
    return 0;
  }
}

async function extractFramesWithWebpmux(inputPath, framesDir, count) {
  const img = new webp.Image();
  await img.load(inputPath);
  await img.demux({ path: framesDir, prefix: "frame" });
  for (let i = 0; i < count; i++) {
    const tmpFrame = path.join(framesDir, `frame_${i}.webp`);
    const padded = String(i + 1).padStart(4, "0");
    const pngFrame = path.join(framesDir, `f-${padded}.png`);
    await execAsync(`dwebp "${tmpFrame}" -o "${pngFrame}"`);
    fs.unlinkSync(tmpFrame);
  }
}

export async function sticker(buffer, url, packname = "Venom-Bot", author = "🕷️ Venom") {
  const tmpDir = os.tmpdir();
  const id = crypto.randomBytes(6).toString("hex");
  const inputPath = path.join(tmpDir, `sticker-in-${id}`);
  const outputPath = path.join(tmpDir, `sticker-out-${id}.webp`);
  const framesDir = path.join(tmpDir, `frames-${id}`);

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

    fs.mkdirSync(framesDir, { recursive: true });

    const frameCount = await getFrameCount(inputPath);
    console.log(`[sticker] frameCount detectado: ${frameCount}`);

    if (frameCount > 1) {
      await extractFramesWithWebpmux(inputPath, framesDir, frameCount);
    } else {
      await execAsync(`ffmpeg -y -i "${inputPath}" -vsync 0 "${framesDir}/f-%04d.png"`);
    }

    const files = fs.readdirSync(framesDir).filter(f => f.endsWith(".png"));
    if (files.length === 0) {
      throw new Error("No se pudo extraer ningún frame del archivo");
    }

    const filter = "scale=512:512:force_original_aspect_ratio=decrease:flags=lanczos,fps=15,pad=512:512:-1:-1:color=#00000000";
    const cmd = `ffmpeg -y -framerate 15 -i "${framesDir}/f-%04d.png" -vf "${filter}" -vcodec libwebp -lossless 0 -quality 75 -compression_level 6 -preset picture -loop 0 -an -fps_mode passthrough -s 512:512 "${outputPath}"`;

    await execAsync(cmd);
    fs.rmSync(framesDir, { recursive: true, force: true });
    fs.copyFileSync(outputPath, path.join(os.tmpdir(), 'debug-sticker.webp'));
    console.log(`[sticker] tamaño final: ${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB — copia en ${path.join(os.tmpdir(), 'debug-sticker.webp')}`);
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
  } catch (e) {
    throw e;
  } finally {
    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    if (fs.existsSync(framesDir)) fs.rmSync(framesDir, { recursive: true, force: true });
  }
}
