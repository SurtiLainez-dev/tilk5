<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { DireccionesService } from '~/services/direcciones.service'
import { LogisticaUserService } from '~/services/logistica/logistica_user.service'

type TipoEntrega =
    | 'registrada'
    | 'sin_direccion'
    | 'piso'

interface DireccionCliente {
  id: number
  cliente_id: number
  colonia_id: number
  detalle: string | null
  lat?: string | number | null
  lon?: string | number | null

  localidad?: string | null
  texto?: string | null

  colonia?: {
    id: number
    nombre: string
  } | null

  ciudad?: {
    id: number
    nombre: string
  } | null

  municipio?: {
    id: number
    nombre: string
  } | null

  departamento?: {
    id: number
    nombre: string
  } | null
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
  asignarDireccionEntrega
} = LogisticaUserService()

const guardando = ref(false)

const tipoEntrega =
    ref<TipoEntrega>('registrada')

const busquedaLocalidad = ref('')
const localidades = ref<any[]>([])
const buscandoLocalidades = ref(false)

/*
|--------------------------------------------------------------------------
| MODAL DIRECCIONES
|--------------------------------------------------------------------------
*/

const modalDirecciones = ref(false)

const form = reactive<{
  direccion_cliente_id: number | null
  colonia_id: number | null
  direccion_entrega: string
}>({
  direccion_cliente_id: null,
  colonia_id: null,
  direccion_entrega: ''
})

const dialog = computed({
  get: () => props.modelValue,

  set: (value: boolean) => {
    emit(
        'update:modelValue',
        value
    )
  }
})

/*
|--------------------------------------------------------------------------
| ARTÍCULOS
|--------------------------------------------------------------------------
*/

const articulos = computed(() => {
  return props.orden
          ?.venta
          ?.facturas_contados
      ?? []
})

const cantidadTotalArticulos =
    computed(() => {

      return articulos.value.reduce(
          (
              total: number,
              detalle: any
          ) => {

            return total +
                Number(
                    detalle?.cantidad || 0
                )
          },
          0
      )
    })

/*
|--------------------------------------------------------------------------
| NOMBRE
|--------------------------------------------------------------------------
*/

