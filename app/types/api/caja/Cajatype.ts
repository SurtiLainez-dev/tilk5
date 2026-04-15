export type CajaType = {
    sucursal_id: number,
    user_id: number,
    codigo: string,
    num_caja: number,
    estado_cierre: 0 | 1,
    total: number,
    created_at: string,
    updated_at: string,
    registros?: [] | null,
    resumen?: [] | null,
    hora_inicio?:string | null,
    hora_cierre?:string | null,
    estado?: 0 | 1 | null,
    activa: 0 | 1,
    is_conta: 0 | 1,
    saldo_acumulado: number
}
