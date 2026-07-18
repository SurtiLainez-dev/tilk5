import type {AplicarAnticipoState} from './useAplicarAnticipoState'
import type {AplicarAnticipoActions} from './useAplicarAnticipoActions'
import {redondearDinero} from '~/utils/anticipos/aplicarAnticipo'
import {ContabilidadRoutes} from "@apptypes/routes/contabilidad";
import type {AplicarAnticipoPayload, AplicarAnticipoResponse} from '~/types/api/AnticiposType'
export const useAplicarAnticipoPayload = (state: AplicarAnticipoState, actions: AplicarAnticipoActions) => {
    const { $api } = useNuxtApp();

    const construirPayload = (): AplicarAnticipoPayload | null => {
        if (
            !state.anticipoSeleccionado.value ||
            !state.cuentaSeleccionada.value ||
            !state.tipoAplicacion.value
        ) {
            return null
        }

        // @ts-ignore
        return {
            anticipo_id: state.anticipoSeleccionado.value.id,
            cuenta_id: state.cuentaSeleccionada.value.id,
            tipo: state.tipoAplicacion.value,
            total_aplicado: redondearDinero(state.totalAplicado.value),

            pagos:
                state.tipoAplicacion.value === 'pago'
                    ? state.pagos.value
                        .filter(pago => Number(pago.montoAplicar || 0) > 0)
                        .map(pago => ({
                            pago_id: pago.id,
                            monto_aplicar: redondearDinero(pago.montoAplicar)
                        }))
                    : [],

            dxc:
                state.tipoAplicacion.value === 'dxc'
                    ? state.documentosPorCobrar.value
                        .filter(documento => Number(documento.montoAplicar || 0) > 0)
                        .map(documento => ({
                            dxc_id: documento.id,
                            monto_aplicar: redondearDinero(documento.montoAplicar)
                        }))
                    : []
        }
    }


    const guardarAplicacion =
        async () => {
            if (!state.puedeGuardar.value) {
                actions.notificar('La aplicación no contiene montos válidos.', 'warning')
                return
            }

            const payload = construirPayload()

            if (!payload) {
                actions.notificar('No fue posible preparar la aplicación.', 'error')
                return
            }

            state.guardando.value = true
            state.resultadoAplicacion.value = null

            try {
                console.log('GUARDAR APLICACIÓN DE ANTICIPO', payload)

                const { data } = await $api.post<AplicarAnticipoResponse>(
                    'contabilidad/anticipos/aplicar/pagos',
                    payload
                )

                if (!data?.success || !data?.data) {
                    throw new Error(
                        data?.msj ||
                        'El servidor no devolvió el resultado de la aplicación.'
                    )
                }

                state.resultadoAplicacion.value = data.data

                state.paso.value = 6

                actions.notificar(
                    data.msj || 'El anticipo fue aplicado correctamente.',
                    'success'
                )
            } catch (error) {
                console.error('ERROR AL GUARDAR APLICACIÓN', error)

                actions.notificar('No se pudo guardar la aplicación.', 'error')
            } finally {
                state.guardando.value = false
            }
        }


    return {
        construirPayload,
        guardarAplicacion
    }
}

export type AplicarAnticipoPayloadComposable = ReturnType<typeof useAplicarAnticipoPayload>