const nombreCompleto = (
    persona: any
): string => {

  if (!persona) {
    return 'Sin información'
  }

  return [
    persona.nombres,
    persona.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Sin información'
}

/*
|--------------------------------------------------------------------------
| FECHA
|--------------------------------------------------------------------------
*/

const formatFecha = (
    fecha: string | null | undefined
): string => {

  if (!fecha) {
    return 'Sin información'
  }

  const partes = String(fecha)
      .substring(0, 10)
      .split('-')

  if (partes.length !== 3) {
    return String(fecha)
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

/*
|--------------------------------------------------------------------------
| SERIES
|--------------------------------------------------------------------------
*/

const obtenerSeries = (
    detalle: any
): string[] => {

  if (
      Number(detalle?.is_remision) !== 1
  ) {
    return []
  }

  const remision =
      detalle?.remision_articulo

  if (!remision) {
    return []
  }

  if (Array.isArray(remision)) {

    return remision
        .map(
            (item: any) =>
                item?.serie_fabricante
        )
        .filter(Boolean)
  }

  if (remision.serie_fabricante) {

    return [
      remision.serie_fabricante
    ]
  }

  return []
}

/*
|--------------------------------------------------------------------------
| DIRECCIONES
|--------------------------------------------------------------------------
*/

const direccionesDisponibles =
    computed(() => {

      return props.direccionesCliente ?? []
    })

const direccionSeleccionada =
    computed<DireccionCliente | null>(
        () => {

          if (
              !form.direccion_cliente_id
          ) {
            return null
          }

          return (
              direccionesDisponibles.value.find(
                  (direccion) =>
                      Number(direccion.id) ===
                      Number(
                          form.direccion_cliente_id
                      )
              ) ?? null
          )
        }
    )

const textoDireccionCliente = (
    direccion: DireccionCliente
): string => {

  /*
   * Para mostrar la dirección no queremos
   * imprimir el objeto completo.
   *
   * detalle contiene la dirección física.
   */

  return (
      direccion.detalle ||
      direccion.texto ||
      'Dirección sin detalle'
  )
}

const localidadDireccion = (
    direccion: DireccionCliente
): string => {

  if (direccion.localidad) {
    return direccion.localidad
  }

  return [
    direccion.colonia?.nombre,
    direccion.ciudad?.nombre,
    direccion.municipio?.nombre,
    direccion.departamento?.nombre
  ]
      .filter(Boolean)
      .join(' - ')
}

/*
|--------------------------------------------------------------------------
| ABRIR LISTA DE DIRECCIONES
|--------------------------------------------------------------------------
*/

const abrirModalDirecciones = () => {

  if (
      guardando.value ||
      !direccionesDisponibles.value.length
  ) {
    return
  }

  modalDirecciones.value = true
}

/*
|--------------------------------------------------------------------------
| SELECCIONAR DIRECCIÓN
|--------------------------------------------------------------------------
*/

const seleccionarDireccionCliente = (
    direccionId: number | null
) => {

  if (!direccionId) {

    form.direccion_cliente_id = null
    form.colonia_id = null
    form.direccion_entrega = ''

    return
  }

  const direccion =
      direccionesDisponibles.value.find(
          (item) =>
              Number(item.id) ===
              Number(direccionId)
      )

  if (!direccion) {
    return
  }

  form.direccion_cliente_id =
      Number(direccion.id)

  form.colonia_id =
      Number(direccion.colonia_id)

  form.direccion_entrega =
      String(
          direccion.detalle || ''
      )
}

const seleccionarDireccionModal = (
    direccion: DireccionCliente
) => {

  seleccionarDireccionCliente(
      Number(direccion.id)
  )

  /*
   * Solamente cerramos el modal pequeño.
   * El modal principal permanece abierto.
   */

  modalDirecciones.value = false
}

/*
|--------------------------------------------------------------------------
| LOCALIDAD
|--------------------------------------------------------------------------
*/

const nombreLocalidad = (
    item: any
): string => {

  if (!item) {
    return ''
  }

  return [
    item.colonia,
    item.ciudad,
    item.municipio,
    item.departamento
  ]
      .filter(Boolean)
      .join(' - ')
}

const buscarLocalidadEnter =
    async () => {

      const search =
          String(
              busquedaLocalidad.value || ''
          ).trim()

      if (search.length < 2) {

        localidades.value = []

        return
      }

      buscandoLocalidades.value = true

      try {

        const respuesta: any =
            await fecthGlobal(search)

        let resultados: any[] = []

        if (Array.isArray(respuesta)) {

          resultados = respuesta

        } else if (
            Array.isArray(
                respuesta?.data
            )
        ) {

          resultados =
              respuesta.data
        }

        localidades.value =
            resultados.map(
                (item: any) => ({
                  ...item,

                  label:
                      nombreLocalidad(item)
                })
            )

      } catch (error) {

        console.error(
            'Error buscando localidades:',
            error
        )

        localidades.value = []

      } finally {

        buscandoLocalidades.value =
            false
      }
    }

/*
|--------------------------------------------------------------------------
| CAMBIO TIPO ENTREGA
|--------------------------------------------------------------------------
*/

watch(
    tipoEntrega,

    (tipo) => {

      modalDirecciones.value = false

      /*
      |--------------------------------------------------------------------------
      | REGISTRADA
      |--------------------------------------------------------------------------
      */

      if (tipo === 'registrada') {

        busquedaLocalidad.value = ''
        localidades.value = []

        if (
            direccionesDisponibles
                .value.length === 1
        ) {

          seleccionarDireccionCliente(
              Number(
                  direccionesDisponibles
                      .value[0].id
              )
          )

          return
        }

        form.direccion_cliente_id = null
        form.colonia_id = null
        form.direccion_entrega = ''

        return
      }

      /*
      |--------------------------------------------------------------------------
      | SIN DIRECCIÓN
      |--------------------------------------------------------------------------
      */

      if (
          tipo ===
          'sin_direccion'
      ) {

        form.direccion_cliente_id = null
        form.colonia_id = null
        form.direccion_entrega = ''

        busquedaLocalidad.value = ''
        localidades.value = []

        return
      }

      /*
      |--------------------------------------------------------------------------
      | PISO
      |--------------------------------------------------------------------------
      */

      if (tipo === 'piso') {

        form.direccion_cliente_id = null

        /*
         * Piso de venta.
         */

        form.colonia_id = 1253

        form.direccion_entrega =
            'Entrega en piso de venta'

        busquedaLocalidad.value = ''
        localidades.value = []
      }
    }
)

/*
|--------------------------------------------------------------------------
| PREPARAR
|--------------------------------------------------------------------------
*/

const prepararOrden = () => {

  modalDirecciones.value = false

  form.direccion_cliente_id = null
  form.colonia_id = null
  form.direccion_entrega = ''

  busquedaLocalidad.value = ''
  localidades.value = []

  /*
   * Ya tiene dirección registrada.
   */

  if (
      props.orden?.direccion_cliente_id
  ) {

    tipoEntrega.value =
        'registrada'

    seleccionarDireccionCliente(
        Number(
            props.orden
                .direccion_cliente_id
        )
    )

    return
  }

  /*
   * Piso.
   */

  if (
      Number(
          props.orden?.colonia_id
      ) === 1253
  ) {

    tipoEntrega.value = 'piso'

    form.colonia_id = 1253

    form.direccion_entrega =
        props.orden?.direccion_entrega ||
        'Entrega en piso de venta'

    return
  }

  /*
   * Dirección manual.
   */

  if (
      props.orden?.colonia_id &&
      props.orden?.direccion_entrega
  ) {

    tipoEntrega.value =
        'sin_direccion'

    form.colonia_id =
        Number(
            props.orden.colonia_id
        )

    form.direccion_entrega =
        String(
            props.orden
                .direccion_entrega
        )

    return
  }

  /*
   * Nueva asignación.
   */

  if (
      direccionesDisponibles
          .value.length
  ) {

    tipoEntrega.value =
        'registrada'

    if (
        direccionesDisponibles
            .value.length === 1
    ) {

      seleccionarDireccionCliente(
          Number(
              direccionesDisponibles
                  .value[0].id
          )
      )
    }

    return
  }

  /*
   * No tiene direcciones.
   */

  tipoEntrega.value =
      'sin_direccion'
}

/*
|--------------------------------------------------------------------------
| WATCH
|--------------------------------------------------------------------------
*/

watch(
    () => props.modelValue,

    (abierto) => {

      if (!abierto) {

        modalDirecciones.value = false

        return
      }

      prepararOrden()
    }
)

watch(
    () => props.orden,

    (orden) => {

      if (
          orden &&
          props.modelValue
      ) {

        prepararOrden()
      }
    }
)

watch(
    () => props.direccionesCliente,

    () => {

      if (!props.modelValue) {
        return
      }

      prepararOrden()
    },

    {
      deep: true
    }
)

/*
|--------------------------------------------------------------------------
| VALIDACIÓN
|--------------------------------------------------------------------------
*/

const direccionManualValida =
    computed(() => {

      return (
          form.direccion_entrega
              .trim()
              .length >= 15
      )
    })

const formValido = computed(() => {

  if (!props.orden?.id) {
    return false
  }

  if (
      tipoEntrega.value ===
      'registrada'
  ) {

    return Boolean(
        form.direccion_cliente_id &&
        form.colonia_id &&
        form.direccion_entrega
    )
  }

  if (
      tipoEntrega.value ===
      'sin_direccion'
  ) {

    return Boolean(
        form.colonia_id &&
        direccionManualValida.value
    )
  }

  if (
      tipoEntrega.value ===
      'piso'
  ) {

    return Boolean(
        form.colonia_id === 1253 &&
        form.direccion_entrega
    )
  }

  return false
})

/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {

  if (guardando.value) {
    return
  }

  modalDirecciones.value = false
  dialog.value = false
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR
|--------------------------------------------------------------------------
*/

const imprimir = () => {

  if (!props.orden?.id) {
    return
  }

  console.log(
      'Imprimir orden:',
      props.orden.id
  )
}

/*
|--------------------------------------------------------------------------
| GUARDAR
|--------------------------------------------------------------------------
*/

const guardar = async () => {

  if (
      !props.orden?.id ||
      !formValido.value ||
      guardando.value
  ) {
    return
  }

  guardando.value = true

  try {

    await asignarDireccionEntrega(
        props.orden.id,
        {
          direccion_cliente_id:
          form.direccion_cliente_id,

          colonia_id:
              Number(
                  form.colonia_id
              ),

          direccion_entrega:
              form.direccion_entrega
                  .trim()
        }
    )

    emit('actualizado')

    dialog.value = false

  } catch (error) {

    console.error(
        'Error agregando dirección de entrega:',
        error
    )

  } finally {

    guardando.value = false
  }
}
</script>

<template>

  <!-- =========================================================
       MODAL PRINCIPAL
  ========================================================== -->

  <v-dialog
      v-model="dialog"
      max-width="1050"
      persistent
  >

    <v-card class="modal-card">

      <!-- HEADER -->

      <div class="modal-header">

        <div class="header-left">

          <div class="header-icon">

            <v-icon
                icon="mdi-map-marker-plus-outline"
                size="25"
            />

          </div>

          <div>

            <div class="header-label">
              DIRECCIÓN DE ENTREGA
            </div>

            <div class="header-title">
              {{
                orden?.cod ||
                'Orden de entrega'
              }}
            </div>

            <div class="header-message">
              Define la ubicación exacta donde será entregada esta orden.
            </div>

          </div>

        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            :disabled="guardando"
            @click="cerrar"
        />

      </div>

      <v-divider />

      <v-card-text class="modal-content">

        <!-- =====================================================
             INFORMACIÓN
        ====================================================== -->

        <div class="section-title">
          Información de la entrega
        </div>

        <div class="info-grid">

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
                {{
                  orden
                      ?.venta
                      ?.sucursal
                      ?.nombre
                  ||
                  'Sin información'
                }}
              </div>

            </div>

          </div>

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

                {{
                  nombreCompleto(
                      orden?.venta?.cliente
                  )
                }}

              </div>

            </div>

          </div>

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

                {{
                  nombreCompleto(
                      orden?.colaborador
                  )
                }}

              </div>

            </div>

          </div>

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

                {{
                  formatFecha(
                      orden?.fecha_programada
                  )
                }}

              </div>

            </div>

          </div>

        </div>

        <!-- =====================================================
             ARTÍCULOS
        ====================================================== -->

        <div class="articulos-header">

          <div>

            <div class="section-title">
              Artículos
            </div>

            <div class="section-description">
              Productos incluidos en esta orden de entrega.
            </div>

          </div>

          <div class="cantidad-badge">

            <v-icon
                icon="mdi-package-variant-closed"
                size="17"
            />

            {{ cantidadTotalArticulos }}

            {{
              cantidadTotalArticulos === 1
                  ? 'artículo'
                  : 'artículos'
            }}

          </div>

        </div>

        <div class="articulos-table">

          <div class="table-row table-header">
            <div>CÓDIGO</div>
            <div>ARTÍCULO</div>
            <div>MODELO</div>
            <div>CANT.</div>
            <div>SERIE FABRICANTE</div>
          </div>

          <div
              v-for="detalle in articulos"
              :key="detalle.id"
              class="table-row"
          >

            <div class="codigo">

              {{
                detalle
                    ?.articulo
                    ?.modelo
                ||
                detalle?.articulo_id
                ||
                '---'
              }}

            </div>

            <div class="articulo">

              {{
                detalle
                    ?.articulo
                    ?.nombre_articulo
                ||
                detalle
                    ?.articulo
                    ?.descripcion
                ||
                'Sin información'
              }}

            </div>

            <div>

              {{
                detalle
                    ?.articulo
                    ?.modelo
                ||
                '---'
              }}

            </div>

            <div>

              <span class="cantidad">
                {{ detalle?.cantidad ?? 0 }}
              </span>

            </div>

            <div>

              <template
                  v-if="
                    obtenerSeries(detalle)
                        .length
                  "
              >

                <div
                    v-for="
                      serie in
                      obtenerSeries(detalle)
                    "
                    :key="serie"
                    class="serie"
                >

                  <v-icon
                      icon="mdi-barcode"
                      size="15"
                  />

                  {{ serie }}

                </div>

              </template>

              <span
                  v-else
                  class="sin-serie"
              >
                ---
              </span>

            </div>

          </div>

        </div>

        <!-- =====================================================
             DIRECCIÓN
        ====================================================== -->

        <div class="direccion-box">

          <div class="direccion-header">

            <div class="direccion-icon">

              <v-icon
                  icon="mdi-map-marker-radius-outline"
                  size="23"
              />

            </div>

            <div>

              <div class="section-title">
                Dirección de entrega
              </div>

              <div class="section-description">
                Selecciona cómo y dónde será entregada esta orden.
              </div>

            </div>

          </div>

          <!-- ===================================================
               TIPO
          ==================================================== -->

          <v-radio-group
              v-model="tipoEntrega"
              hide-details
              class="tipo-entrega"
          >

            <div class="opciones-entrega">

              <label
                  class="opcion-entrega"
                  :class="{
                    activa:
                      tipoEntrega ===
                      'registrada'
                  }"
              >

                <v-radio
                    value="registrada"
                    color="primary"
                />

                <div>

                  <div class="opcion-title">
                    Dirección registrada
                  </div>

                  <div class="opcion-description">
                    Utilizar una dirección guardada del cliente.
                  </div>

                </div>

              </label>

              <label
                  class="opcion-entrega"
                  :class="{
                    activa:
                      tipoEntrega ===
                      'sin_direccion'
                  }"
              >

                <v-radio
                    value="sin_direccion"
                    color="primary"
                />

                <div>

                  <div class="opcion-title">
                    Cliente no tiene dirección agregada
                  </div>

                  <div class="opcion-description">
                    Escribir manualmente la dirección de entrega.
                  </div>

                </div>

              </label>

              <label
                  class="opcion-entrega"
                  :class="{
                    activa:
                      tipoEntrega ===
                      'piso'
                  }"
              >

                <v-radio
                    value="piso"
                    color="primary"
                />

                <div>

                  <div class="opcion-title">
                    Entregar en piso de venta
                  </div>

                  <div class="opcion-description">
                    El cliente recibirá los artículos en la tienda.
                  </div>

                </div>

              </label>

            </div>

          </v-radio-group>

          <!-- ===================================================
               DIRECCIÓN REGISTRADA
          ==================================================== -->

          <template
              v-if="
                tipoEntrega ===
                'registrada'
              "
          >

            <div
                v-if="
                  !direccionesDisponibles.length
                "
                class="warning-box"
            >

              <v-icon
                  icon="mdi-alert-circle-outline"
                  size="22"
              />

              <div>

                <div class="warning-title">
                  El cliente no tiene direcciones registradas
                </div>

                <div class="warning-text">
                  Selecciona "Cliente no tiene dirección agregada"
                  para ingresar una dirección manualmente.
                </div>

              </div>

            </div>

            <template v-else>

              <div class="fields-grid">

                <!-- DIRECCIÓN CLIENTE -->

                <div class="field-block field-full">

                  <div class="field-label">
                    Dirección del cliente
                  </div>

                  <!-- NO SELECCIONADA -->

                  <button
                      v-if="
                        !direccionSeleccionada
                      "
                      type="button"
                      class="direccion-selector"
                      :disabled="guardando"
                      @click="
                        abrirModalDirecciones
                      "
                  >

                    <div class="selector-icon">

                      <v-icon
                          icon="mdi-home-map-marker"
                          size="22"
                      />

                    </div>

                    <div class="selector-content">

                      <div class="selector-title">
                        Seleccionar dirección
                      </div>

                      <div class="selector-subtitle">

                        {{
                          direccionesDisponibles.length
                        }}

                        {{
                          direccionesDisponibles.length === 1
                              ? 'dirección disponible'
                              : 'direcciones disponibles'
                        }}

                      </div>

                    </div>

                    <v-icon
                        icon="mdi-chevron-right"
                        size="24"
                    />

                  </button>

                  <!-- SELECCIONADA -->

                  <button
                      v-else
                      type="button"
                      class="direccion-seleccionada"
                      :disabled="guardando"
                      @click="
                        abrirModalDirecciones
                      "
                  >

                    <div class="selector-icon selected">

                      <v-icon
                          icon="mdi-map-marker-check-outline"
                          size="22"
                      />

                    </div>

                    <div class="selector-content">

                      <div class="direccion-selected-label">
                        DIRECCIÓN SELECCIONADA
                      </div>

                      <div class="direccion-selected-text">

                        {{
                          textoDireccionCliente(
                              direccionSeleccionada
                          )
                        }}

                      </div>

                      <div class="direccion-selected-location">

                        <v-icon
                            icon="mdi-map-marker-outline"
                            size="15"
                        />

                        {{
                          localidadDireccion(
                              direccionSeleccionada
                          )
                        }}

                      </div>

                    </div>

                    <div class="cambiar-direccion">
                      Cambiar
                    </div>

                  </button>

                </div>

                <!-- LOCALIDAD -->

                <div class="field-block">

                  <div class="field-label">
                    Localidad de entrega
                  </div>

                  <v-text-field
                      :model-value="
                        direccionSeleccionada
                            ? localidadDireccion(
                                direccionSeleccionada
                              )
                            : ''
                      "
                      prepend-inner-icon="mdi-map-marker-outline"
                      variant="outlined"
                      density="comfortable"
                      placeholder="Selecciona primero una dirección"
                      disabled
                      hide-details="auto"
                  />

                </div>

                <!-- DIRECCIÓN ENTREGA -->

                <div class="field-block">

                  <div class="field-label">
                    Dirección de entrega
                  </div>

                  <v-textarea
                      v-model="
                        form.direccion_entrega
                      "
                      prepend-inner-icon="mdi-map-marker-check-outline"
                      variant="outlined"
                      density="comfortable"
                      rows="2"
                      auto-grow
                      disabled
                      placeholder="Selecciona primero una dirección"
                      hide-details="auto"
                  />

                </div>

              </div>

            </template>

          </template>

          <!-- ===================================================
               SIN DIRECCIÓN
          ==================================================== -->

          <template
              v-else-if="
                tipoEntrega ===
                'sin_direccion'
              "
          >

            <div class="manual-alert">

              <v-icon
                  icon="mdi-information-outline"
                  size="22"
              />

              <div>

                <div class="manual-alert-title">
                  Dirección manual
                </div>

                <div class="manual-alert-text">
                  Aunque el cliente no tenga una dirección registrada,
                  es obligatorio seleccionar una localidad de entrega.
                </div>

              </div>

            </div>

            <div class="fields-grid">

              <div class="field-block field-full">

                <div class="field-label">
                  Dirección del cliente
                </div>

                <v-text-field
                    model-value=""
                    prepend-inner-icon="mdi-home-off-outline"
                    variant="outlined"
                    density="comfortable"
                    placeholder="El cliente no tiene una dirección registrada"
                    disabled
                    hide-details="auto"
                />

              </div>

              <!-- LOCALIDAD -->

              <div class="field-block">

                <div class="field-label required">
                  Localidad de entrega
                </div>

                <div class="localidad-search">

                  <v-autocomplete
                      v-model="
                        form.colonia_id
                      "
                      v-model:search="
                        busquedaLocalidad
                      "
                      :items="localidades"
                      item-title="label"
                      item-value="colonia_id"
                      placeholder="Escribe una colonia y presiona Enter"
                      prepend-inner-icon="mdi-map-marker-outline"
                      variant="outlined"
                      density="comfortable"
                      :loading="
                        buscandoLocalidades ||
                        loadingDirecciones
                      "
                      :disabled="guardando"
                      no-filter
                      clearable
                      hide-details="auto"
                      @keydown.enter.prevent="
                        buscarLocalidadEnter
                      "
                  >

                    <template
                        #item="{
                          props: itemProps,
                          item
                        }"
                    >

                      <v-list-item
                          v-bind="itemProps"
                          :title="
                            item.raw.colonia
                          "
                          :subtitle="
                            [
                              item.raw.ciudad,
                              item.raw.municipio,
                              item.raw.departamento
                            ]
                                .filter(Boolean)
                                .join(' - ')
                          "
                      >

                        <template #prepend>

                          <v-icon
                              icon="mdi-map-marker-outline"
                              color="primary"
                          />

                        </template>

                      </v-list-item>

                    </template>

                    <template
                        #selection="{ item }"
                    >

                      <span>
                        {{
                          nombreLocalidad(
                              item.raw
                          )
                        }}
                      </span>

                    </template>

                    <template #no-data>

                      <v-list-item>

                        <v-list-item-title>

                          <template
                              v-if="
                                buscandoLocalidades
                              "
                          >
                            Buscando localidades...
                          </template>

                          <template
                              v-else-if="
                                busquedaLocalidad
                                    .trim()
                                    .length < 2
                              "
                          >
                            Escribe al menos 2 letras.
                          </template>

                          <template v-else>
                            Presiona Enter para buscar
                            "{{ busquedaLocalidad }}".
                          </template>

                        </v-list-item-title>

                      </v-list-item>

                    </template>

                  </v-autocomplete>

                  <v-btn
                      icon="mdi-magnify"
                      variant="text"
                      size="small"
                      :loading="
                        buscandoLocalidades
                      "
                      :disabled="
                        busquedaLocalidad
                            .trim()
                            .length < 2
                        ||
                        guardando
                      "
                      @click="
                        buscarLocalidadEnter
                      "
                  />

                </div>

                <div class="field-help">

                  <v-icon
                      icon="mdi-information-outline"
                      size="14"
                  />

                  La localidad es obligatoria para que el conductor
                  pueda identificar la zona de entrega.

                </div>

              </div>

              <!-- DIRECCIÓN MANUAL -->

              <div class="field-block">

                <div class="field-label required">
                  Dirección de entrega
                </div>

                <v-textarea
                    v-model="
                      form.direccion_entrega
                    "
                    prepend-inner-icon="mdi-map-marker-check-outline"
                    variant="outlined"
                    density="comfortable"
                    rows="3"
                    auto-grow
                    counter="500"
                    maxlength="500"
                    placeholder="Escribe referencias claras para encontrar el lugar de entrega"
                    :disabled="guardando"
                    :rules="[
                      (v: string) =>
                        String(v || '')
                            .trim()
                            .length >= 15
                        ||
                        'La dirección debe tener al menos 15 caracteres.'
                    ]"
                />

                <div class="field-help">
                  Incluye barrio, calle, referencias,
                  color de casa u otra información útil.
                </div>

              </div>

            </div>

          </template>

          <!-- ===================================================
               PISO DE VENTA
          ==================================================== -->

          <template v-else>

            <div class="piso-alert">

              <div class="piso-icon">

                <v-icon
                    icon="mdi-store-check-outline"
                    size="24"
                />

              </div>

              <div>

                <div class="piso-title">
                  Entrega en piso de venta
                </div>

                <div class="piso-description">
                  La orden será entregada directamente
                  al cliente en la tienda.
                </div>

              </div>

            </div>

            <div class="fields-grid">

              <div class="field-block field-full">

                <div class="field-label">
                  Dirección del cliente
                </div>

                <v-text-field
                    model-value=""
                    prepend-inner-icon="mdi-home-outline"
                    variant="outlined"
                    density="comfortable"
                    placeholder="No aplica para entrega en piso"
                    disabled
                    hide-details="auto"
                />

              </div>

              <div class="field-block">

                <div class="field-label">
                  Localidad de entrega
                </div>

                <v-text-field
                    model-value="Piso de venta"
                    prepend-inner-icon="mdi-store-marker-outline"
                    variant="outlined"
                    density="comfortable"
                    disabled
                    hide-details="auto"
                />

              </div>

              <div class="field-block">

                <div class="field-label">
                  Dirección de entrega
                </div>

                <v-text-field
                    v-model="
                      form.direccion_entrega
                    "
                    prepend-inner-icon="mdi-store-check-outline"
                    variant="outlined"
                    density="comfortable"
                    disabled
                    hide-details="auto"
                />

              </div>

            </div>

          </template>

        </div>

      </v-card-text>

      <v-divider />

      <!-- FOOTER -->

      <div class="modal-footer">

        <v-btn
            variant="text"
            :disabled="guardando"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            variant="outlined"
            prepend-icon="mdi-printer-outline"
            :disabled="guardando"
            @click="imprimir"
        >
          Imprimir
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-map-marker-check-outline"
            :loading="guardando"
            :disabled="
              !formValido ||
              guardando
            "
            @click="guardar"
        >
          Agregar dirección de entrega
        </v-btn>

      </div>

    </v-card>

  </v-dialog>

  <!-- =========================================================
       MODAL LISTA DE DIRECCIONES
  ========================================================== -->

  <v-dialog
      v-model="modalDirecciones"
      max-width="760"
      scrollable
  >

    <v-card class="direcciones-modal">

      <!-- HEADER -->

      <div class="direcciones-modal-header">

        <div class="direcciones-header-left">

          <div class="direcciones-header-icon">

            <v-icon
                icon="mdi-home-map-marker"
                size="24"
            />

          </div>

          <div>

            <div class="direcciones-header-label">
              DIRECCIONES DEL CLIENTE
            </div>

            <div class="direcciones-header-title">
              Seleccionar dirección
            </div>

            <div class="direcciones-header-description">
              Selecciona la dirección donde se realizará la entrega.
            </div>

          </div>

        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="
              modalDirecciones = false
            "
        />

      </div>

      <v-divider />

      <!-- LISTA -->

      <v-card-text
          class="direcciones-modal-content"
      >

        <div class="direcciones-count">

          <v-icon
              icon="mdi-map-marker-multiple-outline"
              size="17"
          />

          {{ direccionesDisponibles.length }}

          {{
            direccionesDisponibles.length === 1
                ? 'dirección registrada'
                : 'direcciones registradas'
          }}

        </div>

        <div class="direcciones-lista">

          <button
              v-for="(
                direccion,
                index
              ) in direccionesDisponibles"
              :key="direccion.id"
              type="button"
              class="direccion-card"
              :class="{
                seleccionada:
                  Number(
                    form.direccion_cliente_id
                  ) ===
                  Number(direccion.id)
              }"
              @click="
                seleccionarDireccionModal(
                  direccion
                )
              "
          >

            <div class="direccion-numero">
              {{ index + 1 }}
            </div>

            <div class="direccion-card-content">

              <div class="direccion-card-top">

                <div class="direccion-card-title">
                  Dirección {{ index + 1 }}
                </div>

                <div
                    v-if="
                      Number(
                        form.direccion_cliente_id
                      ) ===
                      Number(direccion.id)
                    "
                    class="actual-badge"
                >

                  <v-icon
                      icon="mdi-check-circle"
                      size="14"
                  />

                  Seleccionada

                </div>

              </div>

              <!-- DETALLE -->

              <div class="direccion-detalle">

                <v-icon
                    icon="mdi-home-outline"
                    size="18"
                />

                <span>

                  {{
                    textoDireccionCliente(
                        direccion
                    )
                  }}

                </span>

              </div>

              <!-- LOCALIDAD -->

              <div class="direccion-localidad">

                <v-icon
                    icon="mdi-map-marker-outline"
                    size="17"
                />

                <span>

                  {{
                    localidadDireccion(
                        direccion
                    )
                  }}

                </span>

              </div>

            </div>

            <div class="direccion-card-arrow">

              <v-icon
                  icon="mdi-chevron-right"
                  size="24"
              />

            </div>

          </button>

        </div>

      </v-card-text>

      <v-divider />

      <div class="direcciones-modal-footer">

        <v-btn
            variant="text"
            @click="
              modalDirecciones = false
            "
        >
          Cancelar
        </v-btn>

      </div>

    </v-card>

  </v-dialog>

