import { computed, ref, shallowRef } from 'vue'
import { CajaAnticiposService} from "@app/services/caja/caja-anticipos.service";
import type { ClienteBusqueda } from '@app/services/cliente/clientes.service'
import type { UsoAnticipo, FormaPagoAnticipo, RegistrarAnticipoPayload, RegistrarAnticipoRespuesta, ResumenAnticipo} from "@apptypes/api/caja/caja-anticipos.types";

export const useCajaAnticipos = () => {

    const service = CajaAnticiposService()

    // ==========================================
    // FORMULARIO
    // ==========================================

    const clienteSeleccionado = ref<ClienteBusqueda | null>(null)
    const uso = ref<UsoAnticipo>('GENERAL')
    const monto = ref('')
    const formaPagoId = ref<string | null>(null)
    const observacion = ref('')
    const archivo = shallowRef<File | null>(null)

    // ==========================================
    // ESTADOS
    // ==========================================

    const drawerCliente = ref(false)
    const drawerConfirmar = ref(false)
    const dialogExitoso = ref(false)
    const dialogLimpiar = ref(false)

    const cargandoFormas = ref(false)
    const guardando = ref(false)
    const error = ref<string | null>(null)
    const errorFormas = ref<string | null>(null)

    const formasPago = ref<FormaPagoAnticipo[]>([])
    const resultado = shallowRef<RegistrarAnticipoRespuesta | null>(null)
    const operacionPendiente = shallowRef<RegistrarAnticipoPayload | null>(null)

    // ==========================================
    // CATÁLOGOS
    // ==========================================

    const usos = [
        {
            title: 'Uso general',
            value: 'GENERAL',
            descripcion: 'Saldo a favor para futuras compras y operaciones.',
        },
        {
            title: 'Pago de documentos por cobrar',
            value: 'PAGO_DXC',
            descripcion: 'Anticipo destinado al pago de DXC.',
        },
    ]

    // ==========================================
    // FORMATOS
    // ==========================================

    const dinero = (valor: number | string): string => {
        return new Intl.NumberFormat('es-HN', {
            style: 'currency',
            currency: 'HNL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(valor) || 0)
    }

    const nombreCliente = computed(() => {
        const cliente = clienteSeleccionado.value

        if (!cliente) return 'Sin seleccionar'

        return cliente.nombre_completo || [cliente.nombres, cliente.apellidos].filter(Boolean).join(' ')
    })

    const formaPagoSeleccionada = computed(() => {
        return formasPago.value.find(forma => String(forma.id) === String(formaPagoId.value)) ?? null
    })

    const usoSeleccionado = computed(() => {
        return usos.find(item => item.value === uso.value)
    })

    const montoNumerico = computed(() => Number(monto.value))

    const montoValido = computed(() => {
        return /^\d{1,7}(\.\d{1,2})?$/.test(monto.value.trim())
            && Number.isFinite(montoNumerico.value)
            && montoNumerico.value > 0
            && montoNumerico.value <= 9999999.99
    })

    const formularioBloqueado = computed(() => {
        return guardando.value || !!operacionPendiente.value || !!resultado.value
    })

    // ==========================================
    // VALIDAR ARCHIVO
    // ==========================================

    const errorArchivo = computed(() => {
        if (!archivo.value) return null

        const tipos = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

        if (!tipos.includes(archivo.value.type)) {
            return 'Selecciona un archivo PDF, JPG, PNG o WEBP.'
        }

        if (archivo.value.size > 15 * 1024 * 1024) {
            return 'El archivo no puede superar los 15 MB.'
        }

        if (archivo.value.size <= 0) {
            return 'El archivo seleccionado está vacío.'
        }

        return null
    })

    const formularioValido = computed(() => {
        return !!clienteSeleccionado.value?.slug
            && montoValido.value
            && !!formaPagoSeleccionada.value
            && ['GENERAL', 'PAGO_DXC'].includes(uso.value)
            && observacion.value.trim().length > 0
            && observacion.value.trim().length <= 150
            && !errorArchivo.value
            && !cargandoFormas.value
    })

    // ==========================================
    // RESUMEN
    // ==========================================

    const resumen = computed<ResumenAnticipo>(() => ({
        cliente: nombreCliente.value,
        identidad: clienteSeleccionado.value?.identidad || 'Sin identidad',
        uso: usoSeleccionado.value?.title || 'Sin seleccionar',
        formaPago: formaPagoSeleccionada.value?.nombre || 'Sin seleccionar',
        monto: dinero(montoNumerico.value),
        observacion: observacion.value.trim(),
        archivo: archivo.value?.name ?? null,
    }))

    // ==========================================
    // CARGAR FORMAS DE PAGO
    // ==========================================

    const cargarFormasPago = async () => {

        if (cargandoFormas.value) return

        cargandoFormas.value = true
        errorFormas.value = null

        try {
            formasPago.value = await service.obtenerFormasPago()

            if (!formaPagoSeleccionada.value && !operacionPendiente.value) {
                formaPagoId.value = null
            }

        } catch (e) {
            errorFormas.value = service.obtenerMensajeError(e)
        } finally {
            cargandoFormas.value = false
        }
    }

    // ==========================================
    // SELECCIONAR CLIENTE
    // ==========================================

    const seleccionarCliente = (cliente: ClienteBusqueda) => {

        if (formularioBloqueado.value) return

        if (!cliente?.slug) {
            error.value = 'El cliente seleccionado no tiene un identificador válido.'
            return
        }

        clienteSeleccionado.value = cliente
        drawerCliente.value = false
        error.value = null
    }

    const quitarCliente = () => {
        if (formularioBloqueado.value) return
        clienteSeleccionado.value = null
    }

    // ==========================================
    // SELECCIONAR ARCHIVO
    // ==========================================

    const seleccionarArchivo = (valor: File | File[] | null) => {

        if (formularioBloqueado.value) return

        archivo.value = Array.isArray(valor) ? valor[0] ?? null : valor
    }

    // ==========================================
    // REVISAR ANTICIPO
    // ==========================================

    const revisarAnticipo = () => {

        if (guardando.value || resultado.value) return

        if (!operacionPendiente.value && !formularioValido.value) {
            error.value = 'Completa correctamente todos los campos obligatorios.'
            return
        }

        error.value = null
        drawerConfirmar.value = true
    }

    // ==========================================
    // REGISTRAR
    // ==========================================

    const registrarAnticipo = async () => {

        if (guardando.value || resultado.value) return

        if (!operacionPendiente.value) {

            if (!formularioValido.value || !clienteSeleccionado.value?.slug || !formaPagoId.value) {
                error.value = 'El formulario no contiene todos los datos necesarios.'
                return
            }

            if (!globalThis.crypto?.randomUUID) {
                error.value = 'El navegador necesita una conexión HTTPS para generar el identificador de operación.'
                return
            }

            operacionPendiente.value = {
                cliente_slug: clienteSeleccionado.value.slug,
                monto: montoNumerico.value.toFixed(2),
                uso: uso.value,
                forma_pago_id: String(formaPagoId.value),
                observacion: observacion.value.trim(),
                operacion_uuid: crypto.randomUUID(),
                archivo: archivo.value,
            }
        }

        guardando.value = true
        error.value = null

        try {

            const respuesta = await service.registrar(operacionPendiente.value)

            resultado.value = respuesta
            drawerConfirmar.value = false
            dialogExitoso.value = true

        } catch (e) {

            error.value = service.obtenerMensajeError(e)

            // Conservar el UUID y los datos enviados.
            // No permitir crear otra operación por un timeout.

        } finally {
            guardando.value = false
        }
    }

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    const reiniciarFormulario = () => {

        clienteSeleccionado.value = null
        uso.value = 'GENERAL'
        monto.value = ''
        formaPagoId.value = null
        observacion.value = ''
        archivo.value = null

        error.value = null
        resultado.value = null
        operacionPendiente.value = null

        drawerCliente.value = false
        drawerConfirmar.value = false
        dialogExitoso.value = false
        dialogLimpiar.value = false
    }

    const limpiarFormulario = () => {
        if (guardando.value || operacionPendiente.value || resultado.value) return
        reiniciarFormulario()
    }

    const cerrarResultado = () => {
        if (guardando.value || !resultado.value?.registrado) return
        reiniciarFormulario()
    }

    return {
        clienteSeleccionado,
        uso,
        monto,
        formaPagoId,
        observacion,
        archivo,
        usos,
        formasPago,
        drawerCliente,
        drawerConfirmar,
        dialogExitoso,
        dialogLimpiar,
        cargandoFormas,
        guardando,
        error,
        errorFormas,
        resultado,
        operacionPendiente,
        nombreCliente,
        formaPagoSeleccionada,
        usoSeleccionado,
        montoNumerico,
        montoValido,
        errorArchivo,
        formularioValido,
        formularioBloqueado,
        resumen,
        dinero,
        cargarFormasPago,
        seleccionarCliente,
        quitarCliente,
        seleccionarArchivo,
        revisarAnticipo,
        registrarAnticipo,
        limpiarFormulario,
        cerrarResultado,
    }
}
