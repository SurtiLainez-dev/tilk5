import {
    ref,
    watch,
    onScopeDispose,
} from 'vue'

import {
    ClientesService,
    type ClienteBusqueda
} from "@app/services/cliente/clientes.service";

interface OpcionesBuscarClientes {

    buscarClientes?: (
        termino: string
    ) => Promise<ClienteBusqueda[]>

    obtenerMensajeError?: (
        error: unknown
    ) => string

    debounce?: number
}

export const useBuscarClientes = (
    opciones: OpcionesBuscarClientes = {}
) => {

    const clientesService = ClientesService()

    const consultar =
        opciones.buscarClientes ??
        clientesService.buscarClientes

    const mensajeError =
        opciones.obtenerMensajeError ??
        clientesService.obtenerMensajeError

    const terminoBusqueda = ref<string | null>('')

    const clientesEncontrados =
        ref<ClienteBusqueda[]>([])

    const buscandoClientes = ref(false)

    const errorBusqueda = ref<string | null>(null)

    let ultimaBusqueda = 0

    let temporizador:
        ReturnType<typeof setTimeout> | null = null

    const limpiarTemporizador = () => {

        if (temporizador !== null) {
            clearTimeout(temporizador)
            temporizador = null
        }
    }

    const limpiarResultados = () => {

        ultimaBusqueda++

        clientesEncontrados.value = []
        buscandoClientes.value = false
        errorBusqueda.value = null
    }

    const buscarClientes = async (
        termino?: string
    ): Promise<void> => {

        limpiarTemporizador()

        const buscar = (
            termino ??
            terminoBusqueda.value ??
            ''
        ).trim()

        const numeroBusqueda = ++ultimaBusqueda

        errorBusqueda.value = null

        if (buscar.length < 3) {

            clientesEncontrados.value = []
            buscandoClientes.value = false

            return
        }

        buscandoClientes.value = true

        try {

            const resultados =
                await consultar(buscar)

            if (numeroBusqueda !== ultimaBusqueda) {
                return
            }

            clientesEncontrados.value = resultados

        } catch (error: unknown) {

            if (numeroBusqueda !== ultimaBusqueda) {
                return
            }

            clientesEncontrados.value = []

            errorBusqueda.value =
                mensajeError(error)

        } finally {

            if (numeroBusqueda === ultimaBusqueda) {
                buscandoClientes.value = false
            }
        }
    }

    const limpiarBusqueda = () => {

        limpiarTemporizador()
        limpiarResultados()

        terminoBusqueda.value = ''
    }

    watch(
        terminoBusqueda,
        (valor) => {

            limpiarTemporizador()
            limpiarResultados()

            const termino = (valor || '').trim()

            if (termino.length < 3) {
                return
            }

            buscandoClientes.value = true

            temporizador = setTimeout(
                () => {
                    buscarClientes(termino)
                },
                opciones.debounce ?? 350
            )
        },
        {
            flush: 'sync',
        }
    )

    onScopeDispose(() => {

        limpiarTemporizador()
        ultimaBusqueda++
    })

    return {

        terminoBusqueda,
        clientesEncontrados,
        buscandoClientes,
        errorBusqueda,

        buscarClientes,
        limpiarBusqueda,
    }
}