</template>

<style scoped>
.modal-card {
  border-radius: 16px !important;
  overflow: hidden;
}

.modal-header {
  padding: 22px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}

.header-left {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.header-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #edf6ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-label {
  color: #7b8998;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .5px;
}

.header-title {
  color: #273341;
  font-size: 23px;
  font-weight: 800;
  margin-top: 2px;
}

.header-message {
  max-width: 720px;
  color: #748394;
  font-size: 13px;
  line-height: 1.45;
  margin-top: 6px;
}

.modal-content {
  padding: 24px !important;
}

.section-title {
  color: #273341;
  font-size: 17px;
  font-weight: 800;
}

.section-description {
  color: #8795a5;
  font-size: 13px;
  margin-top: 3px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 14px;
}

.info-box {
  border: 1px solid #e0e6ec;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-icon {
  width: 38px;
  height: 38px;
  border: 1px solid #e0e6ec;
  border-radius: 9px;
  color: #708091;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-label {
  color: #909cab;
  font-size: 12px;
}

.info-value {
  color: #334150;
  font-size: 13px;
  font-weight: 700;
  margin-top: 2px;
}

.articulos-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 26px;
  margin-bottom: 12px;
}

.cantidad-badge {
  background: #f0f4f7;
  color: #607080;
  border-radius: 16px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
}

