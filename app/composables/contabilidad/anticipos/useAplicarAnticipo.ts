import {
    useAplicarAnticipoState
} from './useAplicarAnticipoState'

import {
    useAplicarAnticipoActions
} from './useAplicarAnticipoActions'

import {
    useAplicarAnticipoApi
} from './useAplicarAnticipoApi'

import {
    useAplicarAnticipoPayload
} from './useAplicarAnticipoPayload'
import {
    limpiarIdentidad
} from '~/utils/anticipos/aplicarAnticipo'

export const useAplicarAnticipo = () => {
    /*
    |----------------------------------------------------------------------
    | Estado
    |----------------------------------------------------------------------
    */

    const state =
        useAplicarAnticipoState()

    /*
    |----------------------------------------------------------------------
    | Acciones locales
    |----------------------------------------------------------------------
    */

    const actions =
        useAplicarAnticipoActions(
            state
        )

    /*
    |----------------------------------------------------------------------
    | Consultas API
    |----------------------------------------------------------------------
    */

    const api =
        useAplicarAnticipoApi(
            state,
            actions
        )

    const inicializarDesdeQuery = async (
        identidadQuery: unknown
    ): Promise<void> => {
        const valorRecibido =
            Array.isArray(identidadQuery)
                ? String(identidadQuery[0] ?? '')
                : String(identidadQuery ?? '')

        const identidadLimpia =
            limpiarIdentidad(valorRecibido)

        if (!identidadLimpia) {
            return
        }

        if (identidadLimpia.length !== 13) {
            actions.notificar(
                'La identidad recibida no contiene 13 números.',
                'warning'
            )

            return
        }

        state.identidad.value =
            identidadLimpia

        await api.buscarAnticiposCliente()
    }

    /*
    |----------------------------------------------------------------------
    | Payload y guardado
    |----------------------------------------------------------------------
    */

    const payload =
        useAplicarAnticipoPayload(
            state,
            actions
        )

    /*
    |----------------------------------------------------------------------
    | Retorno público
    |----------------------------------------------------------------------
    */

    return {
        ...state,
        ...actions,
        ...api,
        ...payload,
        inicializarDesdeQuery
    }
}
