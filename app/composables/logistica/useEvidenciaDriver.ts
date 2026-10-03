import { ref } from 'vue'

import type {
    EtapaEvidencia
} from '~/composables/logistica/useLogisticaDriver'


export type TipoEvidencia =
    | 'FOTO'
    | 'VIDEO'

export type EstadoArchivoUpload =
    | 'PENDIENTE'
    | 'SUBIENDO'
    | 'GUARDADO'
    | 'ERROR'


export interface EvidenciaServidor {
    id: number
    remision_articulo_id: number

    etapa: EtapaEvidencia
    tipo_archivo: TipoEvidencia

    nombre: string | null

    ruta: string
    url: string | null

    created_at?: string | null
}


export interface ArchivoUpload {
    id: string

    file: File

    nombre: string
    tipo: TipoEvidencia

    progreso: number

    estado: EstadoArchivoUpload

    error: string | null

    evidencia: EvidenciaServidor | null
}


interface EvidenciasResponse {
    ok: boolean

    total: number
    fotos: number
    videos: number

    data: EvidenciaServidor[]
}


interface EvidenciaUploadResponse {
    ok: boolean

    message?: string

    data: EvidenciaServidor
}


export const useEvidenciaDriver = () => {

    const { $api } = useNuxtApp()


    /*
    |--------------------------------------------------------------------------
    | STATE
    |--------------------------------------------------------------------------
    */

    const subiendo =
        ref(false)

    const cargandoEvidencias =
        ref(false)


    /*
    |--------------------------------------------------------------------------
    | DETERMINAR TIPO
    |--------------------------------------------------------------------------
    */

    const determinarTipo = (
        file: File
    ): TipoEvidencia | null => {

        if (
            file.type &&
            file.type.startsWith('image/')
        ) {
            return 'FOTO'
        }

        if (
            file.type &&
            file.type.startsWith('video/')
        ) {
            return 'VIDEO'
        }

        return null
    }


    /*
    |--------------------------------------------------------------------------
    | CREAR ID LOCAL
    |--------------------------------------------------------------------------
    */

    const crearId = () => {

        return (
            Date.now().toString() +
            '-' +
            Math.random()
                .toString(36)
                .substring(2, 10)
        )
    }


    /*
    |--------------------------------------------------------------------------
    | FILES -> COLA
    |--------------------------------------------------------------------------
    */

    const crearArchivos = (
        files: FileList | File[]
    ): ArchivoUpload[] => {

        const resultado:
            ArchivoUpload[] = []

        Array
            .from(files)
            .forEach(file => {

                const tipo =
                    determinarTipo(file)

                if (!tipo) {
                    return
                }

                resultado.push({
                    id:
                        crearId(),

                    file,

                    nombre:
                    file.name,

                    tipo,

                    progreso:
                        0,

                    estado:
                        'PENDIENTE',

                    error:
                        null,

                    evidencia:
                        null
                })
            })

        return resultado
    }


    /*
    |--------------------------------------------------------------------------
    | SUBIR UN ARCHIVO
    |--------------------------------------------------------------------------
    |
    | Se envía UN archivo por petición.
    |
    |--------------------------------------------------------------------------
    */

    const subirArchivo = async (
        ordenId: number,
        remisionId: number,
        etapa: EtapaEvidencia,
        archivo: ArchivoUpload
    ): Promise<boolean> => {

        /*
         * Validamos que realmente
         * tengamos un File.
         */

        if (
            !archivo.file ||
            !(archivo.file instanceof File)
        ) {

            archivo.estado =
                'ERROR'

            archivo.error =
                'El archivo seleccionado no es válido.'

            return false
        }


        archivo.estado =
            'SUBIENDO'

        archivo.progreso =
            0

        archivo.error =
            null


        /*
         * FORM DATA
         */

        const formData =
            new FormData()


        /*
         * Archivo binario.
         */

        formData.append(
            'archivo',
            archivo.file,
            archivo.file.name
        )


        /*
         * Etapa.
         */

        formData.append(
            'etapa',
            etapa
        )


        /*
         * Debug.
         *
         * Esto permite confirmar que
         * realmente estamos enviando File.
         */

        console.log(
            'ARCHIVO:',
            archivo.file
        )

        console.log(
            'ES FILE:',
            archivo.file instanceof File
        )

        console.log(
            'NOMBRE:',
            archivo.file.name
        )

        console.log(
            'TIPO:',
            archivo.file.type
        )

        console.log(
            'TAMAÑO:',
            archivo.file.size
        )


        try {

            const response =
                await $api.post<EvidenciaUploadResponse>(
                    `logistica/driver/ordenes-entrega/${ordenId}/articulos/${remisionId}/evidencias`,

                    formData,

                    {
                        /*
                         * IMPORTANTE:
                         *
                         * Forzamos multipart/form-data
                         * para esta petición.
                         */

                        headers: {
                            'Content-Type':
                                'multipart/form-data'
                        },


                        /*
                         * Evitamos que Axios o una
                         * configuración global convierta
                         * FormData a JSON.
                         */

                        transformRequest: [
                            (
                                data: any
                            ) => {

                                return data
                            }
                        ],


                        /*
                         * PROGRESO
                         */

                        onUploadProgress: (
                            event: any
                        ) => {

                            if (
                                !event.total
                            ) {
                                return
                            }

                            const porcentaje =
                                Math.round(
                                    (
                                        event.loaded *
                                        100
                                    ) /
                                    event.total
                                )

                            archivo.progreso =
                                Math.min(
                                    porcentaje,
                                    100
                                )
                        }
                    }
                )


            /*
             * GUARDADO
             */

            archivo.progreso =
                100

            archivo.estado =
                'GUARDADO'

            archivo.evidencia =
                response.data.data


            return true

        } catch (e: any) {

            console.error(
                'Error subiendo evidencia:',
                e
            )


            archivo.estado =
                'ERROR'

            archivo.progreso =
                0


            /*
             * Errores de validación Laravel.
             */

            const errorArchivo =
                e?.response?.data?.errors
                    ?.archivo?.[0]


            const errorEtapa =
                e?.response?.data?.errors
                    ?.etapa?.[0]


            archivo.error =
                errorArchivo ||
                errorEtapa ||
                e?.response?.data?.message ||
                'No se pudo guardar el archivo.'


            return false
        }
    }


    /*
    |--------------------------------------------------------------------------
    | SUBIR COLA
    |--------------------------------------------------------------------------
    |
    | Los archivos se mandan UNO POR UNO.
    |
    | NO usamos Promise.all().
    |
    |--------------------------------------------------------------------------
    */

    const subirCola = async (
        ordenId: number,
        remisionId: number,
        etapa: EtapaEvidencia,
        archivos: ArchivoUpload[]
    ) => {

        if (
            subiendo.value
        ) {
            return
        }


        subiendo.value =
            true


        try {

            for (
                const archivo
                of archivos
                ) {

                /*
                 * Si ya está guardado
                 * no lo volvemos a subir.
                 */

                if (
                    archivo.estado ===
                    'GUARDADO'
                ) {
                    continue
                }


                /*
                 * Esperamos que termine
                 * antes de mandar el siguiente.
                 */

                await subirArchivo(
                    ordenId,
                    remisionId,
                    etapa,
                    archivo
                )
            }

        } finally {

            subiendo.value =
                false
        }
    }


    /*
    |--------------------------------------------------------------------------
    | REINTENTAR UN ARCHIVO
    |--------------------------------------------------------------------------
    */

    const reintentarArchivo = async (
        ordenId: number,
        remisionId: number,
        etapa: EtapaEvidencia,
        archivo: ArchivoUpload
    ) => {

        return await subirArchivo(
            ordenId,
            remisionId,
            etapa,
            archivo
        )
    }


    /*
    |--------------------------------------------------------------------------
    | CONSULTAR EVIDENCIAS
    |--------------------------------------------------------------------------
    */

    const cargarEvidencias = async (
        ordenId: number,
        remisionId: number,
        etapa: EtapaEvidencia
    ): Promise<EvidenciasResponse> => {

        cargandoEvidencias.value =
            true


        try {

            const response =
                await $api.get<EvidenciasResponse>(
                    `logistica/driver/ordenes-entrega/${ordenId}/articulos/${remisionId}/evidencias`,
                    {
                        params: {
                            etapa
                        }
                    }
                )


            return response.data

        } finally {

            cargandoEvidencias.value =
                false
        }
    }


    /*
    |--------------------------------------------------------------------------
    | RETURN
    |--------------------------------------------------------------------------
    */

    return {
        subiendo,

        cargandoEvidencias,

        crearArchivos,

        subirArchivo,

        subirCola,

        reintentarArchivo,

        cargarEvidencias
    }
}
