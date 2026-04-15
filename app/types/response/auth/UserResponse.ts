export type UserResponse = {

}

export type User = {
    id: number,
    usuario: string,
    colaborador_id?: number | null,
    email: string,
    email_verified_at: string | null,
    password?: string,
    tipo_usuario_id: number,
    estado: 0 | 1,
    datos_empresa_id: number,
    created_at: string,
    updated_at: string,
    mini_token: string,
    password_email?: string | null,
    user_email?: string | null,
    cliente_id?: number | null,
    cod_verificacion?: string | null
}
