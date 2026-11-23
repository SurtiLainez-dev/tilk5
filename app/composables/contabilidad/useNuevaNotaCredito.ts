import {
    ref,
    computed,
    watch,
    onMounted,
    onBeforeUnmount,
} from 'vue'

import {
    NotasCreditoClientesService,
} from '@app/services/contabilidad/notas-credito-clientes.service'

import type {
    ModalidadNotaCredito,
    NotaCreditoCliente,
    NotaCreditoCuenta,
    TipoNotaCredito,
    NotaCreditoCreada,
    CrearNotaCreditoPayload,
} from '@apptypes/response/contabilidad/nota-credito-cliente.types'

export function useNuevaNotaCredito() {

    const servicio = NotasCreditoClientesService()

    // ==========================================
    // FORMULARIO
    // ==========================================

    const cliente = ref<NotaCreditoCliente | null>(null)

    const cuenta = ref<NotaCreditoCuenta | null>(null)

    const modalidad = ref<ModalidadNotaCredito>(
        'SALDO_FAVOR',
    )

    const tipoCodigo = ref<string | null>(null)

    const monto = ref('')

    const concepto = ref('')

    const archivo = ref<File | File[] | null>(null)

    // ==========================================
    // CLIENTES
    // ==========================================

    const dialogoCliente = ref(false)

    const terminoCliente = ref('')

    const clientes = ref<NotaCreditoCliente[]>([])

    const buscandoClientes = ref(false)

    const busquedaRealizada = ref(false)

    const errorClientes = ref<string | null>(null)

    // ==========================================
    // CUENTAS Y CATÁLOGOS
    // ==========================================

    const cuentas = ref<NotaCreditoCuenta[]>([])

    const tipos = ref<TipoNotaCredito[]>([])

    const cargandoCuentas = ref(false)

    const cargandoTipos = ref(false)

    const errorCuentas = ref<string | null>(null)

    const errorTipos = ref<string | null>(null)

    // ==========================================
    // REGISTRO
    // ==========================================

    const guardando = ref(false)

    const error = ref<string | null>(null)

    const notaCreada = ref<NotaCreditoCreada | null>(null)

    const dialogoConfirmar = ref(false)

    const dialogoLimpiar = ref(false)

    const operacionUuid = ref<string | null>(null)

    const operacionPendiente = ref(false)

    let payloadPendiente:
        CrearNotaCreditoPayload | null = null

    let temporizador:
        ReturnType<typeof setTimeout> | null = null

    let versionBusqueda = 0

    let versionCuentas = 0

    let desmontado = false

    // ==========================================
    // FORMATOS
    // ==========================================

    function dinero(valor: number | string | null) {

        return new Intl.NumberFormat('es-HN', {
            style: 'currency',
            currency: 'HNL',
        }).format(Number(valor) || 0)

    }

    function numero(valor: unknown): number {

        const resultado = Number(valor)

        return Number.isFinite(resultado)
            ? resultado
            : 0

    }

    // ==========================================
    // PROPIEDADES COMPUTADAS
    // ==========================================

    const montoNumerico = computed(
        () => numero(monto.value),
    )

    const montoValido = computed(() => {

        const valor = String(monto.value ?? '').trim()

        return (
            /^\d+(\.\d{1,2})?$/.test(valor) &&
            montoNumerico.value > 0 &&
            montoNumerico.value <= 9999999.99
        )

    })

    const archivoSeleccionado = computed<File | null>(
        () => {

            if (Array.isArray(archivo.value)) {

                return archivo.value[0] ?? null

            }

            return archivo.value

        },
    )

    const cuentaSaldoActual = computed(
        () => numero(cuenta.value?.saldo_actual),
    )

    const saldoNuevo = computed(() => {

        if (!cuenta.value) return 0

        return Math.max(
            0,
            Math.round(
                (
                    cuentaSaldoActual.value -
                    montoNumerico.value
                ) * 100,
            ) / 100,
        )

    })

    const saldoFavor = computed(() => {

        return modalidad.value === 'SALDO_FAVOR'
            ? montoNumerico.value
            : 0

    })

    const tipoSeleccionado = computed(() => {

        return tipos.value.find(
            item => item.codigo === tipoCodigo.value,
        ) ?? null

    })

    const errorArchivo = computed(() => {

        const documento = archivoSeleccionado.value

        if (!documento) return null

        if (documento.size > 10 * 1024 * 1024) {

            return 'El archivo no puede superar los 10 MB.'

        }

        const extensiones = /\.(pdf|jpg|jpeg|png|webp)$/i

        if (!extensiones.test(documento.name)) {

            return 'Selecciona un archivo PDF o una imagen válida.'

        }

        return null

    })

    const formularioBloqueado = computed(() =>
        guardando.value ||
        operacionPendiente.value ||
        Boolean(notaCreada.value),
    )

    const puedeGuardar = computed(() => {

        if (!cliente.value?.slug) return false

        if (!tipoSeleccionado.value) return false

        if (!montoValido.value) return false

        const texto = String(concepto.value ?? '').trim()

        if (!texto || texto.length > 150) {

            return false

        }

        if (errorArchivo.value) return false

        if (formularioBloqueado.value) return false

        if (cargandoTipos.value) return false

        if (errorTipos.value) return false

        if (modalidad.value === 'CUENTA') {

            if (!cuenta.value?.slug) return false

            if (cargandoCuentas.value) return false

            if (
                montoNumerico.value >
                cuentaSaldoActual.value
            ) {

                return false

            }

        }

        return true

    })

    // ==========================================
    // BUSCAR CLIENTES
    // ==========================================

    function abrirBuscarCliente() {

        if (formularioBloqueado.value) return

        terminoCliente.value = ''
        clientes.value = []
        errorClientes.value = null
        busquedaRealizada.value = false

        dialogoCliente.value = true

    }

    function cerrarBuscarCliente() {

        dialogoCliente.value = false

        ++versionBusqueda

        buscandoClientes.value = false

        if (temporizador) {

            clearTimeout(temporizador)

            temporizador = null

        }

    }

    async function buscarClientes() {

        const termino = String(
            terminoCliente.value ?? '',
        ).trim()

        const version = ++versionBusqueda

        if (termino.length < 3) {

            clientes.value = []
            buscandoClientes.value = false
            busquedaRealizada.value = false
            errorClientes.value = null

            return

        }

        buscandoClientes.value = true
        errorClientes.value = null

        try {

            const resultado =
                await servicio.buscarClientes(termino)

            if (
                desmontado ||
                version !== versionBusqueda
            ) {

                return

            }

            clientes.value = resultado

            busquedaRealizada.value = true

        } catch (e: unknown) {

            if (
                desmontado ||
                version !== versionBusqueda
            ) {

                return

            }

            clientes.value = []

            errorClientes.value =
                servicio.obtenerMensajeError(e)

        } finally {

            if (
                !desmontado &&
                version === versionBusqueda
            ) {

                buscandoClientes.value = false

            }

        }

    }

    watch(terminoCliente, () => {

        ++versionBusqueda

        if (temporizador) {

            clearTimeout(temporizador)

            temporizador = null

        }

        clientes.value = []

        errorClientes.value = null

        busquedaRealizada.value = false

        const termino = String(
            terminoCliente.value ?? '',
        ).trim()

        if (
            termino.length < 3 ||
            !dialogoCliente.value
        ) {

            buscandoClientes.value = false

            return

        }

        buscandoClientes.value = true

        temporizador = setTimeout(() => {

            temporizador = null

            void buscarClientes()

        }, 350)

    })

    // ==========================================
    // SELECCIONAR CLIENTE
    // ==========================================

    function seleccionarCliente(
        seleccionado: NotaCreditoCliente,
    ) {

        if (formularioBloqueado.value) return

        cliente.value = seleccionado

        cuenta.value = null

        cuentas.value = []

        monto.value = ''

        concepto.value = ''

        archivo.value = null

        tipoCodigo.value = null

        error.value = null

        cerrarBuscarCliente()

    }

    // ==========================================
    // CUENTAS DEL CLIENTE
    // ==========================================

    async function cargarCuentas() {

        const clienteSlug = cliente.value?.slug

        const version = ++versionCuentas

        cuenta.value = null

        cuentas.value = []

        errorCuentas.value = null

        if (
            !clienteSlug ||
            modalidad.value !== 'CUENTA'
        ) {

            cargandoCuentas.value = false

            return

        }

        cargandoCuentas.value = true

        try {

            const resultado =
                await servicio.obtenerCuentas(clienteSlug)

            if (
                desmontado ||
                version !== versionCuentas ||
                cliente.value?.slug !== clienteSlug
            ) {

                return

            }

            cuentas.value = resultado.filter(
                item => numero(item.saldo_actual) > 0,
            )

        } catch (e: unknown) {

            if (
                desmontado ||
                version !== versionCuentas
            ) {

                return

            }

            errorCuentas.value =
                servicio.obtenerMensajeError(e)

        } finally {

            if (
                !desmontado &&
                version === versionCuentas
            ) {

                cargandoCuentas.value = false

            }

        }

    }

    watch(
        [
            () => cliente.value?.slug,
            modalidad,
        ],
        () => {

            error.value = null

            void cargarCuentas()

        },
    )

    // ==========================================
    // TIPOS DE NOTAS DE CRÉDITO
    // ==========================================

    async function cargarTipos() {

        if (
            cargandoTipos.value ||
            formularioBloqueado.value ||
            desmontado
        ) {

            return

        }

        cargandoTipos.value = true

        errorTipos.value = null

        try {

            const resultado =
                await servicio.obtenerTipos()

            if (desmontado) return

            tipos.value = resultado

            // Verificar que el tipo seleccionado
            // todavía exista en el catálogo.

            if (
                !formularioBloqueado.value &&
                tipoCodigo.value &&
                !tipos.value.some(
                    tipo => tipo.codigo === tipoCodigo.value,
                )
            ) {

                tipoCodigo.value = null

            }

        } catch (e: unknown) {

            if (desmontado) return

            tipos.value = []

            if (!formularioBloqueado.value) {

                tipoCodigo.value = null

            }

            errorTipos.value =
                servicio.obtenerMensajeError(e)

        } finally {

            if (!desmontado) {

                cargandoTipos.value = false

            }

        }

    }

    // ==========================================
    // CONFIRMAR NOTA
    // ==========================================

    function solicitarConfirmacion() {

        if (!puedeGuardar.value) return

        error.value = null

        dialogoConfirmar.value = true

    }

    // ==========================================
    // CREAR NOTA DE CRÉDITO
    // ==========================================

    async function guardarNota() {

        if (
            guardando.value ||
            notaCreada.value
        ) {

            return

        }

        if (!payloadPendiente) {

            if (!puedeGuardar.value) return

            if (
                !cliente.value ||
                !tipoCodigo.value
            ) {

                return

            }

            operacionUuid.value = crypto.randomUUID()

            payloadPendiente = {

                cliente_slug: cliente.value.slug,

                modalidad: modalidad.value,

                venta_slug:
                    modalidad.value === 'CUENTA'
                        ? cuenta.value?.slug ?? null
                        : null,

                tipo_nota_credito_codigo:
                tipoCodigo.value,

                monto: montoNumerico.value.toFixed(2),

                concepto: concepto.value.trim(),

                archivo: archivoSeleccionado.value,

                operacion_uuid: operacionUuid.value,

            }

        }

        guardando.value = true

        operacionPendiente.value = true

        error.value = null

        dialogoConfirmar.value = false

        try {

            notaCreada.value =
                await servicio.crear(payloadPendiente)

            operacionPendiente.value = false

            payloadPendiente = null

        } catch (e: unknown) {

            error.value =
                servicio.obtenerMensajeError(e)

            const estado = (
                e as {
                    response?: {
                        status?: number
                    }
                }
            ).response?.status

            // Solo desbloquear ante rechazos definidos
            // por el backend como previos al registro.

            if (
                estado === 400 ||
                estado === 401 ||
                estado === 403 ||
                estado === 413 ||
                estado === 422
            ) {

                operacionPendiente.value = false

                payloadPendiente = null

                operacionUuid.value = null

            }

            // Ante timeout, error de red, conflicto o
            // error del servidor, conservar el UUID
            // y exactamente los mismos datos.

        } finally {

            guardando.value = false

        }

    }

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    function limpiarFormulario() {

        if (
            guardando.value ||
            operacionPendiente.value
        ) {

            return

        }

        cliente.value = null

        cuenta.value = null

        cuentas.value = []

        modalidad.value = 'SALDO_FAVOR'

        monto.value = ''

        concepto.value = ''

        tipoCodigo.value = null

        archivo.value = null

        error.value = null

        notaCreada.value = null

        operacionUuid.value = null

        payloadPendiente = null

        dialogoLimpiar.value = false

        dialogoConfirmar.value = false

    }

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    onMounted(() => {

        void cargarTipos()

    })

    // ==========================================
    // DESTRUIR COMPONENTE
    // ==========================================

    onBeforeUnmount(() => {

        desmontado = true

        ++versionBusqueda

        ++versionCuentas

        if (temporizador) {

            clearTimeout(temporizador)

            temporizador = null

        }

    })

    // ==========================================
    // ESTADOS Y MÉTODOS DISPONIBLES
    // ==========================================

    return {

        // Formulario

        cliente,
        cuenta,
        modalidad,
        tipoCodigo,
        monto,
        concepto,
        archivo,

        // Clientes

        dialogoCliente,
        terminoCliente,
        clientes,
        buscandoClientes,
        busquedaRealizada,
        errorClientes,

        // Cuentas y catálogos

        cuentas,
        tipos,
        cargandoCuentas,
        cargandoTipos,
        errorCuentas,
        errorTipos,

        // Registro

        guardando,
        error,
        notaCreada,
        dialogoConfirmar,
        dialogoLimpiar,
        operacionPendiente,

        // Propiedades computadas

        montoNumerico,
        montoValido,
        cuentaSaldoActual,
        saldoNuevo,
        saldoFavor,
        tipoSeleccionado,
        errorArchivo,
        formularioBloqueado,
        puedeGuardar,

        // Métodos

        dinero,

        abrirBuscarCliente,
        cerrarBuscarCliente,
        buscarClientes,
        seleccionarCliente,

        cargarCuentas,
        cargarTipos,

        solicitarConfirmacion,
        guardarNota,
        limpiarFormulario,

    }

}
