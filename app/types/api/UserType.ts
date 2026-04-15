import type { ColaboradorType } from "./ColaboradorType"

export type UserType = {
    id: number
    usuario: string
    email: string
    colaborador_id?: number | null
    cliente_id?: number | null
    datos_empresa_id?: number | null
    tipo_usuario_id?: number
    estado?: number
    user_email?: string
    colaborador?: ColaboradorType
}

export type GrupoUsuarioType = {
    id?: number,
    nombre: string,
    descripcion: string
    integrantes: GrupoIntegrantesType[]
}
export type GrupoIntegrantesType = {
    id?: number,
    user_id?: number,
    grupo_usuario_id?: number,
    estado?: number,
    user: UserType
    grupo: GrupoUsuarioType
}
