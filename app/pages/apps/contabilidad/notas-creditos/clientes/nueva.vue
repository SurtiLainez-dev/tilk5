<script setup lang="ts">
import AplicarNotaCuenta from '~/components/contabilidad/notas-creditos/clientes/AplicarNotaCuenta.vue'

import {
  computed,
  ref,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue'


const router = useRouter()

import DrawerBuscarCliente
  from '@app/components/clientes/DrawerBuscarCliente.vue'

import DrawerBuscarCuenta
  from '@app/components/tilk/ventas/drawers/DrawerBuscarCuenta.vue'

import type {
  ClienteBusqueda,
} from '@app/services/cliente/clientes.service'

import type {
  VentaCuentaActiva,
} from '@apptypes/response/ventas/VentasReponse'

import {
  useNuevaNotaCredito,
} from '@app/composables/contabilidad/useNuevaNotaCredito'

import {
  NotasCreditoClientesService,
} from '@app/services/contabilidad/notas-credito-clientes.service'

import type {
  CrearNotaCreditoPayload,
  NotaCreditoCreada,
} from '@apptypes/response/contabilidad/nota-credito-cliente.types'

// ==========================================
// INTERFACES
// ==========================================

type ModalidadNotaCredito =
    'SALDO_FAVOR' | 'CUENTA'

type UsoNotaCredito =
    'GENERAL' | 'PAGO_DXC'

// ==========================================
// SERVICES Y COMPOSABLES
// ==========================================

const servicio = NotasCreditoClientesService()

const {

  tipos: tiposNotaCredito,

  cargandoTipos,

  errorTipos,

  cargarTipos,

} = useNuevaNotaCredito()

// ==========================================
// CLIENTE Y CUENTA
// ==========================================

const drawerCliente = ref(false)

const drawerCuenta = ref(false)

const clienteSeleccionado =
    ref<ClienteBusqueda | null>(null)

const cuentaSeleccionada =
    ref<VentaCuentaActiva | null>(null)

const ventaSlug = computed(
    () => cuentaSeleccionada.value?.slug ?? null,
)

// ==========================================
// FORMULARIO
// ==========================================

const modalidad =
    ref<ModalidadNotaCredito>('SALDO_FAVOR')

const uso =
    ref<UsoNotaCredito>('GENERAL')

const tipoNotaCredito =
    ref<string | null>(null)

const monto =
    ref<string | number | null>(null)

const concepto = ref('')

const motivo = ref('')

const referencia = ref('')

const fechaVencimiento =
    ref<string | null>(null)

const archivo =
    ref<File | File[] | null>(null)

// ==========================================
// ESTADO DE LA OPERACIÓN
// ==========================================

const dialogConfirmar = ref(false)

const dialogLimpiar = ref(false)

const dialogExito = ref(false)

const error = ref<string | null>(null)

const guardando = ref(false)

const operacionPendiente = ref(false)

const operacionUuid =
    ref<string | null>(null)

const notaCreada =
    ref<NotaCreditoCreada | null>(null)

let payloadPendiente:
    CrearNotaCreditoPayload | null = null

const formularioBloqueado = computed(() => {

  return (

      guardando.value ||

      operacionPendiente.value ||

      !!notaCreada.value

  )

})

const puedeEditar = computed(() => {

  return (

      !!clienteSeleccionado.value?.slug &&

      !formularioBloqueado.value

  )

})

// ==========================================
// OPCIONES
// ==========================================

const modalidades = [

  {
    value: 'SALDO_FAVOR' as const,

    titulo: 'Saldo a favor',

    descripcion:
        'Crédito disponible para el cliente.',

    icono: 'mdi-wallet-plus-outline',
  },

  {
    value: 'CUENTA' as const,

    titulo: 'Aplicar a cuenta',

    descripcion:
        'Nota de crédito aplicada a una venta.',

    icono: 'mdi-file-document-edit-outline',
  },

]

const usos = [

  {
    title: 'Uso general',

    value: 'GENERAL',
  },

  {
    title: 'Pago DXC',

    value: 'PAGO_DXC',
  },

]

// ==========================================
// DESTINATARIOS INFORMATIVOS
// El backend administra los destinatarios.
// ==========================================

const destinatariosCorreo = [

  'marlon_santos@grupolainez.com',

  'tito_santos@grupolainez.com',

  'contabilidad@grupolainez.com',

]

// ==========================================
// FORMATO DE MONEDA
// ==========================================

const dinero = (
    valor: number | string | null | undefined,
): string => {

  const cantidad = Number(valor ?? 0)

  return new Intl.NumberFormat('es-HN', {

    style: 'currency',

    currency: 'HNL',

    minimumFractionDigits: 2,

    maximumFractionDigits: 2,

  }).format(

      Number.isFinite(cantidad)
          ? cantidad
          : 0,

  )

}

// ==========================================
// INFORMACIÓN DEL CLIENTE
// ==========================================

const tieneCliente = computed(
    () => !!clienteSeleccionado.value?.slug,
)

const nombreCliente = computed(() => {

  const cliente = clienteSeleccionado.value

  if (!cliente) {

    return 'Sin seleccionar'

  }

  return cliente.nombre_completo ||

      [
        cliente.nombres,
        cliente.apellidos,
      ]
          .filter(Boolean)
          .join(' ')

})

const telefonoCliente = computed(() => {

  const telefono =
      clienteSeleccionado.value?.telefono_principal

  if (!telefono) {

    return 'Sin teléfono registrado'

  }

  return [

    telefono.cod_pais
        ? `+${telefono.cod_pais}`
        : '',

    telefono.numero,

  ]
      .filter(Boolean)
      .join(' ')

})

// ==========================================
// MONTO
// ==========================================

const montoNumerico = computed(() => {

  const valor = Number(monto.value)

  return Number.isFinite(valor)
      ? valor
      : 0

})

const montoValido = computed(() => {

  const valor =
      String(monto.value ?? '').trim()

  return (

      /^\d{1,7}(\.\d{1,2})?$/.test(valor) &&

      montoNumerico.value > 0 &&

      montoNumerico.value <= 9999999.99

  )

})

// ==========================================
// TIPO DE NOTA
// ==========================================

const tipoSeleccionado = computed(() => {

  return tiposNotaCredito.value.find(

      tipo =>
          tipo.codigo === tipoNotaCredito.value,

  ) || null

})

const tituloModalidad = computed(() => {

  return modalidad.value === 'SALDO_FAVOR'

      ? 'Saldo a favor'

      : 'Aplicar a cuenta'

})

// ==========================================
// SALDOS
// ==========================================

const saldoActualCuenta = computed(() => {

  const saldo = Number(
      cuentaSeleccionada.value?.saldo_actual ?? 0,
  )

  return Number.isFinite(saldo)
      ? saldo
      : 0

})

const saldoEstimado = computed(() => {

  if (!cuentaSeleccionada.value) {

    return 0

  }

  return Math.max(

      0,

      saldoActualCuenta.value -
      Math.max(montoNumerico.value, 0),

  )

})

const montoSuperaSaldo = computed(() => {

  return (

      modalidad.value === 'CUENTA' &&

      !!cuentaSeleccionada.value &&

      montoNumerico.value >
      saldoActualCuenta.value

  )

})

// ==========================================
// DOCUMENTO ADJUNTO
// ==========================================

const documentoAdjunto = computed<
    File | null
>(() => {

  if (Array.isArray(archivo.value)) {

    return archivo.value[0] ?? null

  }

  return archivo.value

})

const errorArchivo = computed<
    string | null
>(() => {

  const documento = documentoAdjunto.value

  if (!documento) {

    return null

  }

  if (
      Array.isArray(archivo.value) &&
      archivo.value.length > 1
  ) {

    return 'Solo puedes adjuntar un documento.'

  }

  if (
      !/\.(pdf|jpg|jpeg|png)$/i.test(
          documento.name,
      )
  ) {

    return 'Solo se permiten archivos PDF, JPG y PNG.'

  }

  if (
      documento.size <= 0 ||
      documento.size > 10 * 1024 * 1024
  ) {

    return 'El archivo debe tener contenido y no superar 10 MB.'

  }

  return null

})

// ==========================================
// FECHA DE VENCIMIENTO
// ==========================================

const fechaActual = computed(() => {

  const partes =
      new Intl.DateTimeFormat('en-US', {

        timeZone: 'America/Tegucigalpa',

        year: 'numeric',

        month: '2-digit',

        day: '2-digit',

      }).formatToParts(new Date())

  const obtener = (tipo: string) =>

      partes.find(
          parte => parte.type === tipo,
      )?.value || ''

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`

})

const vencimientoValido = computed(() => {

  if (
      modalidad.value !== 'SALDO_FAVOR' ||
      !fechaVencimiento.value
  ) {

    return true

  }

  const fecha = fechaVencimiento.value

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {

    return false

  }

  const fechaParseada =
      new Date(`${fecha}T00:00:00Z`)

  return (

      Number.isFinite(fechaParseada.getTime()) &&

      fechaParseada.toISOString().slice(0, 10) === fecha &&

      fecha >= fechaActual.value

  )

})

// ==========================================
// VALIDACIONES
// ==========================================

const erroresFormulario = computed(() => {

  const errores: string[] = []

  if (!clienteSeleccionado.value?.slug) {

    errores.push(
        'Debes seleccionar un cliente.',
    )

  }

  if (
      !tipoSeleccionado.value ||
      cargandoTipos.value
  ) {

    errores.push(
        'Debes seleccionar el tipo de nota.',
    )

  }

  if (!montoValido.value) {

    errores.push(
        'Debes ingresar un monto válido.',
    )

  }

  if (!concepto.value.trim()) {

    errores.push(
        'Debes ingresar el concepto.',
    )

  }

  if (concepto.value.trim().length > 150) {

    errores.push(
        'El concepto supera los 150 caracteres.',
    )

  }

  if (!motivo.value.trim()) {

    errores.push(
        'Debes ingresar el motivo.',
    )

  }

  if (motivo.value.trim().length > 400) {

    errores.push(
        'El motivo supera los 400 caracteres.',
    )

  }

  if (referencia.value.trim().length > 20) {

    errores.push(
        'La referencia supera los 20 caracteres.',
    )

  }

  if (modalidad.value === 'CUENTA') {

    if (!cuentaSeleccionada.value?.slug) {

      errores.push(
          'Debes seleccionar una cuenta del cliente.',
      )

    } else if (
        saldoActualCuenta.value <= 0
    ) {

      errores.push(
          'La cuenta no tiene saldo pendiente.',
      )

    } else if (montoSuperaSaldo.value) {

      errores.push(
          'El monto supera el saldo actual de la cuenta.',
      )

    }

  }

  if (modalidad.value === 'SALDO_FAVOR') {

    if (
        uso.value !== 'GENERAL' &&
        uso.value !== 'PAGO_DXC'
    ) {

      errores.push(
          'Debes seleccionar el destino del crédito.',
      )

    }

    if (!vencimientoValido.value) {

      errores.push(
          'La fecha de vencimiento no es válida.',
      )

    }

  }

  if (errorArchivo.value) {

    errores.push(errorArchivo.value)

  }

  return errores

})

const formularioValido = computed(

    () => erroresFormulario.value.length === 0,

)

// ==========================================
// VALIDACIONES VISUALES
// ==========================================

const validaciones = computed(() => [

  {

    titulo: 'Cliente seleccionado',

    valido: tieneCliente.value,

  },

  {

    titulo: 'Tipo de nota seleccionado',

    valido: !!tipoSeleccionado.value,

  },

  {

    titulo: 'Monto válido',

    valido:
        montoValido.value &&
        !montoSuperaSaldo.value,

  },

  {

    titulo: 'Concepto y motivo',

    valido:

        !!concepto.value.trim() &&

        concepto.value.trim().length <= 150 &&

        !!motivo.value.trim() &&

        motivo.value.trim().length <= 400,

  },

  {

    titulo: 'Modalidad configurada',

    valido:

        modalidad.value === 'SALDO_FAVOR'

            ? (
                vencimientoValido.value &&
                (
                    uso.value === 'GENERAL' ||
                    uso.value === 'PAGO_DXC'
                )
            )

            : (
                !!ventaSlug.value &&
                saldoActualCuenta.value > 0
            ),

  },

  {

    titulo: 'Documento de respaldo',

    valido: !errorArchivo.value,

  },

])

// ==========================================
// BUSCAR CLIENTE
// ==========================================

const abrirBuscarCliente = (): void => {

  if (formularioBloqueado.value) return

  drawerCliente.value = true

}

// ==========================================
// SELECCIONAR CLIENTE
// ==========================================

const seleccionarCliente = (
    cliente: ClienteBusqueda,
): void => {

  if (formularioBloqueado.value) return

  clienteSeleccionado.value = {
    ...cliente,
  }

  drawerCliente.value = false

  error.value = null

}

// ==========================================
// QUITAR CLIENTE
// ==========================================

const quitarCliente = (): void => {

  if (formularioBloqueado.value) return

  clienteSeleccionado.value = null

  quitarCuenta()

  error.value = null

}

// ==========================================
// BUSCAR CUENTAS
// ==========================================

const abrirBuscarCuenta = (): void => {

  if (formularioBloqueado.value) return

  if (!clienteSeleccionado.value?.slug) {

    error.value =
        'Debes seleccionar un cliente primero.'

    return

  }

  if (modalidad.value !== 'CUENTA') {

    return

  }

  error.value = null

  drawerCuenta.value = true

}

// ==========================================
// SELECCIONAR CUENTA
// ==========================================

const seleccionarCuenta = (
    cuenta: VentaCuentaActiva,
): void => {

  if (formularioBloqueado.value) return

  if (!clienteSeleccionado.value?.slug) return

  if (modalidad.value !== 'CUENTA') return

  if (!cuenta.slug) {

    error.value =
        'La cuenta no tiene un identificador válido.'

    return

  }

  if (
      !Number.isFinite(Number(cuenta.saldo_actual)) ||
      Number(cuenta.saldo_actual) <= 0
  ) {

    error.value =
        'La cuenta no tiene saldo pendiente.'

    return

  }

  cuentaSeleccionada.value = {

    ...cuenta,

  }

  drawerCuenta.value = false

  error.value = null

}

// ==========================================
// QUITAR CUENTA
// ==========================================

const quitarCuenta = (): void => {

  cuentaSeleccionada.value = null

  drawerCuenta.value = false

}

// ==========================================
// CAMBIO DE CLIENTE
// ==========================================

watch(

    () => clienteSeleccionado.value?.slug,

    (actual, anterior) => {

      if (actual === anterior) return

      quitarCuenta()

    },

    {
      flush: 'sync',
    },

)

// ==========================================
// CAMBIAR MODALIDAD
// ==========================================

const cambiarModalidad = (
    valor: ModalidadNotaCredito,
): void => {

  if (!puedeEditar.value) return

  if (modalidad.value !== valor) {

    modalidad.value = valor

    quitarCuenta()

    tipoNotaCredito.value = null

    uso.value = 'GENERAL'

    fechaVencimiento.value = null

    error.value = null

  }

  if (valor === 'CUENTA') {

    abrirBuscarCuenta()

  }

}

// ==========================================
// REVISAR DOCUMENTO
// ==========================================

const revisarNotaCredito = (): void => {

  if (formularioBloqueado.value) return

  error.value = null

  if (!formularioValido.value) {

    error.value =
        erroresFormulario.value.join(' ')

    return

  }

  dialogConfirmar.value = true

}

// ==========================================
// CONSTRUIR PAYLOAD
// ==========================================

const construirPayload =
    (): CrearNotaCreditoPayload => {

      if (!clienteSeleccionado.value?.slug) {

        throw new Error(
            'Debes seleccionar un cliente.',
        )

      }

      if (!tipoNotaCredito.value) {

        throw new Error(
            'Debes seleccionar el tipo de nota.',
        )

      }

      if (!operacionUuid.value) {

        throw new Error(
            'No existe un identificador de operación.',
        )

      }

      return {

        operacion_uuid:
        operacionUuid.value,

        cliente_slug:
        clienteSeleccionado.value.slug,

        modalidad:
        modalidad.value,

        uso:
            modalidad.value === 'SALDO_FAVOR'

                ? uso.value

                : null,

        venta_slug:
            modalidad.value === 'CUENTA'

                ? ventaSlug.value

                : null,

        tipo_nota_credito_codigo:
        tipoNotaCredito.value,

        monto:
            montoNumerico.value.toFixed(2),

        concepto:
            concepto.value.trim(),

        motivo:
            motivo.value.trim(),

        referencia:
            referencia.value.trim() || null,

        fecha_vencimiento:
            modalidad.value === 'SALDO_FAVOR'

                ? fechaVencimiento.value || null

                : null,

        archivo:
        documentoAdjunto.value,

      }

    }

// ==========================================
// GUARDAR NOTA DE CRÉDITO
// ==========================================

const guardarNotaCredito =
    async (): Promise<void> => {

      if (
          guardando.value ||
          notaCreada.value
      ) {

        return

      }

      error.value = null

      // Solo construir una nueva operación
      // cuando no exista una solicitud pendiente.

      if (!payloadPendiente) {

        if (!formularioValido.value) {

          error.value =
              erroresFormulario.value.join(' ')

          dialogConfirmar.value = false

          return

        }

        try {

          operacionUuid.value =
              crypto.randomUUID()

          payloadPendiente =
              construirPayload()

        } catch (e: unknown) {

          error.value =
              servicio.obtenerMensajeError(e)

          operacionUuid.value = null

          return

        }

      }

      guardando.value = true

      operacionPendiente.value = true

      dialogConfirmar.value = false

      drawerCliente.value = false

      drawerCuenta.value = false

      try {

        const respuesta =
            await servicio.crear(
                payloadPendiente,
            )

        notaCreada.value = respuesta

        operacionPendiente.value = false

        payloadPendiente = null

        dialogExito.value = true

      } catch (e: unknown) {

        error.value =
            servicio.obtenerMensajeError(e)

        // Conservar los mismos datos y UUID.
        // No dar por hecho que la operación falló
        // antes de registrarse en la base de datos.

        operacionPendiente.value = true

      } finally {

        guardando.value = false

      }

    }

// ==========================================
// REINTENTAR OPERACIÓN
// ==========================================

const reintentarOperacion =
    async (): Promise<void> => {

      if (
          !operacionPendiente.value ||
          !payloadPendiente ||
          guardando.value
      ) {

        return

      }

      await guardarNotaCredito()

    }

// ==========================================
// LIMPIAR FORMULARIO
// ==========================================

const limpiarFormulario = (): void => {

  if (
      guardando.value ||
      operacionPendiente.value
  ) {

    return

  }

  clienteSeleccionado.value = null

  drawerCliente.value = false

  quitarCuenta()

  modalidad.value = 'SALDO_FAVOR'

  uso.value = 'GENERAL'

  tipoNotaCredito.value = null

  monto.value = null

  concepto.value = ''

  motivo.value = ''

  referencia.value = ''

  fechaVencimiento.value = null

  archivo.value = null

  error.value = null

  notaCreada.value = null

  operacionUuid.value = null

  payloadPendiente = null

  dialogConfirmar.value = false

  dialogLimpiar.value = false

  dialogExito.value = false

}

// ==========================================
// ESTADO DEL CORREO
// ==========================================

const estadoCorreo = computed(() => {

  switch (notaCreada.value?.correo_estado) {

    case 'ENVIADO':

      return 'Correo enviado'

    case 'PENDIENTE':

      return 'Correo pendiente de envío'

    case 'ERROR':

      return 'Error en el envío del correo'

    case 'SIN_CORREO':

      return 'Sin destinatarios disponibles'

    default:

      return 'Estado del correo no confirmado'

  }

})

// ==========================================
// EVITAR CERRAR EL NAVEGADOR DURANTE
// UNA OPERACIÓN PENDIENTE
// ==========================================

const prevenirSalida = (
    evento: BeforeUnloadEvent,
): void => {

  if (
      guardando.value ||
      operacionPendiente.value
  ) {

    evento.preventDefault()

    evento.returnValue = ''

  }

}

onMounted(() => {

  window.addEventListener(
      'beforeunload',
      prevenirSalida,
  )

})

onBeforeUnmount(() => {

  window.removeEventListener(
      'beforeunload',
      prevenirSalida,
  )

})

// La carga inicial del catálogo permanece
// administrada por useNuevaNotaCredito.

</script>

<template>

  <section class="nc-page">

    <!-- ================================= -->
    <!-- ENCABEZADO -->
    <!-- ================================= -->

    <header class="nc-header">

      <div class="nc-header-info">

        <div class="nc-header-icon">

          <v-icon
              icon="mdi-note-plus-outline"
              size="28"
          />

        </div>

        <div>

          <div class="nc-header-etiqueta">

            CONTABILIDAD / CLIENTES

          </div>

          <h1>Nueva nota de crédito</h1>

          <p>
            Emisión y aplicación de notas de crédito.
          </p>

        </div>

      </div>

      <v-chip
          :color="notaCreada ? 'success' : 'primary'"
          variant="tonal"
          :prepend-icon="
                    notaCreada
                        ? 'mdi-check-circle-outline'
                        : 'mdi-file-document-edit-outline'
                "
          size="small"
      >

        {{
          notaCreada
              ? notaCreada.codigo
              : 'Nuevo documento'
        }}

      </v-chip>

    </header>

    <!-- ================================= -->
    <!-- ERRORES -->
    <!-- ================================= -->

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        rounded="lg"
        closable
        class="mb-4"
        @click:close="error = null"
    >

      {{ error }}

    </v-alert>

    <!-- ================================= -->
    <!-- OPERACIÓN PENDIENTE -->
    <!-- ================================= -->

    <v-alert
        v-if="operacionPendiente && !guardando"
        type="warning"
        variant="tonal"
        class="mb-4"
        rounded="lg"
    >

      <div class="font-weight-bold mb-2">

        No se pudo confirmar la operación.

      </div>

      <p>

        La nota podría haberse registrado.

        No generes otra nota de crédito para esta
        misma operación.

      </p>

      <div class="text-caption mt-2">

        Operación: {{ operacionUuid }}

      </div>

      <v-btn
          color="warning"
          variant="flat"
          prepend-icon="mdi-refresh"
          class="mt-3"
          @click="reintentarOperacion"
      >

        Reintentar misma operación

      </v-btn>

    </v-alert>

    <!-- ================================= -->
    <!-- DOCUMENTO REGISTRADO -->
    <!-- ================================= -->

    <v-alert
        v-if="notaCreada"
        type="success"
        variant="tonal"
        rounded="lg"
        class="mb-4"
    >

      <div class="font-weight-bold">

        Nota de crédito registrada correctamente.

      </div>

      <div class="mt-1">

        Documento: {{ notaCreada.codigo }}

      </div>

      <div>

        Monto: {{ dinero(notaCreada.monto) }}

      </div>

      <div class="d-flex flex-wrap ga-2 mt-3">

        <v-btn
            v-if="notaCreada.url_comprobante"
            :href="notaCreada.url_comprobante"
            target="_blank"
            rel="noopener noreferrer"
            color="success"
            variant="outlined"
            prepend-icon="mdi-file-pdf-box"
            size="small"
        >

          Ver comprobante

        </v-btn>

        <v-btn
            color="success"
            variant="flat"
            prepend-icon="mdi-plus"
            size="small"
            @click="limpiarFormulario"
        >

          Nueva nota de crédito

        </v-btn>

      </div>

    </v-alert>

    <!-- ================================= -->
    <!-- CONTENIDO PRINCIPAL -->
    <!-- ================================= -->

    <div class="nc-layout">

      <main class="nc-formulario">

        <!-- ========================= -->
        <!-- CLIENTE -->
        <!-- ========================= -->

        <section class="nc-panel">

          <div class="nc-panel-header">

            <div class="nc-paso">

              01

            </div>

            <div class="flex-grow-1">

              <h2>Información del cliente</h2>

              <p>
                Selecciona el titular de la nota.
              </p>

            </div>

            <v-icon
                icon="mdi-account-outline"
                color="primary"
                size="23"
            />

          </div>

          <v-divider />

          <div class="nc-panel-body">

            <!-- SIN CLIENTE -->

            <div
                v-if="!clienteSeleccionado"
                class="nc-cliente-vacio"
            >

              <v-avatar
                  color="primary"
                  variant="tonal"
                  size="54"
              >

                <v-icon
                    icon="mdi-account-search-outline"
                    size="27"
                />

              </v-avatar>

              <div class="flex-grow-1">

                <div class="font-weight-bold">

                  Seleccionar cliente

                </div>

                <div class="text-caption text-medium-emphasis">

                  Es obligatorio cargar un cliente.

                </div>

              </div>

              <v-btn
                  class="nc-btn-cliente"
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-magnify"
                  :disabled="formularioBloqueado"
                  @click="abrirBuscarCliente"
              >

                Buscar cliente

              </v-btn>

            </div>

            <!-- CLIENTE SELECCIONADO -->

            <div
                v-else
                class="nc-cliente-seleccionado"
            >

              <div class="nc-cliente-principal">

                <v-avatar
                    color="primary"
                    variant="tonal"
                    size="54"
                >

                  <v-icon
                      icon="mdi-account-check-outline"
                      size="28"
                  />

                </v-avatar>

                <div class="nc-cliente-nombre">

                  <div class="text-caption text-medium-emphasis">

                    CLIENTE SELECCIONADO

                  </div>

                  <h3>

                    {{ nombreCliente }}

                  </h3>

                </div>

                <v-btn
                    icon="mdi-close-circle-outline"
                    color="error"
                    variant="text"
                    size="small"
                    title="Quitar cliente"
                    aria-label="Quitar cliente"
                    :disabled="formularioBloqueado"
                    @click="quitarCliente"
                />

              </div>

              <div class="nc-cliente-datos">

                <div>

                                    <span>

                                        <v-icon
                                            icon="mdi-card-account-details-outline"
                                            size="16"
                                        />

                                        Identidad

                                    </span>

                  <strong>

                    {{
                      clienteSeleccionado.identidad
                      || 'Sin identidad'
                    }}

                  </strong>

                </div>

                <div>

                                    <span>

                                        <v-icon
                                            icon="mdi-phone-outline"
                                            size="16"
                                        />

                                        Teléfono

                                    </span>

                  <strong>

                    {{ telefonoCliente }}

                  </strong>

                </div>

                <div class="nc-cliente-email">

                                    <span>

                                        <v-icon
                                            icon="mdi-email-outline"
                                            size="16"
                                        />

                                        Correo electrónico

                                    </span>

                  <strong>

                    {{
                      clienteSeleccionado.email
                      || 'Sin correo registrado'
                    }}

                  </strong>

                </div>

              </div>

              <div class="d-flex justify-end mt-3">

                <v-btn
                    color="primary"
                    variant="outlined"
                    size="small"
                    prepend-icon="mdi-account-switch-outline"
                    :disabled="formularioBloqueado"
                    @click="abrirBuscarCliente"
                >

                  Cambiar cliente

                </v-btn>

              </div>

            </div>

          </div>

        </section>

        <!-- ========================= -->
        <!-- MODALIDAD -->
        <!-- ========================= -->

        <section class="nc-panel">

          <div class="nc-panel-header">

            <div class="nc-paso">

              02

            </div>

            <div class="flex-grow-1">

              <h2>Modalidad de crédito</h2>

              <p>
                Define cómo se utilizará la nota.
              </p>

            </div>

            <v-icon
                icon="mdi-wallet-outline"
                color="primary"
                size="23"
            />

          </div>

          <v-divider />

          <div class="nc-panel-body">

            <div class="nc-modalidades">

              <button
                  v-for="opcion in modalidades"
                  :key="opcion.value"
                  type="button"
                  class="nc-modalidad"
                  :disabled="!puedeEditar"
                  :aria-pressed="
                                    modalidad === opcion.value
                                "
                  :class="{
                                    'nc-modalidad-activa':
                                        modalidad === opcion.value,
                                }"
                  @click="cambiarModalidad(opcion.value)"
              >

                <div class="nc-modalidad-top">

                  <v-icon
                      :icon="opcion.icono"
                      size="25"
                  />

                  <v-icon
                      :icon="
                                            modalidad === opcion.value
                                                ? 'mdi-radiobox-marked'
                                                : 'mdi-radiobox-blank'
                                        "
                      size="21"
                  />

                </div>

                <strong>

                  {{ opcion.titulo }}

                </strong>

                <small>

                  {{ opcion.descripcion }}

                </small>

              </button>

            </div>

            <!-- SALDO A FAVOR -->

            <template
                v-if="modalidad === 'SALDO_FAVOR'"
            >

              <v-alert
                  type="info"
                  variant="tonal"
                  density="compact"
                  class="mt-4 mb-4"
              >

                Se generará un crédito a favor del
                cliente sin aplicarlo inmediatamente
                a una venta.

              </v-alert>

              <v-row dense>

                <v-col
                    cols="12"
                    sm="6"
                >

                  <v-select
                      v-model="uso"
                      :items="usos"
                      label="Destino del crédito"
                      variant="outlined"
                      density="comfortable"
                      hide-details="auto"
                      :disabled="!puedeEditar"
                  />

                </v-col>

                <v-col
                    cols="12"
                    sm="6"
                >

                  <v-text-field
                      v-model="fechaVencimiento"
                      label="Fecha de vencimiento (opcional)"
                      type="date"
                      :min="fechaActual"
                      variant="outlined"
                      density="comfortable"
                      hide-details="auto"
                      clearable
                      :disabled="!puedeEditar"
                      :error="!vencimientoValido"
                      :error-messages="
                                            !vencimientoValido
                                                ? ['Fecha de vencimiento inválida']
                                                : []
                                        "
                  />

                </v-col>

              </v-row>

            </template>

            <!-- APLICAR A CUENTA -->

            <template v-else>

              <v-alert
                  type="info"
                  variant="tonal"
                  density="compact"
                  class="mt-4 mb-4"
              >

                La nota de crédito se aplicará
                directamente a una cuenta del cliente.

              </v-alert>

              <!-- SIN CUENTA -->

              <div
                  v-if="!cuentaSeleccionada"
                  class="nc-cuenta-vacia"
              >

                <v-icon
                    icon="mdi-file-search-outline"
                    size="38"
                    color="primary"
                />

                <div class="nc-cuenta-vacia-texto">

                  <strong>

                    Selecciona una cuenta

                  </strong>

                  <span>

                                        Consulta las cuentas activas
                                        del cliente.

                                    </span>

                </div>

                <v-btn
                    color="primary"
                    variant="flat"
                    prepend-icon="mdi-magnify"
                    :disabled="!puedeEditar"
                    @click="abrirBuscarCuenta"
                >

                  Buscar cuenta

                </v-btn>

              </div>

              <!-- CUENTA SELECCIONADA -->

              <div
                  v-else
                  class="nc-cuenta-elegida"
              >

                <div class="nc-cuenta-elegida-header">

                  <div class="nc-cuenta-elegida-info">

                    <div class="nc-cuenta-elegida-icon">

                      <v-icon
                          icon="mdi-file-check-outline"
                          size="26"
                      />

                    </div>

                    <div>

                                            <span>

                                                Cuenta seleccionada

                                            </span>

                      <h3>

                        {{ cuentaSeleccionada.cod }}

                      </h3>

                      <small>

                        {{
                          cuentaSeleccionada.tipo_venta_nombre
                        }}

                        ·

                        {{
                          cuentaSeleccionada.sucursal?.nombre
                          || 'Sin sucursal'
                        }}

                      </small>

                    </div>

                  </div>

                  <v-chip
                      :color="
                                            cuentaSeleccionada.estado === 2
                                                ? 'error'
                                                : cuentaSeleccionada.estado === 1
                                                    ? 'success'
                                                    : 'grey'
                                        "
                      size="small"
                      variant="tonal"
                  >

                    {{
                      cuentaSeleccionada.estado_nombre
                    }}

                  </v-chip>

                </div>

                <!-- SALDOS DE CUENTA -->

                <div class="nc-cuenta-elegida-saldos">

                  <div>

                    <span>Saldo actual</span>

                    <strong class="text-primary">

                      {{
                        dinero(
                            cuentaSeleccionada.saldo_actual
                        )
                      }}

                    </strong>

                  </div>

                  <div>

                    <span>Saldo capital</span>

                    <strong>

                      {{
                        dinero(
                            cuentaSeleccionada.saldo_actual_cap
                        )
                      }}

                    </strong>

                  </div>

                  <div>

                    <span>Mora</span>

                    <strong
                        :class="{
                                                'text-error':
                                                    cuentaSeleccionada.mora > 0
                                            }"
                    >

                      {{
                        dinero(
                            cuentaSeleccionada.mora
                        )
                      }}

                    </strong>

                  </div>

                  <div>

                    <span>Pagando</span>

                    <strong>

                      {{
                        dinero(
                            cuentaSeleccionada.pagando
                        )
                      }}

                    </strong>

                  </div>

                </div>

                <!-- INFORMACIÓN ADICIONAL -->

                <v-row dense>

                  <v-col
                      cols="12"
                      sm="6"
                  >

                    <div class="text-caption text-medium-emphasis">

                      Colaborador

                    </div>

                    <div class="font-weight-medium">

                      {{
                        cuentaSeleccionada.colaborador?.nombre_completo
                        || 'Sin asignar'
                      }}

                    </div>

                  </v-col>

                  <v-col
                      cols="6"
                      sm="3"
                  >

                    <div class="text-caption text-medium-emphasis">

                      Segmento

                    </div>

                    <div class="font-weight-medium">

                      {{
                        cuentaSeleccionada.segmento?.nombre
                        || 'Sin asignar'
                      }}

                    </div>

                  </v-col>

                  <v-col
                      cols="6"
                      sm="3"
                  >

                    <div class="text-caption text-medium-emphasis">

                      Portafolio

                    </div>

                    <div class="font-weight-medium">

                      {{
                        cuentaSeleccionada.portafolio?.nombre
                        || 'Sin asignar'
                      }}

                    </div>

                  </v-col>

                </v-row>

                <div class="nc-cuenta-elegida-actions">

                  <v-btn
                      color="primary"
                      variant="tonal"
                      prepend-icon="mdi-swap-horizontal"
                      size="small"
                      :disabled="!puedeEditar"
                      @click="abrirBuscarCuenta"
                  >

                    Cambiar cuenta

                  </v-btn>

                  <v-btn
                      color="error"
                      variant="text"
                      prepend-icon="mdi-close"
                      size="small"
                      :disabled="!puedeEditar"
                      @click="quitarCuenta"
                  >

                    Quitar

                  </v-btn>

                </div>

              </div>

              <!-- SALDO ESTIMADO -->

              <div
                  v-if="cuentaSeleccionada"
                  class="nc-saldos mt-4"
              >

                <div>

                  <span>Saldo actual</span>

                  <strong>

                    {{ dinero(saldoActualCuenta) }}

                  </strong>

                </div>

                <div>

                  <span>Nota de crédito</span>

                  <strong class="text-primary">

                    {{ dinero(montoNumerico) }}

                  </strong>

                </div>

                <div>

                  <span>Saldo estimado</span>

                  <strong class="text-success">

                    {{
                      montoSuperaSaldo
                          ? 'Monto inválido'
                          : dinero(saldoEstimado)
                    }}

                  </strong>

                </div>

              </div>

              <v-alert
                  v-if="montoSuperaSaldo"
                  type="error"
                  variant="tonal"
                  density="compact"
                  class="mt-3"
              >

                La nota de crédito no puede superar
                el saldo actual de la cuenta.

              </v-alert>

            </template>

          </div>

        </section>

        <!-- ========================= -->
        <!-- DATOS DEL DOCUMENTO -->
        <!-- ========================= -->

        <section class="nc-panel">

          <div class="nc-panel-header">

            <div class="nc-paso">

              03

            </div>

            <div class="flex-grow-1">

              <h2>Datos de la nota de crédito</h2>

              <p>
                Información financiera y justificación.
              </p>

            </div>

            <v-icon
                icon="mdi-file-document-edit-outline"
                color="primary"
                size="23"
            />

          </div>

          <v-divider />

          <div class="nc-panel-body">

            <v-row dense>

              <!-- TIPO -->

              <v-col
                  cols="12"
                  md="7"
              >

                <v-select
                    v-model="tipoNotaCredito"
                    :items="tiposNotaCredito"
                    item-title="nombre"
                    item-value="codigo"
                    label="Tipo de nota de crédito *"
                    prepend-inner-icon="mdi-format-list-bulleted"
                    variant="outlined"
                    density="comfortable"
                    hide-details="auto"
                    :loading="cargandoTipos"
                    :disabled="
                                        !puedeEditar ||
                                        cargandoTipos
                                    "
                    :error="!!errorTipos"
                    :error-messages="
                                        errorTipos
                                            ? [errorTipos]
                                            : []
                                    "
                    no-data-text="No hay tipos de notas disponibles"
                >

                  <template #append>

                    <v-btn
                        icon="mdi-refresh"
                        variant="text"
                        size="small"
                        title="Recargar tipos de notas"
                        :loading="cargandoTipos"
                        :disabled="formularioBloqueado"
                        @click.stop="cargarTipos"
                    />

                  </template>

                </v-select>

              </v-col>

              <!-- MONTO -->

              <v-col
                  cols="12"
                  md="5"
              >

                <v-text-field
                    v-model="monto"
                    label="Monto de la nota *"
                    prefix="L"
                    inputmode="decimal"
                    variant="outlined"
                    density="comfortable"
                    hide-details="auto"
                    :disabled="!puedeEditar"
                    :error="montoSuperaSaldo"
                    :error-messages="
                                        montoSuperaSaldo
                                            ? ['Supera el saldo de la cuenta']
                                            : []
                                    "
                    :rules="[
                                        () =>
                                            !monto ||
                                            montoValido ||
                                            'Monto inválido',
                                    ]"
                />

              </v-col>

              <!-- CONCEPTO -->

              <v-col cols="12">

                <v-text-field
                    v-model="concepto"
                    label="Concepto *"
                    placeholder="Concepto de la nota de crédito"
                    variant="outlined"
                    density="comfortable"
                    maxlength="150"
                    counter="150"
                    :disabled="!puedeEditar"
                />

              </v-col>

              <!-- MOTIVO -->

              <v-col cols="12">

                <v-textarea
                    v-model="motivo"
                    label="Motivo o justificación *"
                    placeholder="Describe el motivo de la emisión..."
                    variant="outlined"
                    density="comfortable"
                    rows="3"
                    auto-grow
                    maxlength="400"
                    counter="400"
                    :disabled="!puedeEditar"
                />

              </v-col>

              <!-- REFERENCIA -->

              <v-col cols="12">

                <v-text-field
                    v-model="referencia"
                    label="Referencia externa (opcional)"
                    placeholder="Número de documento o referencia"
                    prepend-inner-icon="mdi-pound"
                    variant="outlined"
                    density="comfortable"
                    maxlength="20"
                    counter="20"
                    :disabled="!puedeEditar"
                />

              </v-col>

              <!-- DOCUMENTO ADJUNTO -->

              <v-col cols="12">

                <v-file-input
                    v-model="archivo"
                    label="Documento de respaldo (opcional)"
                    prepend-icon=""
                    prepend-inner-icon="mdi-paperclip"
                    accept=".pdf,.jpg,.jpeg,.png"
                    variant="outlined"
                    density="comfortable"
                    show-size
                    clearable
                    hide-details="auto"
                    :disabled="!puedeEditar"
                    :error="!!errorArchivo"
                    :error-messages="
                                        errorArchivo
                                            ? [errorArchivo]
                                            : []
                                    "
                />

                <div class="text-caption text-medium-emphasis mt-1">

                  Formatos permitidos: PDF, JPG y PNG.

                  Máximo 10 MB.

                </div>

              </v-col>

            </v-row>

          </div>

        </section>

      </main>

      <!-- ============================= -->
      <!-- RESUMEN LATERAL -->
      <!-- ============================= -->

      <aside class="nc-sidebar">

        <section class="nc-panel nc-resumen">

          <div class="nc-panel-header">

            <v-icon
                icon="mdi-calculator-variant-outline"
                color="primary"
                size="25"
            />

            <div class="flex-grow-1">

              <h2>Resumen de la operación</h2>

              <p>Vista previa del documento.</p>

            </div>

          </div>

          <v-divider />

          <div class="nc-panel-body">

            <div class="nc-total">

                            <span>

                                MONTO DE LA NOTA DE CRÉDITO

                            </span>

              <strong>

                {{ dinero(montoNumerico) }}

              </strong>

            </div>

            <div class="nc-resumen-lista">

              <div>

                <span>Origen</span>

                <strong>Contabilidad</strong>

              </div>

              <div>

                <span>Modalidad</span>

                <strong>

                  {{ tituloModalidad }}

                </strong>

              </div>

              <div>

                <span>Cliente</span>

                <strong>

                  {{ nombreCliente }}

                </strong>

              </div>

              <div>

                <span>Tipo de nota</span>

                <strong>

                  {{
                    tipoSeleccionado?.nombre
                    || 'Sin seleccionar'
                  }}

                </strong>

              </div>

              <template
                  v-if="modalidad === 'SALDO_FAVOR'"
              >

                <div>

                  <span>Destino</span>

                  <strong>

                    {{
                      uso === 'GENERAL'
                          ? 'Uso general'
                          : 'Pago DXC'
                    }}

                  </strong>

                </div>

                <div>

                  <span>Vencimiento</span>

                  <strong>

                    {{
                      fechaVencimiento
                      || 'Sin vencimiento'
                    }}

                  </strong>

                </div>

              </template>

              <template v-else>

                <div>

                  <span>Cuenta</span>

                  <strong>

                    {{
                      cuentaSeleccionada?.cod
                      || 'Sin seleccionar'
                    }}

                  </strong>

                </div>

                <div>

                  <span>Saldo actual</span>

                  <strong>

                    {{
                      dinero(saldoActualCuenta)
                    }}

                  </strong>

                </div>

                <div>

                  <span>Saldo estimado</span>

                  <strong class="text-success">

                    {{
                      montoSuperaSaldo
                          ? 'Monto inválido'
                          : dinero(saldoEstimado)
                    }}

                  </strong>

                </div>

              </template>

              <div>

                <span>Documento adjunto</span>

                <strong>

                  {{
                    documentoAdjunto
                        ? 'Sí'
                        : 'No'
                  }}

                </strong>

              </div>

              <div v-if="notaCreada">

                <span>Documento</span>

                <strong class="text-success">

                  {{ notaCreada.codigo }}

                </strong>

              </div>

            </div>

            <v-divider class="my-4" />

            <!-- COMPROBANTE -->

            <div class="nc-documento-info">

              <v-icon
                  icon="mdi-file-pdf-box"
                  color="error"
                  size="25"
              />

              <div>

                <strong>Comprobante PDF</strong>

                <small>

                  {{
                    notaCreada?.url_comprobante
                        ? 'Comprobante disponible.'
                        : notaCreada
                            ? 'Comprobante aún no disponible.'
                            : 'Se generará al emitir la nota.'
                  }}

                </small>

              </div>

            </div>

            <!-- DESTINATARIOS -->

            <div class="nc-documento-info mt-3">

              <v-icon
                  icon="mdi-email-outline"
                  color="primary"
                  size="25"
              />

              <div class="flex-grow-1">

                <strong>

                  Destinatarios del correo

                </strong>

                <small
                    v-for="correo in destinatariosCorreo"
                    :key="correo"
                    class="d-block"
                    style="overflow-wrap: anywhere"
                >

                  {{ correo }}

                </small>

                <small
                    v-if="notaCreada"
                    class="mt-2"
                >

                  {{ estadoCorreo }}

                </small>

              </div>

            </div>

            <v-divider class="my-4" />

            <!-- ACCIONES -->

            <template v-if="notaCreada">

              <v-btn
                  v-if="notaCreada.url_comprobante"
                  block
                  color="success"
                  variant="outlined"
                  prepend-icon="mdi-file-pdf-box"
                  :href="notaCreada.url_comprobante"
                  target="_blank"
                  rel="noopener noreferrer"
              >

                Ver comprobante

              </v-btn>

              <v-btn
                  block
                  color="primary"
                  variant="flat"
                  class="mt-3"
                  prepend-icon="mdi-plus"
                  @click="limpiarFormulario"
              >

                Crear otra nota

              </v-btn>

            </template>

            <template
                v-else-if="operacionPendiente"
            >

              <v-btn
                  block
                  color="warning"
                  variant="flat"
                  prepend-icon="mdi-refresh"
                  :loading="guardando"
                  :disabled="guardando"
                  @click="reintentarOperacion"
              >

                {{
                  guardando
                      ? 'Procesando nota...'
                      : 'Reintentar operación'
                }}

              </v-btn>

            </template>

            <template v-else>

              <v-btn
                  block
                  color="primary"
                  variant="flat"
                  size="large"
                  prepend-icon="mdi-file-document-check-outline"
                  :disabled="
                                    !formularioValido ||
                                    formularioBloqueado
                                "
                  :loading="guardando"
                  @click="revisarNotaCredito"
              >

                Revisar nota de crédito

              </v-btn>

              <v-btn
                  block
                  class="mt-3"
                  color="secondary"
                  variant="outlined"
                  prepend-icon="mdi-refresh"
                  :disabled="formularioBloqueado"
                  @click="dialogLimpiar = true"
              >

                Limpiar formulario

              </v-btn>

            </template>

          </div>

        </section>

        <!-- VALIDACIONES -->

        <section class="nc-panel mt-4">

          <div class="nc-panel-body">

            <div class="font-weight-bold mb-3">

              Validación del documento

            </div>

            <div
                v-for="item in validaciones"
                :key="item.titulo"
                class="nc-validacion"
            >

              <v-icon
                  :icon="
                                    item.valido
                                        ? 'mdi-check-circle'
                                        : 'mdi-circle-outline'
                                "
                  :color="
                                    item.valido
                                        ? 'success'
                                        : 'grey'
                                "
                  size="19"
              />

              <span>

                                {{ item.titulo }}

                            </span>

            </div>

          </div>

        </section>

      </aside>

    </div>

    <!-- ================================= -->
    <!-- BUSCADOR GENERAL DE CLIENTES -->
    <!-- ================================= -->

    <DrawerBuscarCliente
        v-model="drawerCliente"
        @seleccionar="seleccionarCliente"
    />

    <!-- ================================= -->
    <!-- BUSCADOR GENERAL DE CUENTAS -->
    <!-- ================================= -->

    <DrawerBuscarCuenta
        v-model="drawerCuenta"
        :cliente-slug="
                clienteSeleccionado?.slug ?? null
            "
        :nombre-cliente="nombreCliente"
        :venta-slug="ventaSlug"
        @seleccionar="seleccionarCuenta"
    />

    <!-- ================================= -->
    <!-- CONFIRMAR LIMPIEZA -->
    <!-- ================================= -->

    <v-dialog
        v-model="dialogLimpiar"
        max-width="420"
    >

      <v-card rounded="lg">

        <v-card-title class="d-flex align-center ga-2">

          <v-icon
              icon="mdi-alert-circle-outline"
              color="warning"
          />

          Limpiar formulario

        </v-card-title>

        <v-card-text>

          Se eliminarán todos los datos ingresados
          en esta nota de crédito.

          ¿Deseas continuar?

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">

          <v-spacer />

          <v-btn
              variant="text"
              @click="dialogLimpiar = false"
          >

            Cancelar

          </v-btn>

          <v-btn
              color="error"
              variant="flat"
              :disabled="formularioBloqueado"
              @click="limpiarFormulario"
          >

            Limpiar

          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

    <!-- ================================= -->
    <!-- CONFIRMAR EMISIÓN -->
    <!-- ================================= -->

    <v-dialog
        v-model="dialogConfirmar"
        max-width="500"
        persistent
        scrollable
    >

      <v-card rounded="lg">

        <v-card-title class="d-flex align-center ga-2">

          <v-icon
              icon="mdi-file-document-check-outline"
              color="primary"
          />

          Confirmar nota de crédito

        </v-card-title>

        <v-divider />

        <v-card-text>

          <div class="nc-confirmacion-total">

                        <span>

                            Monto de la nota de crédito

                        </span>

            <strong>

              {{ dinero(montoNumerico) }}

            </strong>

          </div>

          <div class="nc-resumen-lista">

            <div>

              <span>Cliente</span>

              <strong>

                {{ nombreCliente }}

              </strong>

            </div>

            <div>

              <span>Modalidad</span>

              <strong>

                {{ tituloModalidad }}

              </strong>

            </div>

            <div>

              <span>Tipo de nota</span>

              <strong>

                {{ tipoSeleccionado?.nombre }}

              </strong>

            </div>

            <template
                v-if="modalidad === 'CUENTA'"
            >

              <div>

                <span>Cuenta</span>

                <strong>

                  {{
                    cuentaSeleccionada?.cod
                  }}

                </strong>

              </div>

              <div>

                <span>Saldo actual</span>

                <strong>

                  {{
                    dinero(saldoActualCuenta)
                  }}

                </strong>

              </div>

              <div>

                <span>Saldo estimado</span>

                <strong class="text-success">

                  {{
                    dinero(saldoEstimado)
                  }}

                </strong>

              </div>

            </template>

            <template v-else>

              <div>

                <span>Destino del crédito</span>

                <strong>

                  {{
                    uso === 'GENERAL'
                        ? 'Uso general'
                        : 'Pago DXC'
                  }}

                </strong>

              </div>

              <div>

                <span>Vencimiento</span>

                <strong>

                  {{
                    fechaVencimiento
                    || 'Sin vencimiento'
                  }}

                </strong>

              </div>

            </template>

            <div>

              <span>Concepto</span>

              <strong>

                {{ concepto }}

              </strong>

            </div>

            <div>

              <span>Motivo</span>

              <strong>

                {{ motivo }}

              </strong>

            </div>

            <div>

              <span>Referencia</span>

              <strong>

                {{ referencia || 'Sin referencia' }}

              </strong>

            </div>

            <div>

              <span>Documento adjunto</span>

              <strong>

                {{
                  documentoAdjunto?.name
                  || 'Sin documento'
                }}

              </strong>

            </div>

          </div>

          <v-alert
              type="warning"
              variant="tonal"
              density="compact"
              class="mt-4"
          >

            Verifica los datos antes de emitir.

            Esta operación tendrá efecto financiero.

          </v-alert>

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">

          <v-btn
              variant="outlined"
              :disabled="guardando"
              @click="dialogConfirmar = false"
          >

            Cancelar

          </v-btn>

          <v-spacer />

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-check-circle-outline"
              :loading="guardando"
              :disabled="
                            !formularioValido ||
                            formularioBloqueado
                        "
              @click="guardarNotaCredito"
          >

            Emitir nota

          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

    <!-- ================================= -->
    <!-- PROCESANDO OPERACIÓN -->
    <!-- ================================= -->

    <v-dialog
        :model-value="guardando"
        max-width="380"
        persistent
    >

      <v-card
          rounded="lg"
          class="pa-6 text-center"
      >

        <div class="d-flex justify-center mb-4">

          <v-progress-circular
              indeterminate
              color="primary"
              size="58"
              width="5"
          />

        </div>

        <h3>

          Procesando nota de crédito

        </h3>

        <p class="text-medium-emphasis mt-2">

          Estamos registrando la operación.

          No cierres la página.

        </p>

        <div class="text-caption mt-3">

          {{ dinero(montoNumerico) }}

        </div>

      </v-card>

    </v-dialog>

    <!-- ================================= -->
    <!-- REGISTRO EXITOSO -->
    <!-- ================================= -->

    <v-dialog
        v-model="dialogExito"
        max-width="470"
        persistent
        scrollable
    >

      <v-card
          v-if="notaCreada"
          rounded="lg"
      >

        <v-card-text class="pa-6">

          <div class="text-center">

            <v-avatar
                color="success"
                variant="tonal"
                size="78"
                class="mb-4"
            >

              <v-icon
                  icon="mdi-check-circle-outline"
                  size="48"
              />

            </v-avatar>

            <h2>

              Nota de crédito emitida

            </h2>

            <p class="text-medium-emphasis mt-2">

              La operación se registró correctamente.

            </p>

            <v-chip
                color="success"
                variant="tonal"
                class="mt-3"
            >

              {{ notaCreada.codigo }}

            </v-chip>

          </div>

          <div class="nc-confirmacion-total mt-4">

            <span>Monto registrado</span>

            <strong>

              {{ dinero(notaCreada.monto) }}

            </strong>

          </div>

          <div class="nc-resumen-lista">

            <div>

              <span>Cliente</span>

              <strong>

                {{ nombreCliente }}

              </strong>

            </div>

            <div>

              <span>Documento</span>

              <strong>

                {{ notaCreada.codigo }}

              </strong>

            </div>

            <div>

              <span>Modalidad</span>

              <strong>

                {{ tituloModalidad }}

              </strong>

            </div>

          </div>

          <v-alert
              :type="
                            notaCreada.correo_estado === 'ERROR'
                                ? 'warning'
                                : 'info'
                        "
              variant="tonal"
              density="compact"
              class="mt-4"
          >

            {{ estadoCorreo }}

          </v-alert>

          <v-btn
              v-if="notaCreada.url_comprobante"
              block
              color="primary"
              variant="outlined"
              prepend-icon="mdi-file-pdf-box"
              class="mt-4"
              :href="notaCreada.url_comprobante"
              target="_blank"
              rel="noopener noreferrer"
          >

            Ver comprobante PDF

          </v-btn>

          <AplicarNotaCuenta v-if="notaCreada.modalidad === 'CUENTA' && notaCreada.slug"
            :key="notaCreada.slug" :slug="notaCreada.slug" abrir-al-montar class="mt-3" />

          <v-btn
              block
              color="primary"
              variant="flat"
              prepend-icon="mdi-plus"
              class="mt-3"
              @click="limpiarFormulario"
          >

            Crear otra nota de crédito

          </v-btn>

          <v-btn
              block
              variant="text"
              class="mt-2"
              @click="dialogExito = false; router.push('/apps/contabilidad/notas-creditos/clientes')"
          >
            Cerrar
          </v-btn>

        </v-card-text>

      </v-card>

    </v-dialog>

  </section>

</template>

<style scoped src="@app/assets/css/nueva-nota-credito.css"></style>