.articulos-table {
  border: 1px solid #e0e6ec;
  border-radius: 11px;
  overflow: hidden;
}

.table-row {
  display: grid;
  grid-template-columns: 120px 2fr 1fr 70px 1.5fr;
  align-items: center;
  min-height: 52px;
  border-bottom: 1px solid #e8edf1;
}

.table-row:last-child {
  border-bottom: 0;
}

.table-row > div {
  padding: 10px 12px;
  color: #596878;
  font-size: 12px;
}

.table-header {
  min-height: 40px;
  background: #f7f9fb;
}

.table-header > div {
  color: #748291;
  font-size: 10px;
  font-weight: 800;
}

.codigo,
.articulo {
  color: #344250 !important;
  font-weight: 700;
}

.cantidad {
  background: #f0f4f7;
  border-radius: 6px;
  padding: 5px 8px;
  font-weight: 700;
}

.serie {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
}

.sin-serie {
  color: #a4aeb8;
}

/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

.direccion-box {
  border: 1px solid #dce3e9;
  border-radius: 14px;
  padding: 20px;
  margin-top: 24px;
  background: #ffffff;
}

.direccion-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.direccion-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #edf6ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/*
|--------------------------------------------------------------------------
| OPCIONES
|--------------------------------------------------------------------------
*/

