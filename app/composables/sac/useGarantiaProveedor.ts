
export interface EnlaceProveedor {
    id: number
    proveedor_id: number
    creado_por?: number
    created_at?: string
    expires_at: string
    revocado_at?: string | null
    ultimo_acceso_at?: string | null
    vigente?: boolean
}

export interface EnlaceProveedorGenerado {
    id: number
    proveedor_id: number
    url: string
    pin: string
    expires_at: string
}

export interface AccesoProveedor {
    id: number
    ip_address: string
    user_agent?: string | null
    dispositivo?: string | null
    navegador?: string | null
    sistema_operativo?: string | null
    resultado: string
    accion: string
    created_at: string
}

interface ApiResponse<T> {
    ok: boolean
    message?: string
    data: T
}

export function useGarantiaProveedor() {
    const { $api } = useNuxtApp()

    const base = (slug: string): string =>
        `sac/garantias/${encodeURIComponent(slug)}/proveedor/enlaces`

    async function listar(
        slug: string
    ): Promise<ApiResponse<EnlaceProveedor[]>> {
        const { data } = await $api.get<
            ApiResponse<EnlaceProveedor[]>
        >(base(slug))

        return data
    }

    async function generar(
        slug: string,
        proveedorId: number
    ): Promise<ApiResponse<EnlaceProveedorGenerado>> {
        const { data } = await $api.post<
            ApiResponse<EnlaceProveedorGenerado>
        >(
            base(slug),
            {
                proveedor_id: proveedorId
            }
        )

        return data
    }

    async function revocar(
        slug: string,
        enlaceId: number
    ): Promise<ApiResponse<null>> {
        const { data } = await $api.post<
            ApiResponse<null>
        >(
            `${base(slug)}/${enlaceId}/revocar`
        )

        return data
    }

    async function obtenerAccesos(
        slug: string,
        enlaceId: number,
        pagina: number = 1
    ) {
        const { data } = await $api.get(
            `${base(slug)}/${enlaceId}/accesos`,
            {
                params: {
                    page: pagina
                }
            }
        )

        return data
    }

    return {
        listar,
        generar,
        revocar,
        obtenerAccesos
    }
}

// Compatibilidad con el nombre anterior.
// Permite que otros archivos sigan utilizando
// FichaGarantiaProveedorService sin modificarlos.
export const FichaGarantiaProveedorService = useGarantiaProveedor
