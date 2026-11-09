import { ref, computed, watch, type Ref } from 'vue'

import {
    PosteoDetalleService,
    type DetalleCuenta,
    type AuditoriaCuenta,
    type CuotaContrato,
    type ReciboAnterior,
    type FormaPagoCaja,
} from '@app/services/caja/components/posteo-detalle.service'

export function useCajaDetallePago(ventaSlug: Ref<string>) {
    const service = PosteoDetalleService()

    const detalle = ref<DetalleCuenta | null>(null)
    const auditoria = ref<AuditoriaCuenta | null>(null)
    const planPagos = ref<CuotaContrato[]>([])
    const recibos = ref<ReciboAnterior[]>([])
    const formasPago = ref<FormaPagoCaja[]>([])

    const cargando = ref(false)
    const cargandoPlan = ref(false)
    const cargandoRecibos = ref(false)
    const cargandoFormas = ref(false)

    const error = ref('')
    const errorPlan = ref('')
    const errorRecibos = ref('')
    const errorFormas = ref('')

    const planCargado = ref(false)
    const recibosCargados = ref(false)

    let version = 0

    const puedePostear = computed(() =>
        !!detalle.value &&
        !!auditoria.value &&
        auditoria.value.correcto === true &&
        auditoria.value.puede_postear === true
    )

    const inconsistencias = computed(() =>
        auditoria.value?.inconsistencias ??
        auditoria.value?.diferencias.filter(d => !d.correcto) ??
        []
    )

    const cargarPrincipal = async () => {
        const actual = ++version

        detalle.value = null
        auditoria.value = null
        planPagos.value = []
        recibos.value = []
        planCargado.value = false
        recibosCargados.value = false
        error.value = ''
        cargando.value = true

        try {
            const [d, a] = await Promise.all([
                service.obtenerDetalle(ventaSlug.value),
                service.obtenerAuditoria(ventaSlug.value),
            ])

            if (actual !== version) return

            detalle.value = d
            auditoria.value = a
        } catch (e) {
            if (actual === version) {
                error.value = service.obtenerMensajeError(e)
            }
        } finally {
            if (actual === version) cargando.value = false
        }
    }

    const cargarPlan = async (forzar = false) => {
        if (cargandoPlan.value || (planCargado.value && !forzar)) return

        const actual = version
        cargandoPlan.value = true
        errorPlan.value = ''

        try {
            const datos = await service.obtenerPlanPagos(ventaSlug.value)

            if (actual !== version) return

            planPagos.value = datos
            planCargado.value = true
        } catch (e) {
            if (actual === version) {
                errorPlan.value = service.obtenerMensajeError(e)
            }
        } finally {
            if (actual === version) cargandoPlan.value = false
        }
    }

    const cargarRecibos = async (forzar = false) => {
        if (cargandoRecibos.value || (recibosCargados.value && !forzar)) return

        const actual = version
        cargandoRecibos.value = true
        errorRecibos.value = ''

        try {
            const datos = await service.obtenerRecibos(ventaSlug.value)

            if (actual !== version) return

            recibos.value = datos
            recibosCargados.value = true
        } catch (e) {
            if (actual === version) {
                errorRecibos.value = service.obtenerMensajeError(e)
            }
        } finally {
            if (actual === version) cargandoRecibos.value = false
        }
    }

    const cargarFormas = async () => {
        if (cargandoFormas.value) return

        cargandoFormas.value = true
        errorFormas.value = ''

        try {
            formasPago.value = await service.obtenerFormasPago()
        } catch (e) {
            errorFormas.value = service.obtenerMensajeError(e)
        } finally {
            cargandoFormas.value = false
        }
    }

    watch(
        ventaSlug,
        () => {
            void cargarPrincipal()
        },
        { immediate: true },
    )

    return {
        detalle,
        auditoria,
        planPagos,
        recibos,
        formasPago,
        cargando,
        cargandoPlan,
        cargandoRecibos,
        cargandoFormas,
        error,
        errorPlan,
        errorRecibos,
        errorFormas,
        puedePostear,
        inconsistencias,
        cargarPrincipal,
        cargarPlan,
        cargarRecibos,
        cargarFormas,
    }
}
