export type SucursalType = {
    id: number
    nombre: string
    abreviatura: string
    ciudad_id: number
    cod: string
    direccion_completa: string
    email?: string | null
    telefono?: string | null

    isContable?: number | boolean | null
}
