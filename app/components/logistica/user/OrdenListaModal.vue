<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { DireccionesService } from '~/services/direcciones.service'
import { LogisticaUserService } from '~/services/logistica/logistica_user.service'
import { useOrdenEntregaDocumento } from '~/composables/useOrdenEntregaDocumento'

interface DireccionCliente {
  id: number
  cliente_id: number
  colonia_id: number | null
  detalle: string | null
  lat: string | number | null
  lon: string | number | null
  colonia: { id: number; nombre: string } | null
  ciudad: { id: number; nombre: string } | null
  municipio: { id: number; nombre: string } | null
  departamento: { id: number; nombre: string } | null
  localidad: string
  texto: string
}

const props = withDefaults(
    defineProps<{
      modelValue: boolean
      orden: any | null
      direccionesCliente?: DireccionCliente[]
    }>(),
    {
      orden: null,
      direccionesCliente: () => []
    }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'actualizado'): void
}>()

const {
  fecthGlobal,
  loading: loadingDirecciones
} = DireccionesService()

const {
  actualizarDireccionEntrega,
  moverEnRuta
} = LogisticaUserService()

/*
|--------------------------------------------------------------------------
| DOCUMENTO ORDEN DE ENTREGA
|--------------------------------------------------------------------------
*/

const {
  imprimirOrdenEntrega,
  generandoOrdenEntrega
} = useOrdenEntregaDocumento()

const PISO_VENTA_ID = 1253

type TipoEntrega = 'registrada' | 'manual' | 'piso'
const tipoEntrega = ref<TipoEntrega>('registrada')
const searchDireccion = ref('')
const coloniaSeleccionada = ref<any>(null)
const resultadosDireccion = ref<any[]>([])
const direccionClienteSeleccionada = ref<DireccionCliente | null>(null)
const modalDireccionesCliente = ref(false)
const direccionManual = ref('')

const guardandoDireccion = ref(false)
const moviendoRuta = ref(false)
const confirmarRuta = ref(false)

const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit('update:modelValue', value)
  }
})

const orden = computed(() => props.orden)

/*
|--------------------------------------------------------------------------
| DATOS GENERALES
|--------------------------------------------------------------------------
*/

