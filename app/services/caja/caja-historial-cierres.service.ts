import { CajaService } from '~/services/caja/caja.service';
import type {
    CajaHistorialCierreDetalle,
    CajaHistorialCierreIngreso,
    CajaHistorialCierresListado,
    CajaHistorialCierresRespuesta,
    CajaHistorialCierreDocumento,
    CajaHistorialCierreUrlFirmada
} from "@apptypes/response/caja/caja-historial-cierres.types";

export const CajaHistorialCierresService = () => {
    const { $api2 } = useNuxtApp();
    const cajaService = CajaService();

    const rutas = {
        listado: '/caja/historial-cierres',
        detalle: (fecha: string) => `/caja/historial-cierres/${encodeURIComponent(fecha)}`,
        documento: (fecha: string) => `/caja/historial-cierres/${encodeURIComponent(fecha)}/documento`,
        imprimir: (fecha: string) => `/caja/cierres/imprimir/${encodeURIComponent(fecha)}`,
        cargar: (fecha: string) => `/caja/cierres/documento/${encodeURIComponent(fecha)}`,
        urlFirmada: '/documentos/url-firmada',
    };

    const validarFecha = (fecha: string) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            throw new Error('La fecha del cierre no es válida.');
        }

        const valor = new Date(`${fecha}T00:00:00.000Z`);

        if (Number.isNaN(valor.getTime()) || valor.toISOString().slice(0, 10) !== fecha) {
            throw new Error('La fecha del cierre no es válida.');
        }
    };

    // ==========================================
    // LISTADO
    // ==========================================

    const listar = async (): Promise<CajaHistorialCierresListado> => {
        const respuesta = await $api2.get<CajaHistorialCierresRespuesta<CajaHistorialCierresListado>>(
            rutas.listado,
            { headers: cajaService.headersSesionCaja() },
        );

        if (!respuesta.data.success || !respuesta.data.data) {
            throw new Error(respuesta.data.message || 'No se pudieron consultar los cierres.');
        }

        return respuesta.data.data;
    };

    // ==========================================
    // DETALLE
    // ==========================================

    const obtenerDetalle = async (fecha: string): Promise<CajaHistorialCierreDetalle> => {
        validarFecha(fecha);

        const respuesta = await $api2.get<CajaHistorialCierresRespuesta<CajaHistorialCierreDetalle>>(
            rutas.detalle(fecha),
            { headers: cajaService.headersSesionCaja() },
        );

        if (!respuesta.data.success || !respuesta.data.data) {
            throw new Error(respuesta.data.message || 'No se pudieron consultar los detalles.');
        }

        return respuesta.data.data;
    };

    // ==========================================
    // VALIDAR PDF
    // ==========================================

    const validarPdf = async (archivo: Blob) => {
        if (!(archivo instanceof Blob) || archivo.size === 0) {
            throw new Error('El documento está vacío.');
        }

        const encabezado = await archivo.slice(0, 5).text();

        if (encabezado !== '%PDF-') {
            throw new Error('El documento no es un PDF válido.');
        }
    };

    // ==========================================
    // GENERAR PDF DEL ARQUEO
    // ==========================================

    const generarPdf = async (fecha: string): Promise<Blob> => {
        validarFecha(fecha);

        const respuesta = await $api2.get(rutas.imprimir(fecha), {
            headers: {
                ...cajaService.headersSesionCaja(),
                Accept: 'application/pdf',
            },
            responseType: 'blob',
            timeout: 60000,
        });

        const archivo = respuesta.data as Blob;

        await validarPdf(archivo);

        return archivo;
    };

    const abrirVentana = () => {
        const ventana = window.open('', '_blank');

        if (!ventana) {
            throw new Error('El navegador bloqueó la apertura del documento.');
        }

        ventana.opener = null;
        ventana.document.title = 'Tilk Cloud';
        ventana.document.body.textContent = 'Preparando documento, por favor espere...';

        return ventana;
    };

    const imprimir = async (fecha: string) => {
        const ventana = abrirVentana();

        try {
            const archivo = await generarPdf(fecha);
            const url = URL.createObjectURL(archivo);

            ventana.location.replace(url);

            window.setTimeout(() => URL.revokeObjectURL(url), 300000);
        } catch (error) {
            ventana.close();
            throw error;
        }
    };

    // ==========================================
    // VISUALIZAR DOCUMENTO FIRMADO
    // ==========================================

    const obtenerUrlDocumento = async (fecha: string): Promise<string> => {
        validarFecha(fecha);

        const documento = await $api2.get<CajaHistorialCierresRespuesta<CajaHistorialCierreDocumento>>(
            rutas.documento(fecha),
            { headers: cajaService.headersSesionCaja() },
        );

        const path = documento.data.data?.path;

        if (!documento.data.success || !path) {
            throw new Error('El cierre no tiene un documento firmado.');
        }

        const respuesta = await $api2.post<CajaHistorialCierresRespuesta<CajaHistorialCierreUrlFirmada>>(
            rutas.urlFirmada,
            { path },
            { headers: cajaService.headersSesionCaja() },
        );

        const url = respuesta.data.data?.url;

        if (!respuesta.data.success || !url) {
            throw new Error('No se pudo obtener la URL del documento.');
        }

        return url;
    };

    const verDocumento = async (fecha: string) => {
        const ventana = abrirVentana();

        try {
            const url = await obtenerUrlDocumento(fecha);
            ventana.location.replace(url);
        } catch (error) {
            ventana.close();
            throw error;
        }
    };

    // ==========================================
    // URL FIRMADA DEL COMPROBANTE DE EGRESO
    // ==========================================

    const obtenerUrlComprobanteEgreso = async (path: string): Promise<string> => {
        const archivo = String(path ?? '').trim();

        if (!archivo || !archivo.toLowerCase().endsWith('.pdf')) {
            throw new Error('El egreso no tiene un comprobante PDF válido.');
        }

        const respuesta = await $api2.post<CajaHistorialCierresRespuesta<CajaHistorialCierreUrlFirmada>>(
            rutas.urlFirmada,
            { path: archivo },
            { headers: cajaService.headersSesionCaja() },
        );

        const url = respuesta.data.data?.url;

        if (!respuesta.data.success || !url) {
            throw new Error('No se pudo obtener la URL del comprobante del egreso.');
        }

        return url;
    };

    // ==========================================
    // VISUALIZAR COMPROBANTE DE EGRESO
    // ==========================================

    const verComprobanteEgreso = async (path: string) => {
        const ventana = abrirVentana();

        try {
            const url = await obtenerUrlComprobanteEgreso(path);
            ventana.location.replace(url);
        } catch (error) {
            ventana.close();
            throw error;
        }
    };

    // ==========================================
    // CARGAR DOCUMENTO FIRMADO
    // ==========================================

    const verIngreso = async (fecha: string, ingreso: CajaHistorialCierreIngreso, tipo: 'factura' | 'recibo' | 'adjunto') => {
        validarFecha(fecha);
        const ventana = abrirVentana();
        try {
            if (tipo === 'adjunto') {
                const { data } = await $api2.get<{ url: string }>(
                    rutas.detalle(fecha) + '/ingresos/' + encodeURIComponent(ingreso.id) + '/adjunto',
                    { headers: cajaService.headersSesionCaja() },
                );
                ventana.location.replace(data.url);
                return;
            }
            const codigo = ingreso[tipo];
            if (!codigo) throw new Error('El ingreso no tiene ese documento.');
            const { data } = await $api2.get<Blob>(
                '/documentos/' + tipo + '/' + encodeURIComponent(codigo) + '/pdf',
                { responseType: 'blob', timeout: 60000 },
            );
            await validarPdf(data);
            const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
            ventana.location.replace(url);
            window.setTimeout(() => URL.revokeObjectURL(url), 300000);
        } catch (error) {
            ventana.close();
            throw error;
        }
    };

    const cargarDocumento = async (fecha: string, archivo: File) => {
        validarFecha(fecha);

        if (!(archivo instanceof File)) {
            throw new Error('Debes seleccionar un documento.');
        }

        if (archivo.size > 15 * 1024 * 1024) {
            throw new Error('El documento no puede superar los 15 MB.');
        }

        await validarPdf(archivo);

        const formulario = new FormData();

        formulario.append('archivo', archivo, archivo.name);

        const respuesta = await $api2.post(rutas.cargar(fecha), formulario, {
            headers: {
                ...cajaService.headersSesionCaja(),
                'Content-Type': 'multipart/form-data',
            },
            timeout: 120000,
        });

        if (!respuesta.data?.success) {
            throw new Error(respuesta.data?.message || 'No se pudo cargar el documento.');
        }

        return respuesta.data;
    };

    // ==========================================
    // MANEJO DE ERRORES
    // ==========================================

    const obtenerMensajeError = async (error: any): Promise<string> => {
        let datos = error?.response?.data;

        if (datos instanceof Blob) {
            try {
                datos = JSON.parse(await datos.text());
            } catch {
                datos = null;
            }
        }

        if (Array.isArray(datos?.message)) {
            return datos.message.join(' ');
        }

        return datos?.message || error?.message || 'Ocurrió un error inesperado.';
    };

    return {
        listar,
        obtenerDetalle,
        generarPdf,
        imprimir,
        obtenerUrlDocumento,
        verDocumento,
        verIngreso,
        obtenerUrlComprobanteEgreso,
        verComprobanteEgreso,
        cargarDocumento,
        obtenerMensajeError,
    };
};