.tipo-entrega {
  margin-top: 18px;
}

.opciones-entrega {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.opcion-entrega {
  min-height: 76px;
  border: 1px solid #dfe5eb;
  border-radius: 11px;
  padding: 10px 12px;
  display: flex;
  align-items: flex-start;
  gap: 4px;
  cursor: pointer;
  transition: all .15s ease;
}

.opcion-entrega:hover {
  border-color: #b9c9d7;
}

.opcion-entrega.activa {
  border-color: #1976d2;
  background: #f5faff;
}

.opcion-title {
  color: #344250;
  font-size: 13px;
  font-weight: 700;
  margin-top: 5px;
}

.opcion-description {
  color: #8795a5;
  font-size: 11px;
  line-height: 1.35;
  margin-top: 2px;
}

/*
|--------------------------------------------------------------------------
| CAMPOS
|--------------------------------------------------------------------------
*/

.fields-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  margin-top: 18px;
}

.field-full {
  grid-column: 1 / -1;
}

.field-label {
  color: #596878;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 7px;
}

.field-label.required::after {
  content: ' *';
  color: #d32f2f;
}

.field-help {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  color: #8795a5;
  font-size: 11px;
  line-height: 1.4;
  margin-top: 6px;
}

.localidad-search {
  display: flex;
  align-items: center;
  gap: 5px;
}

