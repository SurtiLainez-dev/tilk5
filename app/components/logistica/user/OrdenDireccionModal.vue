<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { DireccionesService } from '~/services/direcciones.service'
import { LogisticaUserService } from '~/services/logistica/logistica_user.service'

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = defineProps<{
  modelValue: boolean
  orden: any | null
}>()

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'actualizado'): void
}>()

/*
|--------------------------------------------------------------------------
| SERVICES
|--------------------------------------------------------------------------
*/

const {
  fecthGlobal,
  loading: loadingDirecciones
} = DireccionesService()

const {
  asignarDireccionEntrega
} = LogisticaUserService()

/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/

const guardando = ref(false)

const tipoEntrega = ref<'domicilio' | 'piso'>(
    'domicilio'
)

const busquedaDireccion = ref('')

const direcciones = ref<any[]>([])

const buscandoDirecciones = ref(false)

const form = reactive<{
  colonia_id: number | null
}>({
  colonia_id: null
})

/*
|--------------------------------------------------------------------------
| DIALOG
|--------------------------------------------------------------------------
*/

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

const cantidadTotalArticulos = computed(() => {
  return articulos.value.reduce(
      (total: number, detalle: any) => {
        return total +
            Number(detalle?.cantidad || 0)
      },
      0
  )
})

/*
|--------------------------------------------------------------------------
| NOMBRE COMPLETO
|--------------------------------------------------------------------------
*/

