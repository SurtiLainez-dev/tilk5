<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { useCajaStore } from '@app/store/caja/caja.store'

const props = defineProps<{
  slug: string
}>()

const store = useCajaStore()
const { $api2 } = useNuxtApp()

type Movimiento = Record<string, any>
type TipoMovimiento = 'INGRESO' | 'EGRESO' | 'NEUTRO'

const busqueda = ref('')
const filtroTipo = ref('TODOS')
const filtroFormaPago = ref('TODAS')
const pagina = ref(1)
const porPagina = ref(15)

const drawerAbierto = ref(false)
const movimientoSeleccionado = ref<Movimiento | null>(null)

const cargandoPdf = ref(false)
const codigoPdfCargando = ref('')
const errorPdf = ref('')

const rutaPdfRecibo = (codigo: string) =>
    `/documentos/recibo/${encodeURIComponent(codigo)}/pdf`

// ===============================================
// FORMATOS
// ===============================================

const moneda = (valor: unknown): string => {
  const numero = Number(valor ?? 0)

  return `L ${new Intl.NumberFormat('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numero) ? numero : 0)}`
}

const textoSeguro = (
    valor: unknown,
    defecto = '',
): string => {
  if (valor === null || valor === undefined) {
    return defecto
  }

  return String(valor)
}

const fechaMovimiento = (valor: unknown): string => {
  if (!valor) return 'Sin fecha'
  return String(valor).slice(0, 10)
}

const fechaHoraMovimiento = (
    movimiento: Movimiento,
): string => {
  const fecha = fechaMovimiento(movimiento.fecha)
  const creado = textoSeguro(movimiento.created_at)

  if (creado.includes('T')) {
    return `${fecha} ${creado.slice(11, 19)}`
  }

  if (creado.includes(' ')) {
    return `${fecha} ${creado.split(' ')[1] || ''}`
  }

  return fecha
}

// ===============================================
// CLASIFICACION DE MOVIMIENTOS
//
// tipo = 0: INGRESO
// tipo = 1: EGRESO
//
// No depende de tipo_documento ni de efecto.
// ===============================================

const tipoMovimiento = (
    movimiento: Movimiento,
): TipoMovimiento => {
  const tipo = textoSeguro(movimiento?.tipo).trim()

  if (tipo === '0') return 'INGRESO'
  if (tipo === '1') return 'EGRESO'

  return 'NEUTRO'
}

const nombreTipo = (movimiento: Movimiento) => {
  const tipo = tipoMovimiento(movimiento)

  if (tipo === 'INGRESO') return 'Ingreso'
  if (tipo === 'EGRESO') return 'Egreso'

  return 'Neutro'
}

const colorTipo = (movimiento: Movimiento) => {
  const tipo = tipoMovimiento(movimiento)

  if (tipo === 'INGRESO') return 'success'
  if (tipo === 'EGRESO') return 'error'

  return 'secondary'
}

const iconoTipo = (movimiento: Movimiento) => {
  const tipo = tipoMovimiento(movimiento)

  if (tipo === 'INGRESO') return 'mdi-arrow-down-left'
  if (tipo === 'EGRESO') return 'mdi-arrow-up-right'

  return 'mdi-minus-circle-outline'
}

const signoMovimiento = (movimiento: Movimiento) => {
  const tipo = tipoMovimiento(movimiento)

  if (tipo === 'INGRESO') return '+'
  if (tipo === 'EGRESO') return '-'

  return ''
}

// ===============================================
// FORMAS DE PAGO
// ===============================================

const nombreFormaPago = (
    movimiento: Movimiento,
): string => {
  const forma = movimiento?.forma_pago

  if (typeof forma === 'string') {
    return forma.trim() || 'Sin forma de pago'
  }

  if (forma && typeof forma === 'object') {
    return textoSeguro(
        forma.nombre,
        'Sin forma de pago',
    ).trim() || 'Sin forma de pago'
  }

  return 'Sin forma de pago'
}

const esEfectivo = (movimiento: Movimiento): boolean => {
  const nombre = nombreFormaPago(movimiento)
      .trim()
      .toUpperCase()

  return nombre === 'EFECTIVO' || nombre === 'CASH'
}

const esTarjeta = (movimiento: Movimiento): boolean => {
  if (esEfectivo(movimiento)) return false

  const forma = movimiento?.forma_pago

  const indicador = textoSeguro(
      forma?.is_tarjeta,
  ).trim().toLowerCase()

  const nombre = nombreFormaPago(movimiento)
      .trim()
      .toUpperCase()

  return (
      indicador === '1' ||
      indicador === 'true' ||
      /^POS(?:\s|[-_]|$)/.test(nombre)
  )
}

const iconoFormaPago = (movimiento: Movimiento) => {
  if (esEfectivo(movimiento)) {
    return 'mdi-cash'
  }

  if (esTarjeta(movimiento)) {
    return 'mdi-credit-card-outline'
  }

  return 'mdi-wallet-outline'
}

// ===============================================
// DOCUMENTOS
// ===============================================

const codigoRecibo = (
    movimiento: Movimiento,
): string => {
  const codigo = textoSeguro(
      movimiento?.documento?.recibo?.codigo,
  ).trim()

  if (codigo) return codigo

  const tipoDocumento = Number(
      movimiento?.tipo_documento,
  )

  // Los anticipos y abonos tienen el codigo
  // del recibo en la referencia del historial.
  if (tipoDocumento === 2 || tipoDocumento === 5) {
    return textoSeguro(
        movimiento?.referencia,
    ).trim()
  }

  return ''
}

const codigoFactura = (movimiento: Movimiento) =>
    textoSeguro(
        movimiento?.documento?.factura?.contador,
    ).trim()

