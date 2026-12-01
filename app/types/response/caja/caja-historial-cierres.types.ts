export interface CajaHistorialCierre {
    fecha: string;

    caja: {
        slug: string;
        codigo: string;
        numero: string | number;
    };

    sucursal: string;
    usuario: string;

    revisado: boolean;
    tiene_documento: boolean;
    liquidado: boolean;

    total_acumulado_h: string;
    total_acumulado: string;
}

export interface CajaHistorialCierreComentario {
    comentario: string;
    usuario: string;
    falta_grave: boolean;
    revision: boolean;
    created_at: string | null;
}

export interface CajaHistorialCierreIngreso {
    id: string;
    tipo_documento: number;
    referencia: string | null;
    total: number | string;
    forma_pago: string | null;
    recibo: string | null;
    factura: string | null;
    tiene_adjunto: number;
}

export interface CajaHistorialCierreDetalle extends CajaHistorialCierre {
    total: string;
    ingreso: string;
    egreso: string;
    efectivo: string;
    efectivo_declarado: string;
    descuadre: string;

    observacion: string | null;
    comentario_revision: string | null;

    created_at: string | null;
    updated_at: string | null;

    comentarios: CajaHistorialCierreComentario[];
    ingresos?: CajaHistorialCierreIngreso[];
}

export interface CajaHistorialCierresListado {
    desde: string;
    hasta: string;
    cantidad: number;
    cierres: CajaHistorialCierre[];
}

export interface CajaHistorialCierresRespuesta<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface CajaHistorialCierreDocumento {
    path: string;
}

export interface CajaHistorialCierreUrlFirmada {
    url: string;
    expiresIn: number;
}