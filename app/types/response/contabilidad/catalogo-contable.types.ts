export type ClaseCuentaContable =
    | 'ACTIVO'
    | 'PASIVO'
    | 'PATRIMONIO'
    | 'INGRESO'
    | 'COSTO'
    | 'GASTO';

export type NaturalezaCuentaContable =
    | 'DEUDORA'
    | 'ACREEDORA';

export interface CuentaContable {
    slug: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    clase: ClaseCuentaContable;
    naturaleza: NaturalezaCuentaContable;
    nivel: number;
    permite_movimiento: boolean;
    activa: boolean;
    padre_slug: string | null;
    cantidad_hijas: number;
    tiene_hijas: boolean;
}

export interface CatalogoListadoRespuesta {
    cuentas: CuentaContable[];
    total: number;
}

export interface CatalogoDetalleRespuesta {
    cuenta: CuentaContable;
}

export interface CatalogoHijasRespuesta {
    padre: CuentaContable;
    cuentas: CuentaContable[];
    total: number;
}

export interface CatalogoCuentaNodo extends CuentaContable {
    hijas: CatalogoCuentaNodo[];
    expandida: boolean;
    cargando: boolean;
    cargada: boolean;
    error: string | null;
}

export interface CatalogoErrorRespuesta {
    statusCode?: number;
    message?: string | string[];
    error?: string;
}