.localidad-search :deep(.v-autocomplete) {
  flex: 1;
}

/*
|--------------------------------------------------------------------------
| SELECTOR DIRECCIÓN
|--------------------------------------------------------------------------
*/

.direccion-selector,
.direccion-seleccionada {
  width: 100%;
  min-height: 68px;
  border: 1px solid #dce3e9;
  border-radius: 11px;
  background: #ffffff;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition:
      border-color .15s ease,
      background .15s ease,
      box-shadow .15s ease;
}

.direccion-selector:hover,
.direccion-seleccionada:hover {
  border-color: #8ebce0;
  background: #fbfdff;
}

.direccion-selector:focus,
.direccion-seleccionada:focus {
  outline: none;
  border-color: #1976d2;
  box-shadow:
      0 0 0 3px
      rgba(25, 118, 210, .08);
}

.selector-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #eef6fc;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.selector-icon.selected {
  background: #eaf6ee;
  color: #2e7d32;
}

.selector-content {
  flex: 1;
  min-width: 0;
}

.selector-title {
  color: #344250;
  font-size: 13px;
  font-weight: 700;
}

.selector-subtitle {
  color: #8a97a5;
  font-size: 11px;
  margin-top: 3px;
}

.direccion-selected-label {
  color: #2e7d32;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .5px;
}

