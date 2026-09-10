import { spawn } from 'child_process'
import { tmpdir } from 'os'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'

export function toAudio(buffer, ext = 'mp3') {
    return new Promise((resolve, reject) => {
        const tmpIn = path.join(tmpdir(), `venom_in_${crypto.randomBytes(6).toString('hex')}.${ext}`)
        const tmpOut = path.join(tmpdir(), `venom_out_${crypto.randomBytes(6).toString('hex')}.ogg`)
        fs.writeFileSync(tmpIn, buffer)

        const ffmpeg = spawn('ffmpeg', [
            '-i', tmpIn,
            '-vn',
            '-c:a', 'libopus',
            '-b:a', '128k',
            '-vbr', 'on',
            '-ac', '1', '-ar', '48000', '-compression_level', '5',
            tmpOut
        ])

        ffmpeg.on('error', (err) => {
            try { fs.unlinkSync(tmpIn) } catch {}
            reject(err)
        })

        ffmpeg.on('close', (code) => {
            try { fs.unlinkSync(tmpIn) } catch {}
            if (code !== 0) return reject(new Error(`ffmpeg exited with code ${code}`))
            try {
                const data = fs.readFileSync(tmpOut)
                fs.unlinkSync(tmpOut)
                resolve({ data, filename: tmpOut })
            } catch (e) {
                reject(e)
            }
        })
    })
}

export function toPTT(buffer, ext = 'mp3') {
    return toAudio(buffer, ext)
}

export function toVideo(buffer, ext = 'mp4') {
    return new Promise((resolve, reject) => {
        const tmpIn = path.join(tmpdir(), `venom_in_${crypto.randomBytes(6).toString('hex')}.${ext}`)
        const tmpOut = path.join(tmpdir(), `venom_out_${crypto.randomBytes(6).toString('hex')}.mp4`)
        fs.writeFileSync(tmpIn, buffer)

        const ffmpeg = spawn('ffmpeg', [
            '-i', tmpIn,
            '-c:v', 'libx264',
            '-c:a', 'aac',
            tmpOut
        ])

        ffmpeg.on('error', (err) => {
            try { fs.unlinkSync(tmpIn) } catch {}
            reject(err)
        })

        ffmpeg.on('close', (code) => {
            try { fs.unlinkSync(tmpIn) } catch {}
            if (code !== 0) return reject(new Error(`ffmpeg exited with code ${code}`))
            try {
                const data = fs.readFileSync(tmpOut)
                fs.unlinkSync(tmpOut)
                resolve({ data, filename: tmpOut })
            } catch (e) {
                reject(e)
            }
        })
    })
}
