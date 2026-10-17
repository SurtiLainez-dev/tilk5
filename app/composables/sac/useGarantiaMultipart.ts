
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'

type Progreso = (porcentaje: number) => void

interface SesionGuardada {
    sesionId: number
    nombre: string
    size: number
    lastModified: number
    tipo: string
    parteSize: number
    expiresAt: string
}

const MAX_REINTENTOS = 3
const ESPERA_BASE = 1000

function mensajeError(error: any): string {
    return (
        error?.response?.data?.message ||
        error?.message ||
        'No se pudo subir el video.'
    )
}

function pausa(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

function claveSesion(slug: string, archivo: File): string {
    return [
        'tilk-garantia-multipart-v1',
        encodeURIComponent(slug),
        encodeURIComponent(archivo.name),
        archivo.size,
        archivo.lastModified,
        encodeURIComponent(archivo.type)
    ].join(':')
}

function leerSesion(clave: string): SesionGuardada | null {
    try {
        const texto = localStorage.getItem(clave)
        if (!texto) return null

        const sesion = JSON.parse(texto) as SesionGuardada

        if (
            !sesion.sesionId ||
            !sesion.parteSize ||
            new Date(sesion.expiresAt).getTime() <= Date.now()
        ) {
            localStorage.removeItem(clave)
            return null
        }

        return sesion
    } catch {
        return null
    }
}

function guardarSesion(clave: string, sesion: SesionGuardada) {
    try {
        localStorage.setItem(clave, JSON.stringify(sesion))
    } catch {
        // La subida puede continuar aunque el navegador
        // no permita guardar datos localmente.
    }
}

function borrarSesion(clave: string) {
    try {
        localStorage.removeItem(clave)
    } catch {}
}

function subirParteDirecta(
    url: string,
    blob: Blob,
    onProgress: (bytes: number) => void
): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()

        xhr.open('PUT', url, true)
        xhr.timeout = 180000

        xhr.upload.onprogress = event => {
            if (event.lengthComputable) {
                onProgress(event.loaded)
            }
        }

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                onProgress(blob.size)
                resolve()
            } else {
                reject(
                    new Error(
                        `DigitalOcean Spaces rechazó la parte (HTTP ${xhr.status}).`
                    )
                )
            }
        }

        xhr.onerror = () => reject(
            new Error(
                'Error de red al subir la parte. Comprueba la conexión y CORS.'
            )
        )

        xhr.ontimeout = () => reject(
            new Error('La subida de una parte agotó el tiempo de espera.')
        )

        xhr.onabort = () => reject(
            new Error('La subida fue interrumpida.')
        )

        xhr.send(blob)
    })
}

