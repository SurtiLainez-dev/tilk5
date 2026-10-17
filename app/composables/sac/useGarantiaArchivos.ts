
import {
    computed,
    ref,
    toValue,
    watch,
    type MaybeRefOrGetter
} from 'vue'

import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
import { useCompresionVideo } from '@/composables/sac/useCompresionVideo'
import { useGarantiaMultipart } from '@/composables/sac/useGarantiaMultipart'

export interface ArchivoGarantia {
    id: number
    ficha_garantia_id: number
    comentario_id: number | null
    nombre_original: string
    url: string
    url_temporal: string | null
    mime_type: string | null
    tipo: string | null
    size_bytes: number | null
    user_id: number | null
    is_publico: boolean | number
    created_at: string | null
    updated_at: string | null
}

export type EstadoSubida =
    | 'pendiente'
    | 'comprimiendo'
    | 'subiendo'
    | 'guardado'
    | 'error'

export interface ItemCola {
    id: number
    archivo: File
    estado: EstadoSubida
    porcentaje: number
    porcentajeCompresion: number
    porcentajeSubida: number
    error: string
    comprimido: boolean
    tamanoOriginal: number
    tamanoFinal: number | null
    archivoPreparado?: File
}

export function useGarantiaArchivos(
    slug: MaybeRefOrGetter<string>
) {
    const service = FichaGarantiaService()
    const { comprimirVideo } = useCompresionVideo()
    const { subirVideo } = useGarantiaMultipart()

    const archivos = ref<ArchivoGarantia[]>([])
    const cola = ref<ItemCola[]>([])

    const cargando = ref(false)
    const subiendo = ref(false)
    const abriendo = ref(false)
    const error = ref('')

    let siguienteId = 0

    const totalCola = computed(() => cola.value.length)

    const totalGuardados = computed(() =>
        cola.value.filter(
            item => item.estado === 'guardado'
        ).length
    )

    const totalErrores = computed(() =>
        cola.value.filter(
            item => item.estado === 'error'
        ).length
    )

    const totalPendientes = computed(() =>
        cola.value.filter(
            item => item.estado === 'pendiente'
        ).length
    )

    const totalSubiendo = computed(() =>
        cola.value.filter(
            item => item.estado === 'subiendo'
        ).length
    )

    const totalComprimiendo = computed(() =>
        cola.value.filter(
            item => item.estado === 'comprimiendo'
        ).length
    )

    const porcentajeGeneral = computed(() => {
        if (!cola.value.length) return 0

        const total = cola.value.reduce(
            (suma, item) => suma + item.porcentaje,
            0
        )

        return Math.round(total / cola.value.length)
    })

    const puedeGuardar = computed(() =>
        !subiendo.value && totalPendientes.value > 0
    )

    const puedeReintentar = computed(() =>
        !subiendo.value && totalErrores.value > 0
    )

    function obtenerError(e: any): string {
        return (
            e?.response?.data?.message ||
            e?.message ||
            'Ocurrió un error al procesar los documentos.'
        )
    }

    async function cargar() {
        const codigo = toValue(slug)
        if (!codigo) return

        cargando.value = true
        error.value = ''

        try {
            const respuesta =
                await service.getArchivosGarantia(codigo)

            if (!respuesta.ok) {
                throw new Error(
                    respuesta.message ||
                    'No se pudieron cargar los archivos.'
                )
            }

            archivos.value = respuesta.data || []
        } catch (e: any) {
            error.value = obtenerError(e)
        } finally {
            cargando.value = false
        }
    }

    function agregarACola(seleccion: File[]) {
        if (subiendo.value) return

        cola.value = seleccion.map(archivo => ({
            id: ++siguienteId,
            archivo,
            estado: 'pendiente' as EstadoSubida,
            porcentaje: 0,
            porcentajeCompresion: 0,
            porcentajeSubida: 0,
            error: '',
            comprimido: false,
            tamanoOriginal: archivo.size,
            tamanoFinal: null
        }))

        error.value = ''
    }

    function limpiarCola() {
        if (subiendo.value) return

        cola.value = []
        error.value = ''
    }

    function esVideo(archivo: File): boolean {
        const extension = archivo.name
            .split('.')
            .pop()
            ?.toLowerCase()

        return (
            archivo.type.startsWith('video/') ||
            ['mp4', 'mov', 'webm'].includes(extension || '')
        )
    }

    async function procesarCola(): Promise<boolean> {
        if (subiendo.value) return false
        if (!totalPendientes.value) return false

        const codigo = toValue(slug)

        if (!codigo) {
            error.value =
                'No se encontró el código de la garantía.'
            return false
        }

        subiendo.value = true
        error.value = ''

        try {
            for (const item of cola.value) {
                if (item.estado !== 'pendiente') continue

                item.error = ''
                item.porcentaje = 0
                item.porcentajeSubida = 0

                try {
                    let archivoParaSubir = item.archivo
                    const video = esVideo(item.archivo)

                    // =====================================
                    // COMPRESIÓN DE VIDEOS
                    // =====================================

                    if (video) {
                        const LIMITE_SIN_COMPRESION =
                            20 * 1024 * 1024

                        if (item.archivoPreparado) {
                            // Reintento: no volver a comprimir.
                            archivoParaSubir = item.archivoPreparado

                        } else if (
                            item.archivo.size <= LIMITE_SIN_COMPRESION
                        ) {
                            // Videos pequeños:
                            // subir directamente por Multipart.
                            archivoParaSubir = item.archivo
                            item.archivoPreparado = archivoParaSubir
                            item.comprimido = false

                        } else {
                            // Videos mayores de 20 MB:
                            // comprimir antes de subir.
                            item.estado = 'comprimiendo'

                            archivoParaSubir = await comprimirVideo(
                                item.archivo,
                                (porcentaje: number) => {
                                    item.porcentajeCompresion = Math.min(
                                        100,
                                        Math.max(0, porcentaje)
                                    )

                                    item.porcentaje = Math.round(
                                        item.porcentajeCompresion * 0.5
                                    )
                                }
                            )

                            item.archivoPreparado = archivoParaSubir
                            item.comprimido =
                                archivoParaSubir.size < item.archivo.size
                        }

                        item.tamanoFinal = archivoParaSubir.size
                        item.porcentajeCompresion = 100
                        item.porcentaje = 50
                    }

                    // =====================================
                    // SUBIDA
                    // =====================================

                    item.estado = 'subiendo'

                    const actualizarProgreso = (porcentaje: number) => {
                        item.porcentajeSubida = Math.min(
                            100,
                            Math.max(0, porcentaje)
                        )

                        item.porcentaje = video
                            ? Math.round(
                                50 + item.porcentajeSubida * 0.5
                            )
                            : item.porcentajeSubida
                    }

                    const respuesta = video
                        ? await subirVideo(
                            codigo,
                            archivoParaSubir,
                            actualizarProgreso
                        )
                        : await service.subirArchivosGarantia(
                            codigo,
                            archivoParaSubir,
                            actualizarProgreso
                        )

                    if (!respuesta.ok) {
                        throw new Error(
                            respuesta.message ||
                            'No se pudo guardar este archivo.'
                        )
                    }

                    item.estado = 'guardado'
                    item.porcentaje = 100
                    item.porcentajeSubida = 100
                    item.error = ''

                    if (item.tamanoFinal === null) {
                        item.tamanoFinal = archivoParaSubir.size
                    }

                    // Ya está guardado en S3; liberar referencia
                    // al archivo comprimido de esta cola.
                    item.archivoPreparado = undefined

                } catch (e: any) {
                    item.estado = 'error'
                    item.error = obtenerError(e)
                    item.porcentaje = 0
                }
            }

            await cargar()

            return (
                totalErrores.value === 0 &&
                totalPendientes.value === 0
            )

        } finally {
            subiendo.value = false
        }
    }

    async function reintentarFallidos(): Promise<boolean> {
        if (subiendo.value) return false

        const fallidos = cola.value.filter(
            item => item.estado === 'error'
        )

        if (!fallidos.length) return false

        for (const item of fallidos) {
            item.estado = 'pendiente'
            item.porcentaje = 0
            item.porcentajeSubida = 0
            item.porcentajeCompresion = 0
            item.error = ''
        }

        return procesarCola()
    }

    async function subir(
        seleccionados: File[]
    ): Promise<boolean> {
        if (!seleccionados.length || subiendo.value) {
            return false
        }

        agregarACola(seleccionados)
        return procesarCola()
    }

    async function obtenerDocumento(
        archivoId: number
    ): Promise<string | null> {
        abriendo.value = true
        error.value = ''

        try {
            const respuesta =
                await service.getDocumentoGarantia(
                    toValue(slug),
                    archivoId
                )

            if (!respuesta.ok || !respuesta.data?.url) {
                throw new Error(
                    respuesta.message ||
                    'No se pudo abrir el documento.'
                )
            }

            return respuesta.data.url

        } catch (e: any) {
            error.value = obtenerError(e)
            return null
        } finally {
            abriendo.value = false
        }
    }

    watch(
        () => toValue(slug),
        () => {
            if (!subiendo.value) {
                cola.value = []
            }

            cargar()
        },
        { immediate: true }
    )

    return {
        archivos,
        cola,
        cargando,
        subiendo,
        abriendo,
        error,
        totalCola,
        totalGuardados,
        totalErrores,
        totalPendientes,
        totalSubiendo,
        totalComprimiendo,
        porcentajeGeneral,
        puedeGuardar,
        puedeReintentar,
        cargar,
        subir,
        agregarACola,
        limpiarCola,
        procesarCola,
        reintentarFallidos,
        obtenerDocumento
    }
}
