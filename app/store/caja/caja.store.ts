
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// ============================================
// INTERFACES
// ============================================

export interface CajaMovimiento {
    id: string
    fecha: string | null
    created_at: string | null
    updated_at: string | null
    referencia: string | null
    historial: string | null

    tipo_documento: number
    tipo: number
    clasificacion: string
    descripcion_tipo: string

    efecto: 'INGRESO' | 'EGRESO' | 'NEUTRO' | 'PENDIENTE'

    total: number
    impacto_saldo: number

    forma_pago: {
        id: string
        nombre: string
        is_tarjeta: boolean
        cuenta_banco_id: string | null
    }

    documento: {
        recibo: {
            id: string
            codigo: string | null
            referencia: string | null
        } | null

        factura: {
            id: string
            contador: string | null
            archivo: string | null
        } | null
    }

    url_egreso: string | null
}

export interface CajaFormaPagoResumen {
    id: string
    nombre: string
    is_tarjeta: boolean
    cuenta_banco_id: string | null

    cantidad_movimientos: number
    cantidad_ingresos: number
    cantidad_egresos: number
    cantidad_neutros: number
    cantidad_pendientes: number

    total_ingresos: number
    total_egresos: number
    neto: number
}

export interface CajaDetalle {
    caja: {
        slug: string
        codigo: string
        num_caja: number

        sucursal: {
            nombre: string | null
            codigo: number | null
            abreviatura: string | null
        }

        estado: number | null
        activa: number | null
        estado_cierre: number
        is_conta: number | null

        hora_inicio: string | null
        hora_cierre: string | null
        registro: string | null
    }

    consulta: {
        fecha: string
        hora: string
        fecha_hora: string
        zona_horaria: string
    }

    saldos: {
        saldo_actual: number
        saldo_acumulado: number
        total_inicio: number | null
    }

    resumen: {
        total_ingresos: number
        total_egresos: number
        neto_movimientos_clasificados: number

        cantidad_movimientos: number
        cantidad_ingresos: number
        cantidad_egresos: number
        cantidad_neutros: number
        cantidad_pendientes: number
    }

    formas_pago: CajaFormaPagoResumen[]
    historial: CajaMovimiento[]
}

// ============================================
// RESPUESTAS POSIBLES DE $api2
// ============================================

type RespuestaCajaApi =
    | CajaDetalle
    | { data: CajaDetalle }
    | { data: { data: CajaDetalle } }
    | { result: CajaDetalle }
    | { resultado: CajaDetalle }

// ============================================
// VALIDAR RESPUESTA
// ============================================

function esCajaDetalle(
    valor: unknown,
): valor is CajaDetalle {

    if (
        !valor ||
        typeof valor !== 'object'
    ) {
        return false
    }

    const objeto = valor as Record<string, unknown>

    if (
        !objeto.caja ||
        typeof objeto.caja !== 'object'
    ) {
        return false
    }

    const caja = objeto.caja as Record<string, unknown>

    return (
        typeof caja.slug === 'string' &&
        typeof caja.codigo === 'string' &&
        objeto.saldos !== null &&
        typeof objeto.saldos === 'object' &&
        objeto.resumen !== null &&
        typeof objeto.resumen === 'object' &&
        Array.isArray(objeto.historial) &&
        Array.isArray(objeto.formas_pago)
    )
}

// ============================================
// EXTRAER DATOS REALES DE LA RESPUESTA
// ============================================

function extraerDetalleCaja(
    respuesta: unknown,
): CajaDetalle | null {

    if (esCajaDetalle(respuesta)) {
        return respuesta
    }

    if (
        !respuesta ||
        typeof respuesta !== 'object'
    ) {
        return null
    }

    const objeto = respuesta as Record<string, unknown>

    // Respuesta: { data: CajaDetalle }
    if (esCajaDetalle(objeto.data)) {
        return objeto.data
    }

    // Respuesta: { data: { data: CajaDetalle } }
    if (
        objeto.data &&
        typeof objeto.data === 'object'
    ) {
        const interior = objeto.data as Record<string, unknown>

        if (esCajaDetalle(interior.data)) {
            return interior.data
        }
    }

    // Respuesta: { result: CajaDetalle }
    if (esCajaDetalle(objeto.result)) {
        return objeto.result
    }

    // Respuesta: { resultado: CajaDetalle }
    if (esCajaDetalle(objeto.resultado)) {
        return objeto.resultado
    }

    return null
}

