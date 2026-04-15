import type {UserType} from "@/types/api/UserType";

export type DirectricesImpresionType = {
    sucursal_id: number,
    contador_inicial: string,
    contador_final: string,
    codigo_post_contador: string,
    fecha_emision: string,
    fecha_final: string,
    estado: 0 | 1,
    cai: string | null,
    tipo: TipoDirectrizImpresion,
    user_id: number,
    inicio_contador: string,
    contador_actual: number,
    created_at: string,
    updated_at: string
    User?: UserType
}

export enum TipoDirectrizImpresion  {
    Recibo = 1,
    'Factura de Contado' = 2,
    'Factura de Credito'= 3,
    'Documentos de Articulos de Reingreso'
}
