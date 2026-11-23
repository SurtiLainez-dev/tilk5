// @ts-ignore
import { ref, computed, watch, type Ref } from 'vue'
// @ts-ignore
import { storeToRefs } from 'pinia'

import {
    PosteoDetalleService,
    type DetalleCuenta,
    type AuditoriaCuenta,
    type CuotaContrato,
    type ReciboAnterior,
} from '@app/services/caja/components/posteo-detalle.service'

import { useFormasPagoCajaStore} from "@app/store/formas-pago.store";

export function useCajaDetallePago(ventaSlug: Ref<string>) {
    const service = PosteoDetalleService()

    const detalle = ref<DetalleCuenta | null>(null)
    const auditoria = ref<AuditoriaCuenta | null>(null)
    const planPagos = ref<CuotaContrato[]>([])
    const recibos = ref<ReciboAnterior[]>([])

    // ==========================================
    // FORMAS DE PAGO - STORE PINIA
    // ==========================================

    const formasPagoStore = useFormasPagoCajaStore()

    const {
        formasPago,
        cargandoFormas,
        errorFormas,
    } = storeToRefs(formasPagoStore)

    const cargarFormas = async (forzar = false) => {
        await formasPagoStore.cargarFormas(forzar)
    }

    const cargando = ref(false)
    const cargandoPlan = ref(false)
    const cargandoRecibos = ref(false)

    const error = ref('')
    const errorPlan = ref('')
    const errorRecibos = ref('')

    const planCargado = ref(false)
    const recibosCargados = ref(false)

    let version = 0

    // ==========================================
    // PERMITIR ABONOS
    // ==========================================
    // Las diferencias de auditoría ya no
    // bloquean la posibilidad de abonar.
    // ==========================================

    const puedePostear = computed(() =>
        !!detalle.value &&
        !!auditoria.value
    )

    // ==========================================
    // INCONSISTENCIAS DE AUDITORÍA
    // ==========================================

    const inconsistencias = computed(() =>
        auditoria.value?.inconsistencias ??
        auditoria.value?.diferencias.filter(d => !d.correcto) ??
        []
    )

    // ==========================================
    // AVISAR A AUDITORÍA
    // ==========================================
    // true  = existen diferencias de auditoría
    // false = auditoría correcta
    //
    // Esta variable queda disponible para
    // enviarla al backend como:
    //
    // avisar_auditoria: avisarAuditoria.value
    // ==========================================

    const avisarAuditoria = computed<boolean>(() =>
            !!auditoria.value && (
                auditoria.value.correcto === false ||
                auditoria.value.puede_postear === false ||
                inconsistencias.value.length > 0
            )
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

    // ==========================================
    // FORMAS DE PAGO
    // ==========================================
    // La carga se realiza desde el store.
    // Si ya existen datos, no consulta la API.
    // ==========================================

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

        // Nueva variable para el backend
        avisarAuditoria,

        cargarPrincipal,
        cargarPlan,
        cargarRecibos,
        cargarFormas,
    }
}
