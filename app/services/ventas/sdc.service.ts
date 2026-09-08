import { useUiStore } from '~/store/ui'
import {VentasRoutes} from "@apptypes/routes/ventas";
import {DocumentosRoutes} from "@apptypes/routes/documentos";
import {useAuthStore} from "~/store/auth.store";
import {SdcResponse} from "@apptypes/response/ventas/SdcResponse";

export type CrearSolicitudCreditoPayload = {
    cliente_id: number
    carrito_compra_id: number
    carrito_slug?: string | null
    limite_credito_id?: number | null
    limite_credito_snapshot?: Record<string, any> | null

    fecha_primera_cuota: string
    frecuencia_pago: string

    planes: any[]
    cuotas: any[]
    referencias: any[]
    terminos: any

    firma_archivo?: string | null
}

export type SdcPendienteType = {
    id: number
    codigo: string
    estado_revision: string
    total_credito: number
    fecha_creacion: string | null

    cliente: {
        id: number | null
        identidad: string | null
        nombre: string
    }

    vendedor: {
        id: number | null
        nombre: string
    }

    sucursal: {
        id: number | null
        nombre: string
    }
}

export type SdcPendientesResponseType = {
    status: boolean
    total: number
    data: SdcPendienteType[]
}

export const SdcV2Service = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()


    const obtenerSdcPendientes = async (): Promise<SdcPendientesResponseType> => {
        try {
            // @ts-ignore
            const response = await $api.get(VentasRoutes.sdc+'/pendientes')
            return response.data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message ?? 'No se pudieron cargar las solicitudes pendientes.',
                'error'
            )

            throw error
        }
    }
    const crearSolicitudCredito = async (payload: CrearSolicitudCreditoPayload) => {
        // @ts-ignore
        const response = await $api.post(VentasRoutes.sdc, payload)

        return response.data
    }
    const obtenerSdcPorCodigo = async (codigo: string): Promise<SdcDetalleResponse> => {
        try {
            // @ts-ignore
            const response = await $api.get(`${VentasRoutes.sdc}/${encodeURIComponent(codigo)}`)
            return response.data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message ?? 'No se pudo cargar la solicitud de crédito.',
                'error'
            )

            throw error
        }
    }
    const guardarDecisionSdc = async (codigo: string, payload: any) => {
        try {
            // @ts-ignore
            const response = await $api.post(
                `${VentasRoutes.sdc}/${encodeURIComponent(codigo)}/decision`,
                payload
            )

            return response.data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message ?? 'No se pudo guardar la decisión.',
                'error'
            )

            throw error
        }
    }
    const agregarComentarioSdc = async (codigo: string, payload: { comentario: string,visible_vendedor?: boolean }) => {
        try {
            // @ts-ignore
            const response = await $api.post(`${VentasRoutes.sdc}/${encodeURIComponent(codigo)}/comentarios`, payload)

            return response.data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message ??
                'No se pudo agregar el comentario.',
                'error'
            )

            throw error
        }
    }
    const printSdc = async (token:string, codigo:string)=>{
        const params = {usuario:useAuthStore().usuario,token}
        // @ts-ignore
        let ruta = $api.defaults.baseURL+DocumentosRoutes.pdf_sdc(params, codigo);
        window.open(ruta, "_blank", "noopener,noreferrer");
    }
    const reenviarRevision = async (codigo: string, comentario = "SDC reenviada de parte de ventas a revisión.") => {
        // @ts-ignore
        const response = await $api.post(
            `${VentasRoutes.sdc}/${encodeURIComponent(codigo)}/reenviar-decision`,
            {
                comentario
            }
        )

        return response.data
    }
    const cargarSdcToVenta = async (id_cliente: string, id_sdc: string, token:string):Promise<SdcResponse> =>{
        // @ts-ignore
        const {data} = await $api.get(`${VentasRoutes.sdc}/${encodeURIComponent(id_sdc)}/cliente/${id_cliente}`,{
            params: {
                token
            }
        })

        console.log(data.data)
        return data.data;
    }
    const generarVentaSdc = async (
        codigo: string,
        cliente: string,
        formData: FormData
    ): Promise<any> => {

        // @ts-ignore
        const { data } = await $api.post(
            `${VentasRoutes.sdc}/venta/${encodeURIComponent(codigo)}/cliente/${encodeURIComponent(cliente)}`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            }
        )

        return data
    }

    const guardarDocumentoFirmado = async (formData: FormData, cod: string): Promise<any> => {
        try {
            // @ts-ignore
            const response = await $api.post(
                `${VentasRoutes.sdc}/${cod}/subir_pdf`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            )

            return response.data

        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message ??
                error?.response?.data?.mensaje ??
                'No se pudo guardar el documento firmado.',
                'error'
            )

            throw error
        }
    }

    const abrirDocumentoFirmado = async ()=>{

    }

    const generarSerieGenerica = async (
        articuloId: number | string
    ): Promise<any> => {

        try {

            // @ts-ignore
            const response = await $api.post(
                `${VentasRoutes.sdc}/generar_serie_generica`,
                {
                    articulo_id: articuloId
                }
            )

            return response.data

        } catch (error: any) {

            useUi.notify(
                error?.response?.data?.message ??
                error?.response?.data?.mensaje ??
                'No se pudo generar la serie.',
                'error'
            )

            throw error
        }
    }


    return {
        crearSolicitudCredito,
        obtenerSdcPendientes,
        obtenerSdcPorCodigo,
        guardarDecisionSdc,
        agregarComentarioSdc,
        reenviarRevision,
        cargarSdcToVenta,
        printSdc,
        generarVentaSdc,
        guardarDocumentoFirmado,
        abrirDocumentoFirmado,
        generarSerieGenerica
    }
}


export type SdcDetalleResponse = {
    status: boolean
    data: {
        sdc: any
        cliente: any
        vendedor: any
        sucursal: any
        limite_credito_actual: any
        limite_credito_snapshot: any
        referencias: any[]
        direcciones: any[]
        documentos: any[]
        planes: any[]
        cuotas: any[]
        comentarios: any[]
        alertas: any[]
    }
}
