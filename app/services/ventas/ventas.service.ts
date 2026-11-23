// @ts-ignore
import {VentasResponse} from "@apptypes/response/ventas/VentasResponse";
import {VentasRoutes} from "~/types/routes/ventas";
import {VentaResponse, VentasRespuestaCuentas, VentasRespuestaError} from "@apptypes/response/ventas/VentasReponse";

export const VentasService = ()=>{
    const { $api } = useNuxtApp();
    const { $api2 } = useNuxtApp()
    const getVentas = async ():Promise<VentasResponse[]> => {
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas);

        return data;
    }

    const getVentasMora = async ():Promise<VentasResponse[]> =>{
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas+'/mora');

        return data;
    }

    const getVentasSearch = async (search:string):Promise<VentasResponse[]> =>{
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas+'/search',{
            params:{
                search
            }
        });

        return data;
    }

    const getVenta = async (id:string, token:string):Promise<VentaResponse>=>{
        // @ts-ignore
        const {data} = await $api.get<VentaResponse>(VentasRoutes.venta_id(id),{
            params:{
                token
            }
        })

        return data;
    }

    const cerrarPapeleoVenta = async (
        venta: string,
        formData: FormData
    ) => {
        try {
            const { data } = await $api.post(
                VentasRoutes.venta_papeleo,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            )

            return data
        } catch (error: any) {
            throw error
        }
    }

    const actualizarContratoVenta = async (cod: string, formData: FormData): Promise<any> => {
        try {
            // @ts-ignore
            const response = await $api.post(
                `venta/${encodeURIComponent(cod)}/contrato-update`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            )

            return response.data
        } catch (error: any) {
            throw error
        }
    }

    const procesarSalidaInventario = async (slug: string) => {
        // @ts-ignore
        const response = await $api.post(
            `facturacion/ventas/${encodeURIComponent(slug)}/salida-inventario`
        )

        return response.data
    }

    const facturarVenta = async (slug: string) => {
        if (!slug) {
            throw new Error(
                "No se recibió el identificador de la venta."
            )
        }

        const url = `facturacion/ventas/${encodeURIComponent(slug)}/facturar_venta`

        // @ts-ignore
        const { data } = await $api.post(url)

        return data
    }

    async function obtenerCuentasActivas(clienteSlug: string): Promise<VentasRespuestaCuentas> {

        const slug = clienteSlug.trim()
        if (!slug) {

            throw new Error(
                'Selecciona un cliente primero.',
            )
        }
        const ruta = VentasRoutes.ventas_x_cliente_activas(slug)

        const { data } = await $api2.get<VentasRespuestaCuentas>(ruta)

        if (!data?.success || !Array.isArray(data.data)) {
            throw new Error(
                data?.message ||
                'No fue posible consultar las cuentas del cliente.',
            )
        }

        return data

    }

    function obtenerMensajeError(error: unknown,): string {
        const axiosError = error as AxiosError<VentasRespuestaError>
        const respuesta = axiosError.response?.data

        const mensaje = Array.isArray(respuesta?.message) ? respuesta.message.join(', ') : respuesta?.message || respuesta?.msg || respuesta?.error
        if (mensaje) return mensaje

        switch (axiosError.response?.status) {
            case 401:
                return 'Tu sesión ha expirado.'
            case 403:
                return 'No tienes permisos para consultar las cuentas.'
            case 404:
                return 'No se encontró el cliente o el recurso solicitado.'
        }
        if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
            return 'El servidor tardó demasiado en responder.'
        }
        if (error instanceof Error) {
            return error.message
        }
        return 'No fue posible consultar las cuentas.'
    }

    return{
        getVentas,
        getVentasMora,
        getVentasSearch,
        cerrarPapeleoVenta,
        getVenta,
        actualizarContratoVenta,
        procesarSalidaInventario,
        facturarVenta,
        obtenerMensajeError,
        obtenerCuentasActivas
    }
}