const nombreCompleto = (
    persona: any
): string => {
  if (!persona) {
    return 'Sin información'
  }

  const nombre = [
    persona.nombres,
    persona.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()

  return nombre || 'Sin información'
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
| NOMBRE DIRECCIÓN
|--------------------------------------------------------------------------
*/

const nombreDireccion = (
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
| BUSCAR DIRECCIÓN
|--------------------------------------------------------------------------
|
| IMPORTANTE:
|
| Esta función NO se ejecuta automáticamente mientras escribe.
|
| Flujo:
|
| 1. Usuario escribe "jerico"
| 2. Presiona ENTER
| 3. Se ejecuta fetchGlobal("jerico")
| 4. Backend busca
| 5. Se muestran resultados
|
*/

const buscarDireccionEnter = async () => {
  const search = String(
      busquedaDireccion.value || ''
  ).trim()

  if (search.length < 2) {
    direcciones.value = []
    return
  }

  buscandoDirecciones.value = true

  try {

    const respuesta: any =
        await fecthGlobal(search)


    /*
     * Soportamos:
     *
     * [...]
     *
     * o:
     *
     * {
     *   data: [...]
     * }
     */

    let resultados: any[] = []

    if (Array.isArray(respuesta)) {
      resultados = respuesta
    } else if (
        Array.isArray(respuesta?.data)
    ) {
      resultados = respuesta.data
    }

    direcciones.value =
        resultados.map(
            (item: any) => ({
              ...item,

              label:
                  nombreDireccion(item)
            })
        )

  } catch (error) {

    direcciones.value = []
  } finally {
    buscandoDirecciones.value = false
  }
}

/*
|--------------------------------------------------------------------------
| ACTUALIZAR / BUSCAR BOTÓN
|--------------------------------------------------------------------------
*/

const actualizarDirecciones = async () => {
  await buscarDireccionEnter()
}

/*
|--------------------------------------------------------------------------
| TIPO ENTREGA
|--------------------------------------------------------------------------
*/

watch(
    tipoEntrega,

    (tipo) => {
      if (tipo === 'piso') {
        /*
         * ID correspondiente a:
         *
         * Piso de Venta
         */

        form.colonia_id = 1253

        busquedaDireccion.value = ''

        direcciones.value = []

        return
      }

      /*
       * Si regresa a domicilio
       * quitamos Piso de Venta.
       */

      if (
          Number(form.colonia_id) === 1253
      ) {
        form.colonia_id = null
      }
    }
)

/*
|--------------------------------------------------------------------------
| PREPARAR ORDEN
|--------------------------------------------------------------------------
*/

const prepararOrden = () => {
  busquedaDireccion.value = ''

  direcciones.value = []

  if (props.orden?.colonia_id) {
    form.colonia_id =
        Number(
            props.orden.colonia_id
        )

    tipoEntrega.value =
        Number(
            props.orden.colonia_id
        ) === 1253
            ? 'piso'
            : 'domicilio'

    return
  }

  form.colonia_id = null

  tipoEntrega.value = 'domicilio'
}

/*
|--------------------------------------------------------------------------
| WATCH MODAL
|--------------------------------------------------------------------------
*/

watch(
    () => props.modelValue,

    (abierto) => {
      if (!abierto) {
        return
      }

      prepararOrden()
    }
)

/*
|--------------------------------------------------------------------------
| WATCH ORDEN
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| FORM VÁLIDO
|--------------------------------------------------------------------------
*/

const formValido = computed(() => {
  return Boolean(
      props.orden?.id &&
      form.colonia_id
  )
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

  /*
   * Cuando tengamos la URL definitiva:
   *
   * window.open(
   *   `URL/${props.orden.id}`,
   *   '_blank'
   * )
   */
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
          colonia_id:
              Number(
                  form.colonia_id
              )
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
  <v-dialog
      v-model="dialog"
      max-width="1050"
      persistent
  >
    <v-card class="modal-card">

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
              {{ orden?.cod || 'Orden de entrega' }}
            </div>

            <div class="header-message">
              Para continuar al siguiente paso y dejar esta orden lista para entregar, debes agregar una dirección de entrega.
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
                  || 'Sin información'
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

        <div class="direccion-box">

          <div class="section-title">
            Dirección de entrega
          </div>

          <div class="section-description">
            Selecciona dónde será entregada esta orden.
          </div>

          <v-radio-group
              v-model="tipoEntrega"
              inline
              hide-details
              class="tipo-entrega"
          >

            <v-radio
                label="Entregar a domicilio"
                value="domicilio"
                color="primary"
            />

            <v-radio
                label="Entregar en piso de venta"
                value="piso"
                color="primary"
            />

          </v-radio-group>

          <div
              v-if="tipoEntrega === 'piso'"
              class="piso-alert"
          >

            <v-icon
                icon="mdi-store-check-outline"
                size="21"
            />

            <div>

              <div class="piso-title">
                Entrega en piso de venta
              </div>

              <div class="piso-description">
                Esta orden será marcada para entrega directamente en el piso de venta.
              </div>

            </div>

          </div>

          <template v-else>

            <div class="direccion-search">

              <v-autocomplete
                  v-model="form.colonia_id"
                  v-model:search="busquedaDireccion"
                  :items="direcciones"
                  item-title="label"
                  item-value="colonia_id"
                  label="Buscar colonia de entrega"
                  placeholder="Escribe una colonia y presiona Enter"
                  prepend-inner-icon="mdi-map-marker-outline"
                  variant="outlined"
                  density="comfortable"
                  :loading="
                    buscandoDirecciones ||
                    loadingDirecciones
                  "
                  :disabled="guardando"
                  no-filter
                  clearable
                  hide-details="auto"
                  @keydown.enter.prevent="
                    buscarDireccionEnter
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
                      nombreDireccion(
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
                            buscandoDirecciones
                          "
                      >
                        Buscando colonias...
                      </template>

                      <template
                          v-else-if="
                            busquedaDireccion
                              .trim()
                              .length < 2
                          "
                      >
                        Escribe al menos 2 letras y presiona Enter.
                      </template>

                      <template v-else>
                        Presiona Enter para buscar
                        "{{ busquedaDireccion }}".
                      </template>

                    </v-list-item-title>

                  </v-list-item>

                </template>

              </v-autocomplete>

              <v-tooltip
                  text="Buscar dirección"
                  location="top"
              >

                <template
                    #activator="{
                      props: tooltipProps
                    }"
                >

                  <v-btn
                      v-bind="tooltipProps"
                      icon="mdi-magnify"
                      variant="text"
                      size="small"
                      :loading="
                        buscandoDirecciones
                      "
                      :disabled="
                        busquedaDireccion
                          .trim()
                          .length < 2
                        ||
                        guardando
                      "
                      @click="
                        actualizarDirecciones
                      "
                  />

                </template>

              </v-tooltip>

            </div>

            <div class="search-instruction">

              <v-icon
                  icon="mdi-keyboard-return"
                  size="15"
              />

              Escribe el nombre de una colonia y presiona
              <strong>Enter</strong>
              para buscar.

            </div>

          </template>

        </div>

      </v-card-text>

      <v-divider />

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

.direccion-box {
  border: 1px solid #e0e6ec;
  border-radius: 12px;
  padding: 18px;
  margin-top: 24px;
}

.tipo-entrega {
  margin-top: 12px;
}

.direccion-search {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
}

.direccion-search :deep(.v-autocomplete) {
  flex: 1;
}

.search-instruction {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #8795a5;
  font-size: 11px;
  margin-top: 7px;
}

.piso-alert {
  background: #f4f8fb;
  border: 1px solid #dce7ef;
  border-radius: 10px;
  padding: 13px 15px;
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 12px;
  color: #526577;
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

.modal-footer {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

@media (max-width: 800px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .table-row {
    grid-template-columns: 100px 2fr 70px;
  }

  .table-row > div:nth-child(3),
  .table-row > div:nth-child(5) {
    display: none;
  }

  .modal-footer {
    flex-wrap: wrap;
  }
}
</style>