const referenciaMovimiento = (
    movimiento: Movimiento,
): string => {
  return (
      codigoRecibo(movimiento) ||
      codigoFactura(movimiento) ||
      textoSeguro(movimiento?.referencia) ||
      'Sin referencia'
  )
}

const descripcionMovimiento = (
    movimiento: Movimiento,
): string => {
  const documento = Number(
      movimiento?.tipo_documento,
  )

  // El tipo_documento 5 siempre es un anticipo.
  if (documento === 5) {
    return 'Anticipo de cliente'
  }

  const descripcion = textoSeguro(
      movimiento?.descripcion_tipo,
  ).trim()

  if (
      descripcion &&
      descripcion.toUpperCase() !== 'PENDIENTE DE IDENTIFICAR'
  ) {
    return descripcion
  }

  if (documento === 1) {
    return 'Factura de venta'
  }

  if (documento === 2) {
    return 'Recibo de abono de cuenta'
  }

  if (documento === 4) {
    return 'Egreso de caja'
  }

  if (documento === 6) {
    return 'Cierre de caja chica'
  }

  return descripcion || 'Movimiento de caja'
}

const tienePdf = (movimiento: Movimiento): boolean => {
  return (
      tipoMovimiento(movimiento) === 'INGRESO' &&
      codigoRecibo(movimiento).length > 0
  )
}

// ===============================================
// HISTORIAL EXISTENTE EN PINIA
// ===============================================

const cajaCoincide = computed(() => {
  const slugCaja = store.detalle?.caja?.slug

  return Boolean(
      slugCaja &&
      props.slug &&
      String(slugCaja) === String(props.slug),
  )
})

const historial = computed<Movimiento[]>(() => {
  if (!cajaCoincide.value) return []

  const datos = store.historial

  if (!Array.isArray(datos)) return []

  return datos
      .filter(
          (item): item is Movimiento =>
              item !== null &&
              typeof item === 'object',
      )
      .slice()
      .sort((a, b) => {
        const fechaA = textoSeguro(
            a.created_at || a.fecha,
        )

        const fechaB = textoSeguro(
            b.created_at || b.fecha,
        )

        return fechaB.localeCompare(fechaA)
      })
})

// ===============================================
// FILTROS
// ===============================================

const opcionesTipo = [
  {
    title: 'Todos los movimientos',
    value: 'TODOS',
  },
  {
    title: 'Solo ingresos',
    value: 'INGRESO',
  },
  {
    title: 'Solo egresos',
    value: 'EGRESO',
  },
  {
    title: 'Solo neutros',
    value: 'NEUTRO',
  },
]

const opcionesFormaPago = computed(() => {
  const nombres = Array.from(
      new Set(historial.value.map(nombreFormaPago)),
  ).sort((a, b) => a.localeCompare(b))

  return [
    {
      title: 'Todas las formas de pago',
      value: 'TODAS',
    },
    ...nombres.map(nombre => ({
      title: nombre,
      value: nombre,
    })),
  ]
})

