
import { reactive, computed } from 'vue'

export type EstadoGarantia =
    | 'Pendiente'
    | 'Recibido'
    | 'Procesando'
    | 'Cerrado'

export type TipoPestana =
    | 'estado'
    | 'proveedor'
    | 'sucursal'

export interface FiltrosPestana {
    buscar: string
    busquedaAplicada: string
    estados: EstadoGarantia[]
    fechaDesde: string | null
    fechaHasta: string | null
}

export interface PestanaGarantias<T = any> {
    key: string
    tipo: TipoPestana
    id: number | null
    nombre: string
    fichas: T[]
    pagina: number
    total: number
    totalPaginas: number
    cargando: boolean
    cargada: boolean
    error: string
    filtros: FiltrosPestana
}

export interface OpcionRanking {
    id: number
    nombre: string
    total: number
}

const ESTADOS: EstadoGarantia[] = [
    'Pendiente',
    'Recibido',
    'Procesando',
    'Cerrado'
]

function filtrosIniciales(): FiltrosPestana {
    return {
        buscar: '',
        busquedaAplicada: '',
        estados: [],
        fechaDesde: null,
        fechaHasta: null
    }
}

export function useGarantiasPestanas<T = any>() {
    const pestanas = reactive(
        {} as Record<string, PestanaGarantias<T>>
    )

    const activa = reactive({
        key: 'estado:pendientes'
    })

    const definicionesEstados = [
        { key: 'estado:pendientes', nombre: 'Pendientes' },
        { key: 'estado:recibidas', nombre: 'Recibidas' },
        { key: 'estado:procesando', nombre: 'Procesando' },
        { key: 'estado:cerradas', nombre: 'Cerradas' },
        { key: 'estado:todas', nombre: 'Todas' }
    ]

    function crearPestana(
        key: string,
        tipo: TipoPestana,
        nombre: string,
        id: number | null = null
    ): PestanaGarantias<T> {
        if (!pestanas[key]) {
            pestanas[key] = {
                key,
                tipo,
                nombre,
                id,
                fichas: [],
                pagina: 1,
                total: 0,
                totalPaginas: 1,
                cargando: false,
                cargada: false,
                error: '',
                filtros: filtrosIniciales()
            } as PestanaGarantias<T>
        }

        return pestanas[key]!
    }

    definicionesEstados.forEach(item => {
        crearPestana(item.key, 'estado', item.nombre)
    })

    const actual = computed<PestanaGarantias<T>>(() =>
        pestanas[activa.key] ??
        pestanas['estado:pendientes']!
    )

    function registrarRanking(
        tipo: 'proveedor' | 'sucursal',
        ranking: OpcionRanking[]
    ) {
        ranking.slice(0, 3).forEach(item => {
            crearPestana(
                `${tipo}:${item.id}`,
                tipo,
                item.nombre,
                item.id
            )
        })
    }

    function seleccionar(key: string) {
        if (pestanas[key]) {
            activa.key = key
        }
    }

    function actualizarBusqueda(key: string, valor: string) {
        const pestana = pestanas[key]
        if (!pestana) return
        pestana.filtros.buscar = valor
    }

    function aplicarBusqueda(key: string) {
        const pestana = pestanas[key]
        if (!pestana) return

        pestana.filtros.busquedaAplicada =
            pestana.filtros.buscar.trim()
    }

    function actualizarEstados(
        key: string,
        valores: EstadoGarantia[]
    ) {
        const pestana = pestanas[key]
        if (!pestana) return

        pestana.filtros.estados = valores.filter(
            valor => ESTADOS.includes(valor)
        )
    }

    function actualizarFechas(
        key: string,
        desde: string | null,
        hasta: string | null
    ) {
        const pestana = pestanas[key]
        if (!pestana) return

        pestana.filtros.fechaDesde = desde || null
        pestana.filtros.fechaHasta = hasta || null
    }

    function reiniciarPaginacion(key: string) {
        const pestana = pestanas[key]
        if (!pestana) return
        pestana.pagina = 1
    }

    function limpiarFiltros(key: string) {
        const pestana = pestanas[key]
        if (!pestana) return

        pestana.filtros = filtrosIniciales()
        pestana.pagina = 1
    }

    function guardarResultado(
        key: string,
        registros: T[],
        total: number,
        totalPaginas: number,
        agregar = false
    ) {
        const pestana = pestanas[key]
        if (!pestana) return

        if (agregar) {
            const existentes = new Set(
                pestana.fichas.map((item: any) => String(item.id))
            )

            pestana.fichas = [
                ...pestana.fichas,
                ...registros.filter(
                    (item: any) => !existentes.has(String(item.id))
                )
            ]
        } else {
            pestana.fichas = registros
        }

        pestana.total = total
        pestana.totalPaginas = Math.max(1, totalPaginas)
        pestana.cargada = true
        pestana.error = ''
    }

    return {
        pestanas,
        activa,
        actual,
        crearPestana,
        registrarRanking,
        seleccionar,
        actualizarBusqueda,
        aplicarBusqueda,
        actualizarEstados,
        actualizarFechas,
        reiniciarPaginacion,
        limpiarFiltros,
        guardarResultado
    }
}