const clienteNombre = computed(() => {
  const cliente = orden.value?.venta?.cliente

  if (!cliente) {
    return 'Sin información'
  }

  return [
    cliente.nombres,
    cliente.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Sin información'
})

const colaboradorNombre = computed(() => {
  const colaborador =
      orden.value?.colaborador ||
      orden.value?.venta?.colaborador

  if (!colaborador) {
    return 'Sin información'
  }

  return [
    colaborador.nombres,
    colaborador.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Sin información'
})

const sucursalNombre = computed(() => {
  return orden.value?.venta?.sucursal?.nombre || 'Sin información'
})

const fechaProgramada = computed(() => {
  const fecha = orden.value?.fecha_programada

  if (!fecha) {
    return 'Sin información'
  }

  const partes = String(fecha)
      .substring(0, 10)
      .split('-')

  if (partes.length !== 3) {
    return fecha
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
})

/*
|--------------------------------------------------------------------------
| DIRECCIÓN ACTUAL
|--------------------------------------------------------------------------
*/

const coloniaActual = computed(() => {
  return orden.value?.colonia || null
})

const direccionActualTexto = computed(() => {
  const colonia = coloniaActual.value

  if (!colonia) {
    return 'Sin dirección asignada'
  }

  const ciudad =
      colonia.ciudade ||
      colonia.ciudad ||
      null

  const municipio =
      ciudad?.municipio || null

  const departamento =
      municipio?.departamento || null

  return [
    colonia.nombre,
    ciudad?.nombres || ciudad?.nombre,
    municipio?.nombre,
    departamento?.nombre
  ]
      .filter(Boolean)
      .join(' - ')
})

/*
|--------------------------------------------------------------------------
| ARTÍCULOS
|--------------------------------------------------------------------------
*/

const articulos = computed(() => {
  const facturas =
      orden.value?.venta?.facturas_contados || []

  return facturas.map((detalle: any) => {

    const articulo =
        detalle?.articulo ||
        detalle?.remision_articulo?.articulo ||
        null

    return {
      id: detalle?.id,

      codigo:
          articulo?.cod_sistema ||
          articulo?.codigo ||
          detalle?.articulo_id ||
          '---',

      articulo:
          articulo?.nombre_articulo ||
          articulo?.descripcion ||
          articulo?.detalle ||
          'Sin información',

      modelo:
          articulo?.modelo ||
          detalle?.modelo ||
          '---',

      cantidad:
          detalle?.cantidad || 1,

      serie:
          detalle?.remision_articulo?.serie_fabricante ||
          detalle?.serie_fabricante ||
          '---'
    }
  })
})

const totalArticulos = computed(() => {
  return articulos.value.reduce(
      (total: number, articulo: any) => {
        return total + Number(
            articulo.cantidad || 0
        )
      },
      0
  )
})

/*
|--------------------------------------------------------------------------
| CAMBIO DE DIRECCIÓN
|--------------------------------------------------------------------------
*/

const direccionesDisponibles = computed(() => Array.isArray(props.direccionesCliente) ? props.direccionesCliente : [])

const textoDireccionCliente = (direccion: DireccionCliente) => {
  if (direccion.texto) return direccion.texto
  return [direccion.detalle, direccion.localidad].filter(Boolean).join(' - ')
}

const getDireccionLabel = (item: any) => {
  if (!item) return ''
  return [item.colonia, item.ciudad, item.municipio, item.departamento].filter(Boolean).join(' - ')
}

const direccionSeleccionadaTexto = computed(() => {
  if (tipoEntrega.value === 'piso') return 'Entrega en piso de venta'
  if (tipoEntrega.value === 'registrada') {
    return direccionClienteSeleccionada.value ? textoDireccionCliente(direccionClienteSeleccionada.value) : ''
  }
  if (!coloniaSeleccionada.value) return ''
  return [direccionManual.value.trim(), getDireccionLabel(coloniaSeleccionada.value)].filter(Boolean).join(' - ')
})

const seleccionarDireccionCliente = (direccion: DireccionCliente) => {
  direccionClienteSeleccionada.value = direccion
  modalDireccionesCliente.value = false
}

const limpiarBusqueda = () => {
  searchDireccion.value = ''
  coloniaSeleccionada.value = null
  resultadosDireccion.value = []
  direccionManual.value = ''
}

const seleccionarTipoEntrega = (tipo: TipoEntrega) => {
  tipoEntrega.value = tipo
  direccionClienteSeleccionada.value = null
  limpiarBusqueda()
}

const buscarDireccionEnter = async () => {
  const search = searchDireccion.value?.trim()
  if (!search || search.length < 2) { resultadosDireccion.value = []; return }
  try {
    const response: any = await fecthGlobal(search)
    let resultados: any[] = []
    if (Array.isArray(response)) resultados = response
    else if (Array.isArray(response?.data)) resultados = response.data
    else if (Array.isArray(response?.colonias)) resultados = response.colonias
    resultadosDireccion.value = resultados
  } catch (error) {
    console.error('Error buscando direcciones:', error)
    resultadosDireccion.value = []
  }
}

const seleccionarColonia = (item: any) => {
  coloniaSeleccionada.value = item
  searchDireccion.value = getDireccionLabel(item)
  resultadosDireccion.value = []
}

const obtenerPayloadDireccion = () => {
  if (tipoEntrega.value === 'piso') {
    return { direccion_cliente_id: null, colonia_id: PISO_VENTA_ID, direccion_entrega: 'Entrega en piso de venta' }
  }
  if (tipoEntrega.value === 'registrada') {
    const direccion = direccionClienteSeleccionada.value
    if (!direccion?.id || !direccion?.colonia_id) return null
    const texto = textoDireccionCliente(direccion).trim()
    if (!texto) return null
    return { direccion_cliente_id: Number(direccion.id), colonia_id: Number(direccion.colonia_id), direccion_entrega: texto }
  }
  if (!coloniaSeleccionada.value?.colonia_id) return null
  const detalle = direccionManual.value.trim()
  if (detalle.length < 15) return null
  return { direccion_cliente_id: null, colonia_id: Number(coloniaSeleccionada.value.colonia_id), direccion_entrega: detalle }
}

const direccionCambio = computed(() => {
  const payload = obtenerPayloadDireccion()
  if (!payload) return false
  return Number(payload.colonia_id) !== Number(orden.value?.colonia_id) ||
      Number(payload.direccion_cliente_id || 0) !== Number(orden.value?.direccion_cliente_id || 0) ||
      String(payload.direccion_entrega || '').trim() !== String(orden.value?.direccion_entrega || '').trim()
})

const guardarCambioDireccion = async () => {
  if (!orden.value?.id) return
  const payload = obtenerPayloadDireccion()
  if (!payload) return
  guardandoDireccion.value = true
  try {
    await actualizarDireccionEntrega(orden.value.id, payload)
    emit('actualizado')
  } catch (error) {
    console.error('Error actualizando dirección de entrega:', error)
  } finally {
    guardandoDireccion.value = false
  }
}

/*
|--------------------------------------------------------------------------
| MOVER A RUTA
|--------------------------------------------------------------------------
*/

const solicitarMoverARuta = () => {
  confirmarRuta.value = true
}

const confirmarMoverARuta = async () => {
  if (!orden.value?.id) return
  moviendoRuta.value = true
  try {
    if (direccionCambio.value) {
      const payload = obtenerPayloadDireccion()
      if (!payload) return
      await actualizarDireccionEntrega(orden.value.id, payload)
    }
    await moverEnRuta(orden.value.id)
    confirmarRuta.value = false
    dialog.value = false
    emit('actualizado')
  } catch (error) {
    console.error('Error moviendo orden a ruta:', error)
  } finally {
    moviendoRuta.value = false
  }
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR ORDEN DE ENTREGA
|--------------------------------------------------------------------------
*/

const imprimir = async () => {

  /*
   * IMPORTANTE:
   *
   * Para generar el documento enviamos el COD
   * de OrdenEntrega.
   *
   * No enviamos:
   * - id
   * - venta_id
   * - slug de la venta
   */

  const codigoOrden =
      orden.value?.cod ||
      orden.value?.codigo

  if (!codigoOrden) {

    console.error(
        'La orden no contiene cod/codigo.'
    )

    return
  }

  await imprimirOrdenEntrega(
      codigoOrden
  )
}

/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {
  if (
      guardandoDireccion.value ||
      moviendoRuta.value ||
      generandoOrdenEntrega.value
  ) {
    return
  }

  dialog.value = false
}

/*
|--------------------------------------------------------------------------
| PREPARAR ORDEN
|--------------------------------------------------------------------------
*/

const prepararOrden = () => {
  modalDireccionesCliente.value = false
  direccionClienteSeleccionada.value = null
  limpiarBusqueda()
  if (!orden.value) { tipoEntrega.value = 'registrada'; return }
  if (Number(orden.value.colonia_id) === PISO_VENTA_ID) { tipoEntrega.value = 'piso'; return }
  if (orden.value.direccion_cliente_id) {
    tipoEntrega.value = 'registrada'
    direccionClienteSeleccionada.value = direccionesDisponibles.value.find((d: DireccionCliente) => Number(d.id) === Number(orden.value.direccion_cliente_id)) || null
    return
  }
  tipoEntrega.value = 'manual'
  direccionManual.value = String(orden.value.direccion_entrega || '')
}

watch(
    () => props.modelValue,
    (value) => {

      if (value) {
        prepararOrden()
      }

    }
)

watch(
    () => props.orden?.id,
    () => {

      if (props.modelValue) {
        prepararOrden()
      }

    }
)

watch(
    () => props.direccionesCliente,
    () => { if (props.modelValue) prepararOrden() },
    { deep: true }
)
</script>

<template>

  <v-dialog
      v-model="dialog"
      max-width="1120"
      persistent
  >

    <v-card class="modal-card">

      <!-- =========================================================
           HEADER
      ========================================================== -->

      <div class="modal-header">

        <div class="header-left">

          <div class="header-icon">

            <v-icon
                icon="mdi-truck-check-outline"
                size="30"
            />

          </div>

          <div>

            <div class="header-label">
              ORDEN LISTA PARA ENTREGAR
            </div>

            <div class="header-title">
              {{ orden?.cod || orden?.codigo || 'Orden de entrega' }}
            </div>

            <div class="header-description">
              La orden ya tiene una dirección de entrega.
              Puedes verificarla, cambiarla o mover la orden a ruta.
            </div>

          </div>

        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            :disabled="
            guardandoDireccion ||
            moviendoRuta ||
            generandoOrdenEntrega
          "
            @click="cerrar"
        />

      </div>

      <v-divider />

      <!-- =========================================================
           CONTENIDO
      ========================================================== -->

      <v-card-text class="modal-content">

        <!-- =======================================================
             INFORMACIÓN
        ======================================================== -->

        <section class="section-block">

          <div class="section-title">
            Información de la entrega
          </div>

          <div class="info-grid">

            <!-- SUCURSAL -->

            <div class="info-box">

              <div class="info-icon">

                <v-icon
                    icon="mdi-store-outline"
                    size="20"
                />

              </div>

              <div>

                <div class="info-label">
                  Sucursal
                </div>

                <div class="info-value">
                  {{ sucursalNombre }}
                </div>

              </div>

            </div>

            <!-- CLIENTE -->

            <div class="info-box">

              <div class="info-icon">

                <v-icon
                    icon="mdi-account-outline"
                    size="20"
                />

              </div>

              <div>

                <div class="info-label">
                  Cliente
                </div>

                <div class="info-value">
                  {{ clienteNombre }}
                </div>

              </div>

            </div>

            <!-- COLABORADOR -->

            <div class="info-box">

              <div class="info-icon">

                <v-icon
                    icon="mdi-account-hard-hat-outline"
                    size="20"
                />

              </div>

              <div>

                <div class="info-label">
                  Colaborador asignado
                </div>

                <div class="info-value">
                  {{ colaboradorNombre }}
                </div>

              </div>

            </div>

            <!-- FECHA -->

            <div class="info-box">

              <div class="info-icon">

                <v-icon
                    icon="mdi-calendar-outline"
                    size="20"
                />

              </div>

              <div>

                <div class="info-label">
                  Fecha programada
                </div>

                <div class="info-value">
                  {{ fechaProgramada }}
                </div>

              </div>

            </div>

          </div>

        </section>

        <!-- =======================================================
             ARTÍCULOS
        ======================================================== -->

        <section class="section-block">

          <div class="section-heading-row">

            <div>

              <div class="section-title">
                Artículos
              </div>

              <div class="section-description">
                Productos incluidos en esta orden de entrega.
              </div>

            </div>

            <div class="articles-count">

              <v-icon
                  icon="mdi-package-variant-closed"
                  size="17"
              />

              {{ totalArticulos }}

              {{
                totalArticulos === 1
                    ? 'artículo'
                    : 'artículos'
              }}

            </div>

          </div>

          <div class="articles-table">

            <div
                class="article-row article-header"
            >

              <div>
                CÓDIGO
              </div>

              <div>
                ARTÍCULO
              </div>

              <div>
                MODELO
              </div>

              <div>
                CANT.
              </div>

              <div>
                SERIE FABRICANTE
              </div>

            </div>

            <div
                v-for="articulo in articulos"
                :key="articulo.id"
                class="article-row"
            >

              <div class="article-code">
                {{ articulo.codigo }}
              </div>

              <div class="article-name">
                {{ articulo.articulo }}
              </div>

              <div class="article-model">
                {{ articulo.modelo }}
              </div>

              <div>

                <span class="quantity-badge">
                  {{ articulo.cantidad }}
                </span>

              </div>

              <div class="article-serie">

                <v-icon
                    v-if="
                    articulo.serie !== '---'
                  "
                    icon="mdi-barcode"
                    size="15"
                    class="mr-1"
                />

                {{ articulo.serie }}

              </div>

            </div>

            <div
                v-if="!articulos.length"
                class="empty-articles"
            >
              No hay artículos disponibles.
            </div>

          </div>

        </section>

        <!-- =======================================================
             DIRECCIÓN
        ======================================================== -->

        <section class="direccion-section">

          <div class="section-title">
            Dirección de entrega
          </div>

          <div class="section-description">
            Esta es la ubicación actualmente asignada a la orden.
          </div>

          <!-- DIRECCIÓN ACTUAL -->

          <div class="direccion-actual">

            <div class="direccion-actual-icon">

              <v-icon
                  icon="mdi-map-marker"
                  size="24"
              />

            </div>

            <div class="direccion-actual-content">

              <div class="direccion-actual-label">
                Dirección actual
              </div>

              <div class="direccion-actual-value">
                {{ direccionActualTexto }}
              </div>

            </div>

            <v-chip
                color="success"
                variant="tonal"
                size="small"
                prepend-icon="mdi-check-circle-outline"
            >
              Asignada
            </v-chip>

          </div>

          <v-divider class="my-5" />

          <!-- CAMBIAR DIRECCIÓN -->

          <div class="change-title">Cambiar dirección</div>
          <div class="change-description">Selecciona una dirección registrada, una dirección manual o entrega en piso de venta.</div>

          <v-radio-group v-model="tipoEntrega" inline hide-details class="delivery-type">
            <v-radio label="Dirección registrada" value="registrada" @click="seleccionarTipoEntrega('registrada')" />
            <v-radio label="Dirección manual" value="manual" @click="seleccionarTipoEntrega('manual')" />
            <v-radio label="Piso de venta" value="piso" @click="seleccionarTipoEntrega('piso')" />
          </v-radio-group>

          <div v-if="tipoEntrega === 'registrada'" class="search-wrapper">
            <v-btn block variant="outlined" color="primary" prepend-icon="mdi-map-marker-account-outline" @click="modalDireccionesCliente = true">Seleccionar dirección registrada</v-btn>
            <div v-if="direccionClienteSeleccionada" class="new-address-selected">
              <v-icon icon="mdi-map-marker-check-outline" size="21" />
              <div><div class="new-address-label">Dirección seleccionada</div><div class="new-address-value">{{ direccionSeleccionadaTexto }}</div></div>
            </div>
            <div v-else-if="!direccionesDisponibles.length" class="search-hint">El cliente no tiene direcciones registradas.</div>
          </div>

          <div v-else-if="tipoEntrega === 'manual'" class="search-wrapper">
            <v-text-field v-model="searchDireccion" label="Buscar colonia de entrega" placeholder="Escribe la colonia y presiona Enter" variant="outlined" density="comfortable" prepend-inner-icon="mdi-map-marker-outline" append-inner-icon="mdi-magnify" clearable hide-details="auto" :loading="loadingDirecciones" @keydown.enter.prevent="buscarDireccionEnter" @click:append-inner="buscarDireccionEnter" @click:clear="limpiarBusqueda" />
            <div v-if="resultadosDireccion.length" class="search-results">
              <button v-for="item in resultadosDireccion" :key="item.colonia_id" type="button" class="search-result" @click="seleccionarColonia(item)">
                <div class="result-icon"><v-icon icon="mdi-map-marker-outline" size="20" /></div>
                <div class="result-content"><div class="result-colonia">{{ item.colonia }}</div><div class="result-location">{{ item.ciudad }}<template v-if="item.municipio"> · {{ item.municipio }}</template><template v-if="item.departamento"> · {{ item.departamento }}</template></div></div>
                <v-icon icon="mdi-chevron-right" size="20" />
              </button>
            </div>
            <div v-if="coloniaSeleccionada" class="new-address-selected"><v-icon icon="mdi-map-marker-check-outline" size="21" /><div><div class="new-address-label">Colonia seleccionada</div><div class="new-address-value">{{ getDireccionLabel(coloniaSeleccionada) }}</div></div></div>
            <v-textarea v-if="coloniaSeleccionada" v-model="direccionManual" class="mt-4" label="Detalle de la dirección de entrega" placeholder="Casa, calle, bloque, referencia, color, número..." variant="outlined" rows="3" auto-grow counter="1000" hint="Escribe al menos 15 caracteres." persistent-hint />
          </div>

          <div v-else class="piso-venta-box">
            <v-icon icon="mdi-store-check-outline" size="26" />
            <div><div class="piso-title">Entrega en piso de venta</div><div class="piso-description">Se asignará automáticamente <strong>Piso de Venta</strong>.</div></div>
          </div>

          <!-- GUARDAR CAMBIO -->

          <div
              v-if="direccionCambio"
              class="save-address-row"
          >

            <v-btn
                variant="outlined"
                color="primary"
                prepend-icon="mdi-content-save-outline"
                :loading="guardandoDireccion"
                :disabled="
                moviendoRuta ||
                generandoOrdenEntrega
              "
                @click="
                guardarCambioDireccion
              "
            >
              Guardar nueva dirección
            </v-btn>

          </div>

        </section>

      </v-card-text>

      <v-divider />

      <!-- =========================================================
           FOOTER
      ========================================================== -->

      <div class="modal-footer">

        <v-btn
            variant="text"
            :disabled="
            guardandoDireccion ||
            moviendoRuta ||
            generandoOrdenEntrega
          "
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <!-- IMPRIMIR ORDEN -->

        <v-btn
            variant="outlined"
            prepend-icon="mdi-printer-outline"
            :loading="generandoOrdenEntrega"
            :disabled="
            guardandoDireccion ||
            moviendoRuta
          "
            @click="imprimir"
        >
          Imprimir
        </v-btn>

        <!-- MOVER A RUTA -->

        <v-btn
            color="primary"
            prepend-icon="mdi-truck-fast-outline"
            :disabled="
            guardandoDireccion ||
            moviendoRuta ||
            generandoOrdenEntrega
          "
            @click="solicitarMoverARuta"
        >
          Mover a ruta
        </v-btn>

      </div>

    </v-card>

  </v-dialog>


  <v-dialog v-model="modalDireccionesCliente" max-width="760" persistent>
    <v-card class="confirm-card">
      <div class="confirm-header"><div><div class="confirm-title">Direcciones registradas</div><div class="confirm-order">Selecciona la dirección que se usará para esta entrega.</div></div><v-spacer /><v-btn icon="mdi-close" variant="text" size="small" @click="modalDireccionesCliente = false" /></div>
      <v-divider />
      <v-card-text class="confirm-content">
        <div v-if="!direccionesDisponibles.length" class="empty-articles">El cliente no tiene direcciones registradas.</div>
        <button v-for="direccion in direccionesDisponibles" v-else :key="direccion.id" type="button" class="search-result direccion-option" @click="seleccionarDireccionCliente(direccion)">
          <div class="result-icon"><v-icon icon="mdi-map-marker-outline" size="20" /></div>
          <div class="result-content"><div class="result-colonia">{{ direccion.detalle || 'Dirección registrada' }}</div><div v-if="direccion.localidad" class="result-location">{{ direccion.localidad }}</div></div>
          <v-icon icon="mdi-chevron-right" size="20" />
        </button>
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- =============================================================
       CONFIRMACIÓN MOVER A RUTA
  ============================================================== -->

  <v-dialog
      v-model="confirmarRuta"
      max-width="520"
      persistent
  >

    <v-card class="confirm-card">

      <div class="confirm-header">

        <div class="confirm-icon">

          <v-icon
              icon="mdi-truck-fast-outline"
              size="30"
          />

        </div>

        <div>

          <div class="confirm-title">
            Mover orden a ruta
          </div>

          <div class="confirm-order">
            {{ orden?.cod || orden?.codigo }}
          </div>

        </div>

      </div>

      <v-card-text class="confirm-content">

        <p>
          Al mover esta orden a ruta estás confirmando que
          <strong>
            los artículos de esta orden ya salieron para ser
            entregados al cliente.
          </strong>
        </p>

        <div class="confirm-warning">

          <v-icon
              icon="mdi-alert-circle-outline"
              size="22"
          />

          <span>
            La orden pasará de
            <strong>
              Lista para entregar
            </strong>
            a
            <strong>
              En ruta
            </strong>.
          </span>

        </div>

        <p class="confirm-question">
          ¿Estás seguro de continuar?
        </p>

      </v-card-text>

      <v-divider />

      <v-card-actions class="confirm-actions">

        <v-btn
            variant="text"
            :disabled="moviendoRuta"
            @click="
            confirmarRuta = false
          "
        >
          Cancelar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            prepend-icon="mdi-check"
            :loading="moviendoRuta"
            @click="
            confirmarMoverARuta
          "
        >
          Confirmar movimiento a ruta
        </v-btn>

      </v-card-actions>

    </v-card>

  </v-dialog>

</template>

<style scoped>
.modal-card {
  border-radius: 20px !important;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 28px;
}

.header-left {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.header-icon {
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  border-radius: 14px;
  background: #edf6ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-label {
  color: #7d8b9b;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.8px;
}

.header-title {
  margin-top: 3px;
  color: #273341;
  font-size: 28px;
  line-height: 1.15;
  font-weight: 800;
}

.header-description {
  margin-top: 7px;
  color: #74869a;
  font-size: 14px;
}

.modal-content {
  padding: 28px !important;
}

.section-block {
  margin-bottom: 28px;
}

.section-title {
  color: #273341;
  font-size: 20px;
  font-weight: 800;
}

.section-description {
  margin-top: 3px;
  color: #8292a5;
  font-size: 14px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 16px;
}

.info-box {
  min-height: 78px;
  padding: 14px 16px;
  border: 1px solid #dfe5eb;
  border-radius: 13px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.info-icon {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border: 1px solid #dfe5eb;
  border-radius: 10px;
  color: #74869a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-label {
  color: #93a0af;
  font-size: 12px;
}

.info-value {
  margin-top: 2px;
  color: #344252;
  font-size: 14px;
  font-weight: 700;
}

.section-heading-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
}

.articles-count {
  padding: 7px 12px;
  border-radius: 18px;
  background: #f0f4f7;
  color: #647689;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
}

.articles-table {
  margin-top: 14px;
  border: 1px solid #dfe5eb;
  border-radius: 13px;
  overflow: hidden;
}

.article-row {
  min-height: 56px;
  padding: 0 14px;
  display: grid;
  grid-template-columns: 120px 2fr 1.2fr 70px 1.5fr;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #e7ebef;
}

.article-row:last-child {
  border-bottom: 0;
}

.article-header {
  min-height: 44px;
  background: #f6f8fa;
  color: #718195;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.4px;
}

.article-code,
.article-name {
  color: #344252;
  font-size: 13px;
  font-weight: 700;
}

.article-model,
.article-serie {
  color: #617386;
  font-size: 12px;
}

.quantity-badge {
  min-width: 26px;
  height: 26px;
  padding: 0 8px;
  border-radius: 7px;
  background: #f0f4f7;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #536577;
  font-size: 12px;
  font-weight: 700;
}

.empty-articles {
  padding: 30px;
  text-align: center;
  color: #8a98a8;
}

.direccion-section {
  padding: 20px;
  border: 1px solid #dfe5eb;
  border-radius: 14px;
}

.direccion-actual {
  margin-top: 16px;
  padding: 16px;
  border-radius: 12px;
  background: #f6f9fc;
  border: 1px solid #dfe5eb;
  display: flex;
  align-items: center;
  gap: 14px;
}

.direccion-actual-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 11px;
  background: #eaf4ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.direccion-actual-content {
  min-width: 0;
  flex: 1;
}

.direccion-actual-label {
  color: #8998a8;
  font-size: 12px;
}

.direccion-actual-value {
  margin-top: 3px;
  color: #2e3d4d;
  font-size: 14px;
  font-weight: 700;
}

.change-title {
  color: #344252;
  font-size: 16px;
  font-weight: 700;
}

.change-description {
  margin-top: 3px;
  color: #8796a7;
  font-size: 13px;
}

.delivery-type {
  margin-top: 12px;
}

.search-wrapper {
  position: relative;
  margin-top: 12px;
}

.search-hint {
  padding: 11px 14px;
  color: #697b8e;
  font-size: 13px;
}

.search-results {
  margin-top: 5px;
  border: 1px solid #dfe5eb;
  border-radius: 10px;
  overflow: hidden;
}

.search-result {
  width: 100%;
  padding: 12px 14px;
  border: 0;
  border-bottom: 1px solid #e8edf1;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
}

.search-result:last-child {
  border-bottom: 0;
}

.search-result:hover {
  background: #f7f9fb;
}

.result-icon {
  color: #74869a;
}

.result-content {
  min-width: 0;
  flex: 1;
}

.result-colonia {
  color: #344252;
  font-size: 14px;
  font-weight: 700;
}

.result-location {
  margin-top: 2px;
  color: #8a98a8;
  font-size: 12px;
}

.new-address-selected {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #eef8ff;
  color: #1976d2;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.new-address-label {
  font-size: 11px;
  font-weight: 700;
}

.new-address-value {
  margin-top: 2px;
  color: #344252;
  font-size: 13px;
  font-weight: 700;
}

.piso-venta-box {
  margin-top: 12px;
  padding: 16px;
  border-radius: 11px;
  background: #f6f9fc;
  display: flex;
  gap: 13px;
  color: #1976d2;
}

.piso-title {
  color: #344252;
  font-weight: 700;
}

.piso-description {
  margin-top: 2px;
  color: #78899b;
  font-size: 13px;
}

.save-address-row {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.modal-footer {
  min-height: 76px;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.confirm-card {
  border-radius: 18px !important;
}

.confirm-header {
  padding: 24px 24px 10px;
  display: flex;
  gap: 14px;
  align-items: center;
}

.confirm-icon {
  width: 50px;
  height: 50px;
  border-radius: 13px;
  background: #edf6ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-title {
  color: #273341;
  font-size: 20px;
  font-weight: 800;
}

.confirm-order {
  margin-top: 2px;
  color: #7c8b9b;
  font-size: 13px;
  font-weight: 700;
}

.confirm-content {
  color: #536577;
  font-size: 14px;
  line-height: 1.6;
}

.confirm-warning {
  margin: 18px 0;
  padding: 14px;
  border-radius: 11px;
  background: #fff8e8;
  color: #8a6614;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.confirm-question {
  margin-bottom: 0;
  color: #344252;
  font-weight: 700;
}

.confirm-actions {
  padding: 14px 20px;
}

.direccion-option { border-radius: 10px; margin-bottom: 10px; }

@media (max-width: 800px) {

  .info-grid {
    grid-template-columns: 1fr;
  }

  .article-row {
    grid-template-columns: 90px 1fr;
  }

  .article-row > div:nth-child(3),
  .article-row > div:nth-child(4),
  .article-row > div:nth-child(5) {
    display: none;
  }

  .header-title {
    font-size: 23px;
  }

  .modal-content {
    padding: 20px !important;
  }

  .modal-footer {
    flex-wrap: wrap;
  }
}
</style>