const movimientosFiltrados = computed(() => {
  const texto = textoSeguro(busqueda.value)
      .trim()
      .toLowerCase()

  return historial.value.filter(movimiento => {
    const tipo = tipoMovimiento(movimiento)
    const forma = nombreFormaPago(movimiento)

    if (
        filtroTipo.value !== 'TODOS' &&
        tipo !== filtroTipo.value
    ) {
      return false
    }

    if (
        filtroFormaPago.value !== 'TODAS' &&
        forma !== filtroFormaPago.value
    ) {
      return false
    }

    if (!texto) return true

    const contenido = [
      descripcionMovimiento(movimiento),
      referenciaMovimiento(movimiento),
      forma,
      nombreTipo(movimiento),
      movimiento.referencia,
      fechaMovimiento(movimiento.fecha),
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

    return contenido.includes(texto)
  })
})

// ===============================================
// RESUMEN FINANCIERO
//
// Los calculos se realizan en centavos para
// evitar diferencias por decimales.
//
// EFECTIVO y POS se contabilizan por separado.
// ===============================================

const resumenFiltrado = computed(() => {
  let ingresos = 0
  let egresos = 0

  let ingresosEfectivo = 0
  let ingresosPos = 0
  let ingresosOtros = 0

  let egresosEfectivo = 0
  let egresosPos = 0
  let egresosOtros = 0

  let cantidadIngresos = 0
  let cantidadEgresos = 0
  let cantidadNeutros = 0

  let cantidadEfectivo = 0
  let cantidadPos = 0
  let cantidadOtros = 0

  const detallePos = new Map<string, {
    nombre: string
    ingresos: number
    egresos: number
    cantidad: number
  }>()

  for (const movimiento of movimientosFiltrados.value) {
    const tipo = tipoMovimiento(movimiento)

    const numero = Number(
        movimiento?.total ?? 0,
    )

    const total = Number.isFinite(numero)
        ? Math.round(Math.abs(numero) * 100)
        : 0

    const efectivo = esEfectivo(movimiento)
    const tarjeta = esTarjeta(movimiento)

    if (tipo === 'INGRESO') {
      ingresos += total
      cantidadIngresos++

      if (efectivo) {
        ingresosEfectivo += total
        cantidadEfectivo++
      } else if (tarjeta) {
        ingresosPos += total
        cantidadPos++
      } else {
        ingresosOtros += total
        cantidadOtros++
      }

    } else if (tipo === 'EGRESO') {
      egresos += total
      cantidadEgresos++

      if (efectivo) {
        egresosEfectivo += total
      } else if (tarjeta) {
        egresosPos += total
      } else {
        egresosOtros += total
      }

    } else {
      cantidadNeutros++
    }

    // Desglose dinamico de todos los POS.
    if (tarjeta && tipo !== 'NEUTRO') {
      const nombre = nombreFormaPago(movimiento)
      const clave = nombre.trim().toUpperCase()

      const registro = detallePos.get(clave) || {
        nombre,
        ingresos: 0,
        egresos: 0,
        cantidad: 0,
      }

      if (tipo === 'INGRESO') {
        registro.ingresos += total
        registro.cantidad++
      }

      if (tipo === 'EGRESO') {
        registro.egresos += total
      }

      detallePos.set(clave, registro)
    }
  }

  return {
    ingresos: ingresos / 100,
    egresos: egresos / 100,
    neto: (ingresos - egresos) / 100,

    ingresosEfectivo: ingresosEfectivo / 100,
    ingresosPos: ingresosPos / 100,
    ingresosOtros: ingresosOtros / 100,

    egresosEfectivo: egresosEfectivo / 100,
    egresosPos: egresosPos / 100,
    egresosOtros: egresosOtros / 100,

    netoEfectivo:
        (ingresosEfectivo - egresosEfectivo) / 100,

    netoPos:
        (ingresosPos - egresosPos) / 100,

    cantidadIngresos,
    cantidadEgresos,
    cantidadNeutros,

    cantidadEfectivo,
    cantidadPos,
    cantidadOtros,

    cantidad: movimientosFiltrados.value.length,

    detallePos: Array.from(detallePos.values())
        .map(registro => ({
          nombre: registro.nombre,
          ingresos: registro.ingresos / 100,
          egresos: registro.egresos / 100,
          neto:
              (registro.ingresos - registro.egresos) / 100,
          cantidad: registro.cantidad,
        }))
        .sort((a, b) =>
            a.nombre.localeCompare(b.nombre),
        ),
  }
})

// ===============================================
// PAGINACION
// ===============================================

const totalPaginas = computed(() =>
    Math.max(
        1,
        Math.ceil(
            movimientosFiltrados.value.length /
            porPagina.value,
        ),
    ),
)

const movimientosPagina = computed(() => {
  const inicio = (pagina.value - 1) * porPagina.value

  return movimientosFiltrados.value.slice(
      inicio,
      inicio + porPagina.value,
  )
})

watch(
    [busqueda, filtroTipo, filtroFormaPago, porPagina],
    () => {
      pagina.value = 1
    },
)

watch(totalPaginas, total => {
  if (pagina.value > total) {
    pagina.value = total
  }
})

const limpiarFiltros = () => {
  busqueda.value = ''
  filtroTipo.value = 'TODOS'
  filtroFormaPago.value = 'TODAS'
  pagina.value = 1
}

const hayFiltros = computed(() =>
    textoSeguro(busqueda.value).trim() !== '' ||
    filtroTipo.value !== 'TODOS' ||
    filtroFormaPago.value !== 'TODAS',
)

const fechaConsulta = computed(() =>
    store.consulta?.fecha || 'Hoy',
)

// ===============================================
// DRAWER LATERAL
// ===============================================

const abrirInformacion = (movimiento: Movimiento) => {
  movimientoSeleccionado.value = movimiento
  errorPdf.value = ''
  drawerAbierto.value = true
}

const cerrarInformacion = () => {
  drawerAbierto.value = false
}

// ===============================================
// PDF CON LOADER
// ===============================================

const urlsPdf = new Set<string>()

const abrirPdf = async (movimiento: Movimiento) => {
  if (!import.meta.client) return
  if (!tienePdf(movimiento)) return
  if (cargandoPdf.value) return

  const codigo = codigoRecibo(movimiento)

  if (!codigo) return

  errorPdf.value = ''
  cargandoPdf.value = true
  codigoPdfCargando.value = codigo

  const ventana = window.open('', '_blank')

  if (ventana) {
    ventana.document.title = 'Cargando recibo'

    ventana.document.body.innerHTML = `
      <div style="
        font-family:Arial,sans-serif;
        text-align:center;
        padding:70px 20px;
        color:#243b58;
      ">
        <h2>Cargando recibo</h2>
        <p>Estamos preparando su documento PDF.</p>
        <p>Por favor, sea paciente.</p>
      </div>
    `
  }

  try {
    const respuesta = await $api2<Blob>(
        rutaPdfRecibo(codigo),
        {
          responseType: 'blob',
        },
    )

    let blob: Blob

    if (respuesta instanceof Blob) {
      blob = respuesta
    } else if (
        respuesta &&
        typeof respuesta === 'object' &&
        'data' in respuesta &&
        (respuesta as any).data instanceof Blob
    ) {
      blob = (respuesta as any).data
    } else {
      throw new Error(
          'El servidor no devolvió un PDF válido.',
      )
    }

    if (
        blob.type &&
        !blob.type.includes('pdf') &&
        !blob.type.includes('octet-stream')
    ) {
      throw new Error(
          'La respuesta recibida no corresponde a un PDF.',
      )
    }

    const firma = await blob
        .slice(0, 5)
        .text()

    if (firma !== '%PDF-') {
      throw new Error(
          'El documento recibido no es un PDF válido.',
      )
    }

    const documentoPdf = new Blob(
        [blob],
        {
          type: 'application/pdf',
        },
    )

    const url = URL.createObjectURL(documentoPdf)

    urlsPdf.add(url)

    if (ventana && !ventana.closed) {
      ventana.location.replace(url)
    } else {
      const enlace = document.createElement('a')

      enlace.href = url
      enlace.target = '_blank'
      enlace.rel = 'noopener noreferrer'

      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
    }

    window.setTimeout(() => {
      URL.revokeObjectURL(url)
      urlsPdf.delete(url)
    }, 120000)

  } catch (error: any) {
    if (ventana && !ventana.closed) {
      ventana.close()
    }

    console.error(
        'Error al cargar el PDF del recibo:',
        error,
    )

    errorPdf.value =
        error?.data?.message ||
        error?.message ||
        'No fue posible cargar el PDF del recibo.'

  } finally {
    cargandoPdf.value = false
    codigoPdfCargando.value = ''
  }
}

onBeforeUnmount(() => {
  drawerAbierto.value = false
})
</script>

<template>
  <section class="historial-hoy">

    <!-- ENCABEZADO -->

    <div class="pagina-encabezado">
      <div>
        <span class="subtitulo">
          TILK CLOUD / CAJA
        </span>

        <h2>Transacciones de hoy</h2>

        <p>
          Consulta los ingresos, egresos y formas de
          pago registrados durante el día.
        </p>
      </div>

      <v-chip
          color="primary"
          variant="tonal"
          size="small"
          prepend-icon="mdi-calendar-today"
      >
        {{ fechaConsulta }}
      </v-chip>
    </div>

    <!-- CAJA NO DISPONIBLE -->

    <v-alert
        v-if="!cajaCoincide"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      <strong>
        Historial de caja no disponible.
      </strong>

      <div class="mt-1">
        Ingresa al módulo Inicio para cargar
        los movimientos de esta caja.
      </div>
    </v-alert>

    <template v-else>

      <!-- RESUMEN FINANCIERO PRINCIPAL -->

      <div class="resumen-grid">

        <!-- INGRESOS EFECTIVO -->

        <div class="resumen-card ingreso">
          <div class="resumen-superior">
            <span>Ingresos en efectivo</span>

            <v-icon
                icon="mdi-cash-multiple"
                size="22"
                color="success"
            />
          </div>

          <strong>
            {{ moneda(resumenFiltrado.ingresosEfectivo) }}
          </strong>

          <small>
            {{ resumenFiltrado.cantidadEfectivo }}
            movimientos en efectivo
          </small>
        </div>

        <!-- INGRESOS POS -->

        <div class="resumen-card pos">
          <div class="resumen-superior">
            <span>Ingresos POS</span>

            <v-icon
                icon="mdi-credit-card-outline"
                size="22"
                color="primary"
            />
          </div>

          <strong>
            {{ moneda(resumenFiltrado.ingresosPos) }}
          </strong>

          <small>
            {{ resumenFiltrado.cantidadPos }}
            pagos con tarjeta
          </small>
        </div>

        <!-- EGRESOS -->

        <div class="resumen-card egreso">
          <div class="resumen-superior">
            <span>Egresos</span>

            <v-icon
                icon="mdi-arrow-up-right"
                size="22"
                color="error"
            />
          </div>

          <strong>
            {{ moneda(resumenFiltrado.egresos) }}
          </strong>

          <small>
            {{ resumenFiltrado.cantidadEgresos }}
            movimientos de egreso
          </small>
        </div>

        <!-- NETO EFECTIVO -->

        <div class="resumen-card neto">
          <div class="resumen-superior">
            <span>Neto en efectivo</span>

            <v-icon
                icon="mdi-cash-register"
                size="22"
                color="primary"
            />
          </div>

          <strong>
            {{ moneda(resumenFiltrado.netoEfectivo) }}
          </strong>

          <small>
            Efectivo recibido menos retirado
          </small>
        </div>

      </div>

      <!-- RESUMEN GENERAL -->

      <div class="totales-panel">

        <div class="total-item">
          <span>Total ingresos</span>

          <strong class="texto-ingreso">
            {{ moneda(resumenFiltrado.ingresos) }}
          </strong>
        </div>

        <div class="total-item">
          <span>Egresos en efectivo</span>

          <strong class="texto-egreso">
            {{ moneda(resumenFiltrado.egresosEfectivo) }}
          </strong>
        </div>

        <div class="total-item">
          <span>Otros ingresos</span>

          <strong>
            {{ moneda(resumenFiltrado.ingresosOtros) }}
          </strong>
        </div>

        <div class="total-item">
          <span>Neto general</span>

          <strong>
            {{ moneda(resumenFiltrado.neto) }}
          </strong>
        </div>

      </div>

      <!-- DESGLOSE DINAMICO DE POS -->

      <div
          v-if="resumenFiltrado.detallePos.length"
          class="pos-panel"
      >
        <div class="pos-encabezado">
          <div class="pos-icono">
            <v-icon
                icon="mdi-credit-card-multiple-outline"
                size="22"
            />
          </div>

          <div>
            <h3>Detalle de terminales POS</h3>

            <p>
              Ingresos registrados por terminal de pago.
            </p>
          </div>
        </div>

        <div class="pos-grid">

          <div
              v-for="pos in resumenFiltrado.detallePos"
              :key="pos.nombre"
              class="pos-item"
          >
            <div class="pos-item-superior">
              <v-icon
                  icon="mdi-credit-card-outline"
                  color="primary"
                  size="20"
              />

              <span>{{ pos.nombre }}</span>
            </div>

            <strong>
              {{ moneda(pos.ingresos) }}
            </strong>

            <small>
              {{ pos.cantidad }}
              {{ pos.cantidad === 1 ? 'transacción' : 'transacciones' }}
            </small>

            <template v-if="pos.egresos > 0">
              <div class="pos-extra">
                Egresos: {{ moneda(pos.egresos) }}
              </div>

              <div class="pos-extra">
                Neto: {{ moneda(pos.neto) }}
              </div>
            </template>
          </div>

        </div>
      </div>

      <!-- PANEL DE HISTORIAL -->

      <div class="panel">

        <div class="panel-titulo">
          <div>
            <h3>Historial de transacciones</h3>

            <p>
              {{ movimientosFiltrados.length }}
              movimientos encontrados
            </p>
          </div>

          <v-btn
              v-if="hayFiltros"
              color="primary"
              variant="text"
              size="small"
              prepend-icon="mdi-filter-remove-outline"
              @click="limpiarFiltros"
          >
            Limpiar filtros
          </v-btn>
        </div>

        <!-- FILTROS -->

        <div class="filtros-grid">

          <v-text-field
              v-model="busqueda"
              label="Buscar transacción"
              placeholder="Recibo, referencia o concepto"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
          />

          <v-select
              v-model="filtroTipo"
              label="Tipo de movimiento"
              :items="opcionesTipo"
              item-title="title"
              item-value="value"
              variant="outlined"
              density="compact"
              hide-details
          />

          <v-select
              v-model="filtroFormaPago"
              label="Forma de pago"
              :items="opcionesFormaPago"
              item-title="title"
              item-value="value"
              variant="outlined"
              density="compact"
              hide-details
          />

        </div>

        <v-alert
            v-if="errorPdf"
            type="error"
            variant="tonal"
            density="compact"
            closable
            class="mx-4 mb-3"
            @click:close="errorPdf = ''"
        >
          {{ errorPdf }}
        </v-alert>

        <!-- TABLA -->

        <div class="tabla-contenedor">

          <table class="tabla-transacciones">

            <thead>
            <tr>
              <th>Transacción</th>
              <th>Tipo</th>
              <th>Forma de pago</th>
              <th>Fecha</th>

              <th class="texto-derecha">
                Importe
              </th>

              <th class="texto-derecha">
                Acciones
              </th>
            </tr>
            </thead>

            <tbody>

            <tr
                v-for="(movimiento, index) in movimientosPagina"
                :key="`${referenciaMovimiento(movimiento)}-${index}`"
            >

              <!-- TRANSACCION -->

              <td>
                <div class="transaccion-info">

                  <div
                      class="transaccion-icono"
                      :class="tipoMovimiento(movimiento).toLowerCase()"
                  >
                    <v-icon
                        :icon="
                            Number(movimiento.tipo_documento) === 5
                              ? 'mdi-wallet-plus-outline'
                              : iconoTipo(movimiento)
                          "
                        size="19"
                    />
                  </div>

                  <div class="transaccion-texto">
                    <strong>
                      {{ descripcionMovimiento(movimiento) }}
                    </strong>

                    <small>
                      {{ referenciaMovimiento(movimiento) }}
                    </small>
                  </div>

                </div>
              </td>

              <!-- TIPO -->

              <td>
                <v-chip
                    :color="colorTipo(movimiento)"
                    variant="tonal"
                    size="x-small"
                >
                  {{ nombreTipo(movimiento) }}
                </v-chip>
              </td>

              <!-- FORMA DE PAGO -->

              <td>
                <div class="forma-pago-celda">

                  <v-icon
                      :icon="iconoFormaPago(movimiento)"
                      size="18"
                      :color="
                          esEfectivo(movimiento)
                            ? 'success'
                            : 'primary'
                        "
                  />

                  <span>
                      {{ nombreFormaPago(movimiento) }}
                    </span>

                </div>
              </td>

              <!-- FECHA -->

              <td class="fecha-celda">
                {{ fechaHoraMovimiento(movimiento) }}
              </td>

              <!-- IMPORTE -->

              <td class="texto-derecha">
                <strong
                    class="importe"
                    :class="{
                        'texto-ingreso':
                          tipoMovimiento(movimiento) === 'INGRESO',

                        'texto-egreso':
                          tipoMovimiento(movimiento) === 'EGRESO',
                      }"
                >
                  {{ signoMovimiento(movimiento) }}
                  {{ moneda(Math.abs(Number(movimiento.total ?? 0))) }}
                </strong>
              </td>

              <!-- ACCIONES -->

              <td>
                <div class="acciones-fila">

                  <v-btn
                      color="primary"
                      variant="tonal"
                      size="x-small"
                      prepend-icon="mdi-information-outline"
                      @click="abrirInformacion(movimiento)"
                  >
                    Ver información
                  </v-btn>

                  <v-btn
                      v-if="tienePdf(movimiento)"
                      color="error"
                      variant="outlined"
                      size="x-small"
                      :prepend-icon="
                          Number(movimiento.tipo_documento) === 5
                            ? 'mdi-printer-outline'
                            : 'mdi-file-pdf-box'
                        "
                      :loading="
                          cargandoPdf &&
                          codigoPdfCargando === codigoRecibo(movimiento)
                        "
                      :disabled="cargandoPdf"
                      @click="abrirPdf(movimiento)"
                  >
                    {{
                      Number(movimiento.tipo_documento) === 5
                          ? 'Imprimir'
                          : 'Ver PDF'
                    }}
                  </v-btn>

                </div>
              </td>

            </tr>

            <!-- SIN RESULTADOS -->

            <tr v-if="movimientosPagina.length === 0">
              <td colspan="6">

                <div class="sin-datos">

                  <v-icon
                      icon="mdi-text-box-search-outline"
                      size="36"
                  />

                  <strong>
                    No se encontraron transacciones
                  </strong>

                  <span>
                      No hay movimientos que coincidan
                      con los filtros seleccionados.
                    </span>

                </div>

              </td>
            </tr>

            </tbody>
          </table>
        </div>

        <!-- PAGINACION -->

        <div
            v-if="movimientosFiltrados.length > 0"
            class="tabla-pie"
        >
          <span>
            Mostrando
            {{ movimientosPagina.length }}
            de
            {{ movimientosFiltrados.length }}
            transacciones
          </span>

          <div class="paginacion-controles">

            <v-select
                v-model="porPagina"
                :items="[10, 15, 25, 50]"
                variant="outlined"
                density="compact"
                hide-details
                class="por-pagina"
            />

            <v-pagination
                v-model="pagina"
                :length="totalPaginas"
                :total-visible="4"
                density="compact"
                size="small"
            />

          </div>
        </div>

      </div>
    </template>

    <!-- ==========================================
         DRAWER LATERAL DERECHO
    =========================================== -->

    <Teleport to="body">

      <div
          v-if="drawerAbierto"
          class="drawer-overlay"
          @click.self="cerrarInformacion"
      >

        <aside
            class="detalle-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Información de la transacción"
        >

          <template v-if="movimientoSeleccionado">

            <!-- ENCABEZADO -->

            <div class="drawer-encabezado">

              <div>
                <span>DETALLE DE TRANSACCIÓN</span>

                <h3>Información del movimiento</h3>
              </div>

              <v-btn
                  icon="mdi-close"
                  variant="text"
                  size="small"
                  aria-label="Cerrar información"
                  @click="cerrarInformacion"
              />

            </div>

            <div class="drawer-contenido">

              <!-- TIPO -->

              <div class="drawer-tipo">

                <div
                    class="drawer-tipo-icono"
                    :class="
                      tipoMovimiento(
                        movimientoSeleccionado
                      ).toLowerCase()
                    "
                >
                  <v-icon
                      :icon="iconoTipo(movimientoSeleccionado)"
                      size="25"
                  />
                </div>

                <div class="drawer-tipo-texto">
                  <span>TIPO DE MOVIMIENTO</span>

                  <h4>
                    {{ nombreTipo(movimientoSeleccionado) }}
                  </h4>
                </div>

                <v-chip
                    :color="colorTipo(movimientoSeleccionado)"
                    size="small"
                    variant="tonal"
                >
                  {{ nombreTipo(movimientoSeleccionado) }}
                </v-chip>

              </div>

              <!-- IMPORTE -->

              <div class="drawer-importe">

                <span>IMPORTE DE LA TRANSACCIÓN</span>

                <strong
                    :class="{
                      'texto-ingreso':
                        tipoMovimiento(movimientoSeleccionado) === 'INGRESO',

                      'texto-egreso':
                        tipoMovimiento(movimientoSeleccionado) === 'EGRESO',
                    }"
                >
                  {{ signoMovimiento(movimientoSeleccionado) }}

                  {{
                    moneda(
                        Math.abs(
                            Number(movimientoSeleccionado.total ?? 0)
                        )
                    )
                  }}
                </strong>

              </div>

              <!-- INFORMACION GENERAL -->

              <div class="drawer-seccion">

                <h4>Información general</h4>

                <div class="dato-linea">
                  <span>Concepto</span>

                  <strong>
                    {{ descripcionMovimiento(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div class="dato-linea">
                  <span>Referencia</span>

                  <strong>
                    {{ referenciaMovimiento(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div class="dato-linea">
                  <span>Fecha</span>

                  <strong>
                    {{ fechaHoraMovimiento(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div class="dato-linea">
                  <span>Forma de pago</span>

                  <strong>
                    {{ nombreFormaPago(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div class="dato-linea">
                  <span>Clasificación del pago</span>

                  <strong>
                    {{
                      esEfectivo(movimientoSeleccionado)
                          ? 'Efectivo'
                          : esTarjeta(movimientoSeleccionado)
                              ? 'POS / Tarjeta'
                              : 'Otra forma de pago'
                    }}
                  </strong>
                </div>

                <div class="dato-linea">
                  <span>Tipo</span>

                  <strong>
                    {{ nombreTipo(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div
                    v-if="
                      Number(movimientoSeleccionado.tipo_documento) === 5
                    "
                    class="dato-linea"
                >
                  <span>Tipo de documento</span>

                  <strong>Anticipo de cliente</strong>
                </div>

                <div
                    v-if="codigoRecibo(movimientoSeleccionado)"
                    class="dato-linea"
                >
                  <span>Código de recibo</span>

                  <strong>
                    {{ codigoRecibo(movimientoSeleccionado) }}
                  </strong>
                </div>

                <div
                    v-if="codigoFactura(movimientoSeleccionado)"
                    class="dato-linea"
                >
                  <span>Factura</span>

                  <strong>
                    {{ codigoFactura(movimientoSeleccionado) }}
                  </strong>
                </div>

              </div>

              <!-- DOCUMENTOS -->

              <div class="drawer-seccion">

                <h4>Documentos disponibles</h4>

                <v-btn
                    v-if="tienePdf(movimientoSeleccionado)"
                    block
                    color="error"
                    variant="tonal"
                    prepend-icon="mdi-printer-outline"
                    :loading="cargandoPdf"
                    :disabled="cargandoPdf"
                    @click="abrirPdf(movimientoSeleccionado)"
                >
                  Ver e imprimir recibo
                </v-btn>

                <v-alert
                    v-else
                    type="info"
                    variant="tonal"
                    density="compact"
                >
                  No hay un PDF de recibo disponible
                  para esta transacción.
                </v-alert>

              </div>

              <v-alert
                  v-if="errorPdf"
                  type="error"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                {{ errorPdf }}
              </v-alert>

            </div>

          </template>

        </aside>

      </div>

    </Teleport>

    <!-- ==========================================
         LOADER DE RECIBO PDF
    =========================================== -->

    <Teleport to="body">

      <div
          v-if="cargandoPdf"
          class="pdf-loader-overlay"
          role="status"
          aria-live="polite"
      >

        <div class="pdf-loader-card">

          <div class="pdf-loader-icono">

            <v-progress-circular
                indeterminate
                color="primary"
                :size="62"
                :width="5"
            />

          </div>

          <h3>Cargando recibo</h3>

          <p>
            Estamos cargando la información
            de su recibo.
          </p>

          <p class="pdf-loader-paciencia">
            Por favor, sea paciente.
          </p>

          <div class="pdf-loader-documento">

            <v-icon
                icon="mdi-file-pdf-box"
                color="error"
                size="20"
            />

            <span>
              {{ codigoPdfCargando }}
            </span>

          </div>

          <div class="pdf-loader-estado">
            Preparando documento PDF...
          </div>

        </div>

      </div>

    </Teleport>

  </section>
</template>

<style scoped>
.historial-hoy {
  width: 100%;
  min-width: 0;
  container-type: inline-size;
}

.pagina-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 17px;
}

.subtitulo {
  color: #5481b8;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.pagina-encabezado h2 {
  margin: 4px 0;
  font-size: 23px;
  font-weight: 800;
  color: #203752;
}

.pagina-encabezado p {
  margin: 0;
  color: #8793a4;
  font-size: 11px;
}

/* ==========================================
   RESUMEN FINANCIERO
========================================== */

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.resumen-card {
  min-width: 0;
  padding: 15px 16px;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
}

.resumen-card.ingreso {
  background: #f1fbf5;
  border-color: #d9f2e3;
}

.resumen-card.pos {
  background: #f0f7ff;
  border-color: #dce9fb;
}

.resumen-card.egreso {
  background: #fff6f5;
  border-color: #fae3e0;
}

.resumen-card.neto {
  background: #eef7fc;
  border-color: #d8eaf5;
}

.resumen-superior {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 11px;
  color: #7f8b9c;
  font-size: 11px;
  font-weight: 600;
}

.resumen-card > strong {
  display: block;
  font-size: clamp(19px, 2vw, 25px);
  font-weight: 800;
  line-height: 1.25;
  color: #203752;
  overflow-wrap: anywhere;
}

.resumen-card > small {
  display: block;
  margin-top: 7px;
  color: #8793a4;
  font-size: 10px;
}

/* ==========================================
   TOTALES GENERALES
========================================== */

.totales-panel {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
  padding: 13px 0;
  margin-bottom: 14px;
}

.total-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 3px 16px;
  min-width: 0;
}

.total-item:not(:last-child) {
  border-right: 1px solid #e6ebf2;
}

.total-item span {
  color: #8793a4;
  font-size: 10px;
  font-weight: 600;
}

.total-item strong {
  color: #203752;
  font-size: 17px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

/* ==========================================
   TERMINALES POS
========================================== */

.pos-panel {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
  padding: 15px 17px;
  margin-bottom: 15px;
}

.pos-encabezado {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 13px;
}

.pos-icono {
  width: 39px;
  height: 39px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eaf4ff;
  color: #4285c7;
  border-radius: 10px;
  flex-shrink: 0;
}

.pos-encabezado h3 {
  margin: 0;
  font-size: 14px;
  color: #203752;
  font-weight: 800;
}

.pos-encabezado p {
  margin: 4px 0 0;
  font-size: 11px;
  color: #8793a4;
}

.pos-grid {
  display: grid;
  grid-template-columns: repeat(
      auto-fit,
      minmax(min(190px, 100%), 1fr)
  );
  gap: 10px;
}

.pos-item {
  min-width: 0;
  background: #f7faff;
  border: 1px solid #e2ebf6;
  border-radius: 9px;
  padding: 12px 14px;
}

.pos-item-superior {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 700;
  color: #60738e;
}

.pos-item > strong {
  display: block;
  color: #203752;
  font-size: 20px;
  font-weight: 800;
  margin-top: 7px;
  overflow-wrap: anywhere;
}

.pos-item > small {
  display: block;
  margin-top: 5px;
  font-size: 10px;
  color: #8793a4;
}

.pos-extra {
  margin-top: 6px;
  font-size: 10px;
  color: #60738e;
}

/* ==========================================
   PANEL DE HISTORIAL
========================================== */

.panel {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 13px;
  overflow: hidden;
  min-width: 0;
}

.panel-titulo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 18px 12px;
}

.panel-titulo h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #203752;
}

.panel-titulo p {
  margin: 4px 0 0;
  color: #8793a4;
  font-size: 11px;
}

.filtros-grid {
  display: grid;
  grid-template-columns:
      minmax(0, 1.5fr)
      minmax(0, 1fr)
      minmax(0, 1fr);
  gap: 12px;
  padding: 0 18px 16px;
}

.tabla-contenedor {
  width: 100%;
  overflow-x: auto;
}

.tabla-transacciones {
  width: 100%;
  min-width: 850px;
  border-collapse: collapse;
}

.tabla-transacciones th {
  padding: 12px 14px;
  background: #f8fafc;
  color: #718096;
  font-size: 10px;
  font-weight: 800;
  text-align: left;
  white-space: nowrap;
}

.tabla-transacciones td {
  padding: 12px 14px;
  border-top: 1px solid #edf0f5;
  font-size: 11px;
  vertical-align: middle;
}

.tabla-transacciones tbody tr:hover {
  background: #fafcff;
}

.texto-derecha {
  text-align: right !important;
}

.transaccion-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.transaccion-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: #edf3fc;
  color: #60738e;
}

.transaccion-icono.ingreso {
  background: #eaf8ef;
  color: #24965a;
}

.transaccion-icono.egreso {
  background: #fff0ee;
  color: #d15b4e;
}

.transaccion-texto {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.transaccion-texto strong {
  font-size: 11px;
  font-weight: 700;
  color: #203752;
}

.transaccion-texto small {
  color: #8793a4;
  font-size: 10px;
}

.forma-pago-celda {
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}

.fecha-celda {
  color: #8793a4;
  white-space: nowrap;
}

.importe {
  font-size: 12px;
  white-space: nowrap;
}

.texto-ingreso {
  color: #24965a !important;
}

.texto-egreso {
  color: #d15b4e !important;
}

.acciones-fila {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  white-space: nowrap;
}

.sin-datos {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 35px;
  color: #8793a4;
  text-align: center;
}

.sin-datos strong {
  color: #44536b;
  font-size: 13px;
}

.sin-datos span {
  font-size: 11px;
}

.tabla-pie {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid #edf0f5;
  color: #8793a4;
  font-size: 11px;
}

.paginacion-controles {
  display: flex;
  align-items: center;
  gap: 8px;
}

.por-pagina {
  width: 85px;
}

/* ==========================================
   DRAWER LATERAL
========================================== */

.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  display: flex;
  justify-content: flex-end;
  background: rgba(12, 24, 43, 0.48);
}

.detalle-drawer {
  width: 440px;
  max-width: 100vw;
  height: 100dvh;
  background: #fff;
  box-shadow: -12px 0 35px rgba(0, 0, 0, 0.14);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: entrarDrawer 0.22s ease-out;
}

@keyframes entrarDrawer {
  from {
    transform: translateX(100%);
  }

  to {
    transform: translateX(0);
  }
}

.drawer-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 19px;
  border-bottom: 1px solid #e6ebf2;
  flex-shrink: 0;
}

.drawer-encabezado span {
  font-size: 9px;
  font-weight: 800;
  color: #5481b8;
  letter-spacing: 1px;
}

.drawer-encabezado h3 {
  margin: 4px 0 0;
  font-size: 16px;
  font-weight: 800;
  color: #203752;
}

.drawer-contenido {
  padding: 18px;
  overflow-y: auto;
  min-height: 0;
  flex: 1;
}

.drawer-tipo {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px;
  background: #f8fafc;
  border-radius: 11px;
}

.drawer-tipo-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 43px;
  height: 43px;
  border-radius: 10px;
  background: #edf3fc;
  color: #60738e;
}

.drawer-tipo-icono.ingreso {
  background: #eaf8ef;
  color: #24965a;
}

.drawer-tipo-icono.egreso {
  background: #fff0ee;
  color: #d15b4e;
}

.drawer-tipo-texto {
  flex: 1;
  min-width: 0;
}

.drawer-tipo-texto span {
  font-size: 9px;
  color: #8793a4;
}

.drawer-tipo-texto h4 {
  margin: 3px 0 0;
  font-size: 14px;
  color: #203752;
}

.drawer-importe {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 0;
  border-bottom: 1px solid #e6ebf2;
}

.drawer-importe span {
  color: #8793a4;
  font-size: 10px;
  font-weight: 700;
}

.drawer-importe strong {
  font-size: 29px;
  font-weight: 800;
}

.drawer-seccion {
  margin-top: 23px;
}

.drawer-seccion h4 {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 800;
  color: #203752;
}

.dato-linea {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 0;
  border-bottom: 1px solid #edf0f5;
  font-size: 11px;
}

.dato-linea span {
  color: #8793a4;
  flex-shrink: 0;
}

.dato-linea strong {
  text-align: right;
  overflow-wrap: anywhere;
  color: #203752;
  min-width: 0;
}

/* ==========================================
   LOADER PDF
========================================== */

.pdf-loader-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(12, 24, 43, 0.72);
}

.pdf-loader-card {
  width: 360px;
  max-width: 100%;
  padding: 34px 26px;
  background: #fff;
  border-radius: 18px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.pdf-loader-icono {
  margin-bottom: 20px;
}

.pdf-loader-card h3 {
  margin: 0 0 12px;
  font-size: 21px;
  font-weight: 800;
  color: #203752;
}

.pdf-loader-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #718096;
}

.pdf-loader-paciencia {
  margin-top: 5px !important;
  font-weight: 700;
  color: #203752 !important;
}

.pdf-loader-documento {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  margin: 23px 0 15px;
  padding: 12px;
  background: #f7f9fc;
  border: 1px solid #e6ebf2;
  border-radius: 10px;
  color: #203752;
  font-size: 12px;
  font-weight: 800;
}

.pdf-loader-estado {
  color: #5481b8;
  font-size: 11px;
  font-weight: 700;
}

/* ==========================================
   RESPONSIVE SEGUN CONTENEDOR
========================================== */

@container (max-width: 1050px) {
  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .totales-panel {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 13px;
  }

  .total-item:nth-child(2) {
    border-right: none;
  }

  .filtros-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filtros-grid > :first-child {
    grid-column: 1 / -1;
  }
}

@container (max-width: 500px) {
  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .resumen-card {
    padding: 12px;
  }

  .resumen-card > strong {
    font-size: 19px;
  }

  .resumen-superior {
    font-size: 10px;
  }

  .total-item {
    padding: 3px 12px;
  }

  .total-item strong {
    font-size: 15px;
  }

  .pagina-encabezado {
    align-items: flex-start;
  }

  .pagina-encabezado h2 {
    font-size: 20px;
  }

  .filtros-grid {
    grid-template-columns: 1fr;
    padding: 0 12px 12px;
  }

  .filtros-grid > :first-child {
    grid-column: auto;
  }

  .tabla-pie {
    flex-direction: column;
    align-items: flex-start;
  }

  .acciones-fila {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 700px) {
  .detalle-drawer {
    width: 100%;
  }

  .drawer-importe strong {
    font-size: 24px;
  }
}

@media (max-width: 380px) {
  .resumen-card > strong {
    font-size: 17px;
  }

  .resumen-superior {
    gap: 4px;
  }
}
</style>
