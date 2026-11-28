import type {
    CatalogoListadoRespuesta,
    CatalogoDetalleRespuesta,
    CatalogoHijasRespuesta,
    CatalogoErrorRespuesta,
} from '@apptypes/response/contabilidad/catalogo-contable.types';

export const CatalogoContableService = () => {

    const { $api2 } = useNuxtApp();
    const base = '/contabilidad/catalogo';

    const obtenerRaices = async (): Promise<CatalogoListadoRespuesta> => {
        const { data } = await $api2.get<CatalogoListadoRespuesta>(base);
        return data;
    };

    const obtenerCuenta = async (slug: string): Promise<CatalogoDetalleRespuesta> => {
        const { data } = await $api2.get<CatalogoDetalleRespuesta>(`${base}/${encodeURIComponent(slug)}`);
        return data;
    };

    const obtenerHijas = async (slug: string): Promise<CatalogoHijasRespuesta> => {
        const { data } = await $api2.get<CatalogoHijasRespuesta>(`${base}/${encodeURIComponent(slug)}/hijas`);
        return data;
    };

    const buscar = async (buscar: string, limite = 50, signal?: AbortSignal): Promise<CatalogoListadoRespuesta> => {
        const { data } = await $api2.get<CatalogoListadoRespuesta>(`${base}/buscar`, {
            params: { buscar, limite },
            signal,
        });
        return data;
    };

    const obtenerMensajeError = (error: unknown): string => {

        const err = error as {
            response?: {
                status?: number;
                data?: CatalogoErrorRespuesta;
            };
            message?: string;
        };

        const mensaje = err?.response?.data?.message;

        if (Array.isArray(mensaje)) return mensaje.join('. ');
        if (typeof mensaje === 'string') return mensaje;

        if (err?.response?.status === 401) return 'La sesión ha expirado.';
        if (err?.response?.status === 403) return 'No tienes permisos para consultar el catálogo contable.';

        return 'No se pudo completar la consulta del catálogo contable.';
    };

    return {
        obtenerRaices,
        obtenerCuenta,
        obtenerHijas,
        buscar,
        obtenerMensajeError,
    };

};