// @ts-ignore
import { defineStore } from 'pinia'
// @ts-ignore
import { ref } from 'vue'

import {
    PosteoDetalleService,
    type FormaPagoCaja,
} from '@app/services/caja/components/posteo-detalle.service'

export const useFormasPagoCajaStore = defineStore('caja-formas-pago', () => {
    const formasPago = ref<FormaPagoCaja[]>([])
    const cargandoFormas = ref(false)
    const errorFormas = ref('')
    const cargado = ref(false)

    // Evita solicitudes duplicadas cuando varios
    // componentes consultan al mismo tiempo.
    let solicitudActual: Promise<void> | null = null

    const cargarFormas = async (forzar = false): Promise<void> => {
        // Ya existen datos: no consultar nuevamente.
        if (!forzar && (cargado.value || formasPago.value.length > 0)) {
            return
        }

        // Compartir la misma solicitud si ya está en curso.
        if (solicitudActual) {
            await solicitudActual
            return
        }

        solicitudActual = (async () => {
            cargandoFormas.value = true
            errorFormas.value = ''

            try {
                const service = PosteoDetalleService()
                const datos = await service.obtenerFormasPago()

                formasPago.value = datos
                cargado.value = true
            } catch (e) {
                const service = PosteoDetalleService()

                errorFormas.value = service.obtenerMensajeError(e)
            } finally {
                cargandoFormas.value = false
            }
        })()

        try {
            await solicitudActual
        } finally {
            solicitudActual = null
        }
    }

    const limpiarFormas = () => {
        formasPago.value = []
        cargado.value = false
        errorFormas.value = ''
    }

    return {
        formasPago,
        cargandoFormas,
        errorFormas,
        cargado,
        cargarFormas,
        limpiarFormas,
    }
})
