import type {SucursalType} from "@/types/api/SucursalType";

export type ColaboradorType = {
    id?: number,
    nombres: string,
    apellidos: string,
    email: string,
    telefono: string,
    estado: ACtivoDesactivado,
    puesto_colaborador_id: number,
    sucursal_id: number,
    sucursal?: SucursalType,
    identidad: string,
    foto_perfil: string,
    codigo?: string | null
}

export enum ACtivoDesactivado{
    Desactivado, Activo
}
