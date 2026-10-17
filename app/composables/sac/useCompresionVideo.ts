
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'

let instancia: FFmpeg | null = null
let carga: Promise<FFmpeg> | null = null

async function obtenerFFmpeg(): Promise<FFmpeg> {
    if (instancia) return instancia

    if (!carga) {
        carga = (async () => {
            const ffmpeg = new FFmpeg()

            const base =
                'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd'

            await ffmpeg.load({
                coreURL: await toBlobURL(
                    `${base}/ffmpeg-core.js`,
                    'text/javascript'
                ),
                wasmURL: await toBlobURL(
                    `${base}/ffmpeg-core.wasm`,
                    'application/wasm'
                )
            })

            instancia = ffmpeg

            return ffmpeg
        })().catch(error => {
            carga = null
            throw error
        })
    }

    return carga
}

export function esArchivoVideo(archivo: File): boolean {
    return (
        archivo.type.startsWith('video/') ||
        /\.(mp4|mov|webm)$/i.test(archivo.name)
    )
}

async function comprimirVideo(
    archivo: File,
    onProgress?: (porcentaje: number) => void
): Promise<File> {
    if (!import.meta.client) {
        throw new Error(
            'La compresión de videos requiere un navegador.'
        )
    }

    if (!esArchivoVideo(archivo)) {
        return archivo
    }

    const ffmpeg = await obtenerFFmpeg()

    const identificador =
        `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`

    const extension =
        archivo.name.split('.').pop()?.toLowerCase() || 'mp4'

    const entrada = `entrada_${identificador}.${extension}`
    const salida = `salida_${identificador}.mp4`

    const progreso = ({
                          progress
                      }: {
        progress: number
    }) => {
        if (Number.isFinite(progress)) {
            onProgress?.(
                Math.min(
                    99,
                    Math.max(0, Math.round(progress * 100))
                )
            )
        }
    }

    ffmpeg.on('progress', progreso)

    try {
        onProgress?.(0)

        await ffmpeg.writeFile(
            entrada,
            await fetchFile(archivo)
        )

        const codigo = await ffmpeg.exec([
            '-i', entrada,
            '-map', '0:v:0',
            '-map', '0:a?',
            '-vf',
            'scale=w=1280:h=720:force_original_aspect_ratio=decrease',
            '-c:v', 'libx264',
            '-preset', 'ultrafast',
            '-crf', '30',
            '-pix_fmt', 'yuv420p',
            '-c:a', 'aac',
            '-b:a', '96k',
            '-movflags', '+faststart',
            '-y', salida
        ])

        if (codigo !== 0) {
            throw new Error(
                'FFmpeg no pudo convertir el video.'
            )
        }

        const datos = await ffmpeg.readFile(salida)

        if (typeof datos === 'string') {
            throw new Error(
                'La salida del video no es válida.'
            )
        }

        const bytes = new Uint8Array(datos.byteLength)
        bytes.set(datos)

        const nombre =
            archivo.name.replace(/\.[^.]+$/, '') +
            '-comprimido.mp4'

        const convertido = new File(
            [bytes],
            nombre,
            {
                type: 'video/mp4',
                lastModified: Date.now()
            }
        )

        if (!convertido.size) {
            throw new Error(
                'El video comprimido quedó vacío.'
            )
        }

        onProgress?.(100)

        // No sustituir el original si la compresión
        // genera un archivo más grande.
        return convertido.size < archivo.size
            ? convertido
            : archivo

    } finally {
        ffmpeg.off('progress', progreso)

        try {
            await ffmpeg.deleteFile(entrada)
        } catch (_) {}

        try {
            await ffmpeg.deleteFile(salida)
        } catch (_) {}
    }
}

// ==========================================
// COMPOSABLE PARA NUXT 3
// ==========================================

export function useCompresionVideo() {
    return {
        comprimirVideo,
        esArchivoVideo
    }
}
