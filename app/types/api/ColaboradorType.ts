import type { SucursalType } from "./SucursalType"

export type ColaboradorType = {
    id: number
    nombres: string
    apellidos: string
    codigo?: string | null
    identidad: string
    email?: string | null
    telefono?: string | null
    estado: ACtivoDesactivado
    foto_perfil?: string | null
    puesto_colaborador_id?: number
    sucursal_id: number
    datos_empresa_id?: number | null
    sucursal?: SucursalType
}

export enum ACtivoDesactivado{
    Desactivado, Activo
}