.direccion-selected-text {
  color: #344250;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.45;
  margin-top: 3px;
}

.direccion-selected-location {
  color: #83909d;
  font-size: 11px;
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.cambiar-direccion {
  color: #1976d2;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

/*
|--------------------------------------------------------------------------
| ALERTAS
|--------------------------------------------------------------------------
*/

.warning-box,
.manual-alert {
  margin-top: 18px;
  padding: 14px;
  border-radius: 10px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.warning-box {
  background: #fff8e8;
  border: 1px solid #f1dfb1;
  color: #946200;
}

.manual-alert {
  background: #f4f8fb;
  border: 1px solid #dce7ef;
  color: #526577;
}

.warning-title,
.manual-alert-title {
  font-size: 13px;
  font-weight: 700;
}

.warning-text,
.manual-alert-text {
  font-size: 12px;
  line-height: 1.45;
  margin-top: 2px;
}

/*
|--------------------------------------------------------------------------
| PISO
|--------------------------------------------------------------------------
*/

.piso-alert {
  background: #f4f8fb;
  border: 1px solid #dce7ef;
  border-radius: 11px;
  padding: 15px;
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 18px;
}

.piso-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #dce7ef;
  color: #526577;
  display: flex;
  align-items: center;
  justify-content: center;
}

.piso-title {
  color: #334150;
  font-size: 13px;
  font-weight: 700;
}

.piso-description {
  color: #8491a0;
  font-size: 12px;
  margin-top: 2px;
}

/*
|--------------------------------------------------------------------------
| FOOTER
|--------------------------------------------------------------------------
*/

.modal-footer {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

/*
|--------------------------------------------------------------------------
| MODAL DIRECCIONES
|--------------------------------------------------------------------------
*/

.direcciones-modal {
  border-radius: 16px !important;
  overflow: hidden;
}

.direcciones-modal-header {
  padding: 20px 22px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.direcciones-header-left {
  display: flex;
  align-items: flex-start;
  gap: 13px;
}

.direcciones-header-icon {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: #edf6ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.direcciones-header-label {
  color: #7d8b99;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .7px;
}

.direcciones-header-title {
  color: #2d3a48;
  font-size: 19px;
  font-weight: 800;
  margin-top: 2px;
}

.direcciones-header-description {
  color: #8592a0;
  font-size: 12px;
  line-height: 1.4;
  margin-top: 4px;
}

.direcciones-modal-content {
  padding: 18px 20px !important;
}

.direcciones-count {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #71808f;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 12px;
}

.direcciones-lista {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.direccion-card {
  width: 100%;
  border: 1px solid #dfe5eb;
  border-radius: 12px;
  background: #ffffff;
  padding: 14px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition:
      border-color .15s ease,
      background .15s ease,
      box-shadow .15s ease;
}

.direccion-card:hover {
  border-color: #9bbfdd;
  background: #fbfdff;
  box-shadow:
      0 3px 10px
      rgba(31, 45, 61, .05);
}

.direccion-card.seleccionada {
  border-color: #1976d2;
  background: #f6fbff;
}

.direccion-numero {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: #edf4fa;
  color: #52677a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  flex-shrink: 0;
}

.direccion-card.seleccionada
.direccion-numero {
  background: #1976d2;
  color: #ffffff;
}

.direccion-card-content {
  flex: 1;
  min-width: 0;
}

.direccion-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.direccion-card-title {
  color: #344250;
  font-size: 13px;
  font-weight: 800;
}

.actual-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 12px;
  background: #eaf5ff;
  color: #1976d2;
  font-size: 10px;
  font-weight: 700;
}

.direccion-detalle {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: #526170;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  margin-top: 8px;
}

.direccion-detalle .v-icon {
  margin-top: 1px;
  color: #7f8d9b;
  flex-shrink: 0;
}

.direccion-localidad {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #8794a1;
  font-size: 11px;
  margin-top: 7px;
}

.direccion-card-arrow {
  color: #9aa6b1;
  align-self: center;
  flex-shrink: 0;
}

.direcciones-modal-footer {
  padding: 12px 18px;
  display: flex;
  justify-content: flex-end;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 800px) {

  .modal-header {
    padding: 18px;
  }

  .modal-content {
    padding: 18px !important;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .table-row {
    grid-template-columns:
        100px
        2fr
        70px;
  }

  .table-row > div:nth-child(3),
  .table-row > div:nth-child(5) {
    display: none;
  }

  .opciones-entrega {
    grid-template-columns: 1fr;
  }

  .fields-grid {
    grid-template-columns: 1fr;
  }

  .field-full {
    grid-column: auto;
  }

  .modal-footer {
    flex-wrap: wrap;
  }
}

@media (max-width: 600px) {

  .direcciones-modal-header {
    padding: 17px;
  }

  .direcciones-modal-content {
    padding: 14px !important;
  }

  .direccion-card {
    padding: 12px;
  }

  .direccion-numero {
    display: none;
  }

  .direccion-card-arrow {
    display: none;
  }

  .direccion-card-top {
    align-items: flex-start;
  }

  .cambiar-direccion {
    display: none;
  }
}
</style>
