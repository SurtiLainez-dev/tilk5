import type { ProcesoTraspasoIdResponse, ProcesoTraspasoResponse } from '@apptypes/response/sac/ProcesoTraspasoResponse'
import { useUiStore } from '~/store/ui'

const base = '/sac/traspasos'

export const TraspasosService = () => {
    const { $api, $api2 } = useNuxtApp()
    const ui = useUiStore()

    const getDataTraspasos = async () => (await $api2.get<ProcesoTraspasoResponse>(base)).data
    const getDataTraspaso = async (uuid: string) =>
        (await $api2.get<ProcesoTraspasoIdResponse>(base + '/expedientes/' + encodeURIComponent(uuid))).data
    const getDataTraspasoPublico = async (uuid: string) =>
        (await $api.get('microservicios/traspaso/' + encodeURIComponent(uuid))).data
    const getDataLotesTraspasos = async () => (await $api2.get(base + '/lotes')).data
    const getDataLoteTraspaso = async (id: string | number) =>
        (await $api2.get(base + '/lotes/' + encodeURIComponent(String(id)))).data

    function informar(error: unknown, mensaje: string) {
        const detalle = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message
        ui.notify(typeof detalle === 'string' ? detalle : mensaje, 'error')
    }

    async function switchEstadoTraspaso(payload: { id: number | string; estado: string; comentario: string }, regresar = true) {
        try {
            await $api2.post(base + '/estado', payload)
            ui.notify('Se actualizó el estado del expediente.', 'success')
            if (regresar) await navigateTo('/apps/sac/traspasos')
            return true
        } catch (error) {
            informar(error, 'No se pudo actualizar el expediente.')
            return false
        }
    }

    async function submitUpdateDireccionOnTraspaso(payload: { id: number | string; colonia_id: number | string }, regresar = true) {
        try {
            await $api2.post(base + '/direccion', payload)
            ui.notify('Se actualizó la dirección del expediente.', 'success')
            if (regresar) await navigateTo('/apps/sac/traspasos')
            return true
        } catch (error) {
            informar(error, 'No se pudo actualizar la dirección.')
            return false
        }
    }

    async function crearLoteTraspasos(payload: { traspasos: (number | string)[]; comentario?: string }) {
        try {
            const { data } = await $api2.post(base + '/lotes', payload)
            ui.notify('Lote creado correctamente.', 'success')
            return data
        } catch (error) {
            informar(error, 'No se pudo crear el lote.')
            return null
        }
    }

    async function avanzarLote(id: string, payload: { estado: string; comentario: string }) {
        try {
            const { data } = await $api2.post(base + '/lotes/' + encodeURIComponent(id) + '/avance', payload)
            ui.notify('Se actualizó el avance del lote.', 'success')
            return data
        } catch (error) {
            informar(error, 'No se pudo avanzar el lote.')
            return null
        }
    }

    return {
        getDataTraspasos, getDataTraspaso, getDataTraspasoPublico, getDataLotesTraspasos, getDataLoteTraspaso,
        switchEstadoTraspaso, submitUpdateDireccionOnTraspaso, crearLoteTraspasos, avanzarLote,
    }
}