export function useGarantiaMultipart() {
    const service = FichaGarantiaService()

    async function subirVideo(
        slug: string,
        archivo: File,
        onProgress?: Progreso
    ): Promise<any> {
        if (!import.meta.client) {
            throw new Error('La subida de videos requiere un navegador.')
        }

        if (!archivo.size) {
            throw new Error('El archivo de video está vacío.')
        }

        const clave = claveSesion(slug, archivo)
        let sesion = leerSesion(clave)

        // Recuperar una sesión anterior, si existe.
        if (sesion) {
            try {
                const respuesta = await service.estadoMultipart(
                    slug,
                    sesion.sesionId
                )

                if (!respuesta.ok) {
                    throw new Error(respuesta.message)
                }

                if (respuesta.data.estado === 'completada') {
                    borrarSesion(clave)
                    onProgress?.(100)
                    return respuesta
                }

                if (
                    respuesta.data.estado !== 'iniciada' ||
                    respuesta.data.size_bytes !== archivo.size
                ) {
                    borrarSesion(clave)
                    sesion = null
                }
            } catch (error: any) {
                const status = error?.response?.status

                // Una sesión inexistente, vencida o inválida
                // puede sustituirse por una nueva.
                if ([404, 422].includes(status)) {
                    borrarSesion(clave)
                    sesion = null
                } else {
                    throw error
                }
            }
        }

        // Iniciar una sesión nueva si no existe otra válida.
        if (!sesion) {
            const respuesta = await service.iniciarMultipart(
                slug,
                archivo
            )

            if (!respuesta.ok) {
                throw new Error(
                    respuesta.message || 'No se pudo iniciar la subida.'
                )
            }

            sesion = {
                sesionId: respuesta.data.sesion_id,
                nombre: archivo.name,
                size: archivo.size,
                lastModified: archivo.lastModified,
                tipo: archivo.type,
                parteSize: respuesta.data.parte_size,
                expiresAt: respuesta.data.expires_at
            }

            guardarSesion(clave, sesion)
        }

        const sesionActual = sesion

        const estado = await service.estadoMultipart(
            slug,
            sesionActual.sesionId
        )

        if (!estado.ok) {
            throw new Error(
                estado.message || 'No se pudo consultar la subida.'
            )
        }

        if (estado.data.estado === 'completada') {
            borrarSesion(clave)
            onProgress?.(100)
            return estado
        }

        if (estado.data.estado !== 'iniciada') {
            throw new Error('La sesión Multipart no está activa.')
        }

        const parteSize = sesionActual.parteSize
        const totalPartes = Math.ceil(archivo.size / parteSize)

        const completadas = new Map<number, number>()

        for (const parte of estado.data.partes || []) {
            const numero = Number(parte.PartNumber)
            const inicio = (numero - 1) * parteSize
            const esperado = Math.min(
                parteSize,
                archivo.size - inicio
            )

            if (
                numero >= 1 &&
                numero <= totalPartes &&
                Number(parte.Size) === esperado
            ) {
                completadas.set(numero, esperado)
            }
        }

        let bytesConfirmados = Array.from(
            completadas.values()
        ).reduce((suma, bytes) => suma + bytes, 0)

        function actualizar(bytesEnCurso: number = 0) {
            const porcentaje = Math.min(
                99,
                Math.round(
                    ((bytesConfirmados + bytesEnCurso) * 100) /
                    archivo.size
                )
            )

            onProgress?.(porcentaje)
        }

        actualizar()

        // Una parte a la vez: menor consumo de memoria
        // y recuperación sencilla después de un fallo.
        for (let numero = 1; numero <= totalPartes; numero++) {
            if (completadas.has(numero)) continue

            const inicio = (numero - 1) * parteSize
            const fin = Math.min(inicio + parteSize, archivo.size)
            const blob = archivo.slice(inicio, fin)

            let subida = false
            let ultimoError: unknown = null

            for (
                let intento = 1;
                intento <= MAX_REINTENTOS;
                intento++
            ) {
                try {
                    // Generar una URL nueva en cada intento.
                    const firma = await service.firmarParteMultipart(
                        slug,
                        sesionActual.sesionId,
                        numero
                    )

                    if (!firma.ok || !firma.data?.url) {
                        throw new Error(
                            firma.message ||
                            'No se pudo firmar una parte del video.'
                        )
                    }

                    await subirParteDirecta(
                        firma.data.url,
                        blob,
                        bytes => actualizar(bytes)
                    )

                    subida = true
                    break
                } catch (error) {
                    ultimoError = error
                    actualizar(0)

                    if (intento < MAX_REINTENTOS) {
                        await pausa(ESPERA_BASE * intento)
                    }
                }
            }

            if (!subida) {
                throw new Error(
                    `Falló la parte ${numero} de ${totalPartes}. ` +
                    mensajeError(ultimoError)
                )
            }

            bytesConfirmados += blob.size
            completadas.set(numero, blob.size)
            actualizar()
        }

        // Laravel comprueba todas las partes en Spaces
        // y registra el archivo en MySQL.
        const resultado = await service.completarMultipart(
            slug,
            sesionActual.sesionId
        )

        if (!resultado.ok) {
            throw new Error(
                resultado.message ||
                'No se pudo confirmar el video.'
            )
        }

        borrarSesion(clave)
        onProgress?.(100)

        return resultado
    }

    return {
        subirVideo
    }
}