// ============================================
// STORE DE CAJA
// ============================================

export const useCajaStore = defineStore('caja', () => {

    // ========================================
    // CLIENTE HTTP NUXT
    // ========================================

    const { $api2 } = useNuxtApp()

    // ========================================
    // ESTADO
    // ========================================

    const detalle = ref<CajaDetalle | null>(null)

    const slugActual = ref('')

    const cargando = ref(false)
    const cargado = ref(false)

    const error = ref<string | null>(null)

    let solicitudActual = 0

    // ========================================
    // GETTERS
    // ========================================

    const caja = computed(
        () => detalle.value?.caja ?? null,
    )

    const saldos = computed(
        () => detalle.value?.saldos ?? null,
    )

    const resumen = computed(
        () => detalle.value?.resumen ?? null,
    )

    const historial = computed(
        () => detalle.value?.historial ?? [],
    )

    const formasPago = computed(
        () => detalle.value?.formas_pago ?? [],
    )

    const consulta = computed(
        () => detalle.value?.consulta ?? null,
    )

    const saldoActual = computed(
        () => Number(
            saldos.value?.saldo_actual ?? 0,
        ),
    )

    const saldoAcumulado = computed(
        () => Number(
            saldos.value?.saldo_acumulado ?? 0,
        ),
    )

    const totalIngresos = computed(
        () => Number(
            resumen.value?.total_ingresos ?? 0,
        ),
    )

    const totalEgresos = computed(
        () => Number(
            resumen.value?.total_egresos ?? 0,
        ),
    )

    const cantidadMovimientos = computed(
        () => Number(
            resumen.value?.cantidad_movimientos ?? 0,
        ),
    )

    const movimientosRecientes = computed(
        () => historial.value.slice(0, 10),
    )

    // ========================================
    // CARGAR DETALLE
    // ========================================

    async function cargarDetalle(
        slug: string,
        forzar = false,
        fecha?: string,
    ): Promise<CajaDetalle | null> {

        const slugLimpio = String(slug ?? '').trim()

        // ====================================
        // DETERMINAR FECHA ACTUAL DE HONDURAS
        // ====================================

        const partes = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Tegucigalpa',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(new Date())

        const obtenerParte = (tipo: string) => partes.find(p => p.type === tipo)?.value || ''

        const fechaHoy = `${obtenerParte('year')}-${obtenerParte('month')}-${obtenerParte('day')}`
        const fechaConsulta = String(fecha ?? fechaHoy).trim()
        const actualizarStore = fechaConsulta === fechaHoy

        // ====================================
        // VALIDAR SLUG
        // ====================================

        if (!slugLimpio) {
            const mensaje = 'No se recibió el identificador de la caja.'

            if (actualizarStore) {
                limpiar()
                error.value = mensaje
                return null
            }

            throw new Error(mensaje)
        }

        // ====================================
        // VALIDAR FECHA
        // ====================================

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaConsulta)) {
            throw new Error('La fecha debe tener el formato YYYY-MM-DD.')
        }

        const fechaValidada = new Date(`${fechaConsulta}T00:00:00.000Z`)

        if (Number.isNaN(fechaValidada.getTime()) || fechaValidada.toISOString().slice(0, 10) !== fechaConsulta) {
            throw new Error('La fecha proporcionada no es válida.')
        }

        if (fechaConsulta > fechaHoy) {
            throw new Error('No se pueden consultar fechas futuras.')
        }

        // ====================================
        // EVITAR CONSULTAS INNECESARIAS
        // SOLO PARA LA JORNADA ACTUAL
        // ====================================

        if (
            actualizarStore &&
            !forzar &&
            cargado.value &&
            detalle.value?.caja.slug === slugLimpio &&
            detalle.value?.consulta.fecha === fechaConsulta
        ) {
            return detalle.value
        }

        // ====================================
        // EVITAR CONSULTAS DUPLICADAS
        // SOLO PARA LA JORNADA ACTUAL
        // ====================================

        if (
            actualizarStore &&
            !forzar &&
            cargando.value &&
            slugActual.value === slugLimpio
        ) {
            return null
        }

        const solicitud = actualizarStore ? ++solicitudActual : null

        // ====================================
        // INICIAR LOADING DEL STORE
        // SOLO SI LA CONSULTA ES DE HOY
        // ====================================

        if (actualizarStore) {
            slugActual.value = slugLimpio
            cargando.value = true
            cargado.value = false
            error.value = null
            detalle.value = null
        }

        try {

            // ==================================
            // PETICIÓN A NESTJS MEDIANTE $api2
            // ==================================

            const url = `/caja/${encodeURIComponent(slugLimpio)}/detalles/${encodeURIComponent(fechaConsulta)}`

            console.log('[CajaStore] Consultando:', {
                url,
                fecha: fechaConsulta,
                actualizarStore,
            })

            const respuesta = await $api2<RespuestaCajaApi>(url, {
                method: 'GET',
            })

            // ==================================
            // VALIDAR QUE SEA LA PETICIÓN ACTUAL
            // ==================================

            if (actualizarStore && solicitud !== solicitudActual) {
                return null
            }

            // ==================================
            // EXTRAER RESPUESTA
            // ==================================

            const datos = extraerDetalleCaja(respuesta)

            if (!datos) {
                console.error('[CajaStore] Estructura recibida:', respuesta)

                throw new Error(
                    'La respuesta de la API no contiene una estructura válida de caja.',
                )
            }

            // ==================================
            // VALIDAR SLUG
            // ==================================

            if (datos.caja.slug !== slugLimpio) {
                throw new Error('La caja recibida no corresponde a la solicitada.')
            }

            // ==================================
            // VALIDAR FECHA RECIBIDA
            // ==================================

            if (datos.consulta?.fecha !== fechaConsulta) {
                throw new Error('Los detalles recibidos no corresponden a la fecha solicitada.')
            }

            // ==================================
            // GUARDAR DATOS EN EL STORE
            // ÚNICAMENTE SI ES LA FECHA ACTUAL
            // ==================================

            if (actualizarStore) {
                detalle.value = datos
                cargado.value = true
                error.value = null
            }

            console.log('[CajaStore] Caja consultada correctamente:', {
                codigo: datos.caja.codigo,
                slug: datos.caja.slug,
                fecha: datos.consulta.fecha,
                saldo: datos.saldos.saldo_actual,
                movimientos: datos.historial.length,
                formasPago: datos.formas_pago.length,
                storeActualizado: actualizarStore,
            })

            // ==================================
            // DEVOLVER DETALLES AL COMPONENTE
            // ==================================

            return datos

        } catch (err: unknown) {

            if (actualizarStore && solicitud !== solicitudActual) {
                return null
            }

            const errorHttp = err as {
                data?: {
                    message?: string | string[]
                }
                response?: {
                    data?: {
                        message?: string | string[]
                    }
                }
                message?: string
            }

            const mensaje = errorHttp?.response?.data?.message || errorHttp?.data?.message

            const mensajeError = Array.isArray(mensaje)
                ? mensaje.join(', ')
                : mensaje || errorHttp?.message || 'No fue posible consultar los detalles de la caja.'

            console.error('[CajaStore] Error al consultar caja:', err)

            // ==================================
            // ERROR EN CONSULTA DE HOY
            // ==================================

            if (actualizarStore) {
                detalle.value = null
                cargado.value = false
                error.value = mensajeError

                return null
            }

            // ==================================
            // ERROR EN CONSULTA HISTÓRICA
            // NO AFECTAR EL STORE
            // ==================================

            throw new Error(mensajeError)

        } finally {

            if (actualizarStore && solicitud === solicitudActual) {
                cargando.value = false
            }
        }
    }

    // ========================================
    // RECARGAR DETALLE
    // ========================================

    async function recargarDetalle(): Promise<void> {

        if (!slugActual.value) {
            return
        }

        await cargarDetalle(
            slugActual.value,
            true,
        )
    }

    // ========================================
    // LIMPIAR STORE
    // ========================================

    function limpiar(): void {

        solicitudActual++

        detalle.value = null

        slugActual.value = ''

        cargando.value = false
        cargado.value = false

        error.value = null
    }

    // ========================================
    // RETURN
    // ========================================

    return {

        // Estado
        detalle,
        slugActual,
        cargando,
        cargado,
        error,

        // Getters
        caja,
        saldos,
        resumen,
        historial,
        formasPago,
        consulta,

        saldoActual,
        saldoAcumulado,
        totalIngresos,
        totalEgresos,
        cantidadMovimientos,
        movimientosRecientes,

        // Acciones
        cargarDetalle,
        recargarDetalle,
        limpiar,

    }
})
