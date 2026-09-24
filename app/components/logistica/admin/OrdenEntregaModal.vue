<template>

  <v-dialog
      v-model="dialog"
      max-width="1050"
      scrollable
  >

    <v-card class="modal-card">

      <!-- ===================================================== -->
      <!-- HEADER -->
      <!-- ===================================================== -->

      <div class="modal-header">

        <div class="header-left">

          <div class="header-icon">
            <v-icon size="23">
              mdi-package-variant-closed
            </v-icon>
          </div>

          <div>

            <div class="header-label">
              ORDEN DE ENTREGA
            </div>

            <div class="header-title">
              {{ orden?.cod || 'Cargando...' }}
            </div>

          </div>

        </div>


        <v-btn
            icon
            variant="text"
            size="small"
            @click="cerrar"
        >
          <v-icon>
            mdi-close
          </v-icon>
        </v-btn>

      </div>


      <v-divider />


      <!-- ===================================================== -->
      <!-- LOADING -->
      <!-- ===================================================== -->

      <div
          v-if="loading"
          class="loading-container"
      >

        <v-progress-circular
            indeterminate
            color="primary"
            size="38"
            width="3"
        />

        <div class="loading-title">
          Cargando orden de entrega...
        </div>

        <div class="loading-description">
          Obteniendo cliente, venta y artículos.
        </div>

      </div>


      <!-- ===================================================== -->
      <!-- CONTENIDO -->
      <!-- ===================================================== -->

      <v-card-text
          v-else-if="orden"
          class="modal-content"
      >

        <!-- =================================================== -->
        <!-- INFORMACIÓN GENERAL -->
        <!-- =================================================== -->

        <div class="section-title">
          Información de la entrega
        </div>


        <v-row>

          <!-- SUCURSAL -->

          <v-col
              cols="12"
              md="4"
          >

            <div class="info-box">

              <div class="info-icon">
                <v-icon size="19">
                  mdi-store-outline
                </v-icon>
              </div>

              <div>

                <div class="info-label">
                  Sucursal
                </div>

                <div class="info-value">
                  {{
                    orden.venta?.sucursal?.nombre
                    || 'Sin sucursal'
                  }}
                </div>

              </div>

            </div>

          </v-col>


          <!-- CLIENTE -->

          <v-col
              cols="12"
              md="4"
          >

            <div class="info-box">

              <div class="info-icon">
                <v-icon size="19">
                  mdi-account-outline
                </v-icon>
              </div>

              <div>

                <div class="info-label">
                  Cliente
                </div>

                <div class="info-value">
                  {{
                    nombreCompleto(
                        orden.venta?.cliente
                    )
                  }}
                </div>

              </div>

            </div>

          </v-col>


          <!-- VENDEDOR -->

          <v-col
              cols="12"
              md="4"
          >

            <div class="info-box">

              <div class="info-icon">
                <v-icon size="19">
                  mdi-account-tie-outline
                </v-icon>
              </div>

              <div>

                <div class="info-label">
                  Vendedor
                </div>

                <div class="info-value">
                  {{
                    nombreCompleto(
                        orden.venta?.colaborador
                    )
                  }}
                </div>

              </div>

            </div>

          </v-col>

        </v-row>


        <!-- =================================================== -->
        <!-- ARTÍCULOS -->
        <!-- =================================================== -->

        <div class="section-header">

          <div>

            <div class="section-title">
              Artículos
            </div>

            <div class="section-description">
              Productos incluidos en esta orden de entrega.
            </div>

          </div>


          <div class="articles-counter">

            <v-icon size="15">
              mdi-package-variant
            </v-icon>

            {{ cantidadTotalArticulos }}

            {{
              cantidadTotalArticulos === 1
                  ? 'artículo'
                  : 'artículos'
            }}

          </div>

        </div>


        <div class="table-container">

          <v-table class="articles-table">

            <thead>

            <tr>

              <th>
                Código
              </th>

              <th>
                Artículo
              </th>

              <th>
                Modelo
              </th>

              <th class="text-center">
                Cant.
              </th>

              <th>
                Serie fabricante
              </th>

            </tr>

            </thead>


            <tbody>

            <tr
                v-for="detalle in articulos"
                :key="detalle.id"
            >

              <!-- CODIGO -->

              <td>

                <span class="article-code">

                  {{
                    detalle.articulo
                        ?.codigo_sistema
                    || '---'
                  }}

                </span>

              </td>


              <!-- ARTICULO -->

              <td>

                <div class="article-name">

                  {{
                    detalle.articulo
                        ?.nombre_articulo
                    || 'Sin descripción'
                  }}

                </div>

              </td>


              <!-- MODELO -->

              <td>

                {{
                  detalle.articulo?.modelo
                  || '---'
                }}

              </td>


              <!-- CANTIDAD -->

              <td class="text-center">

                <div class="quantity-badge">
                  {{ detalle.cantidad || 0 }}
                </div>

              </td>


              <!-- SERIE -->

              <td>

                <template
                    v-if="
                      Number(detalle.is_remision) === 1
                    "
                >

                  <div
                      v-if="
                        obtenerSeries(detalle).length
                      "
                      class="series-container"
                  >

                    <div
                        v-for="(serie, index) in obtenerSeries(detalle)"
                        :key="index"
                        class="serie-badge"
                    >

                      <v-icon size="13">
                        mdi-barcode
                      </v-icon>

                      {{ serie }}

                    </div>

                  </div>


                  <span
                      v-else
                      class="empty-value"
                  >
                    Sin serie
                  </span>

                </template>


                <span
                    v-else
                    class="empty-value"
                >
                  ---
                </span>

              </td>

            </tr>


            <!-- SIN ARTICULOS -->

            <tr v-if="!articulos.length">

              <td
                  colspan="5"
                  class="empty-table"
              >

                <v-icon
                    size="28"
                    color="grey-lighten-1"
                >
                  mdi-package-variant
                </v-icon>

                <div>
                  No hay artículos asociados.
                </div>

              </td>

            </tr>

            </tbody>

          </v-table>

        </div>


        <!-- =================================================== -->
        <!-- ASIGNACIÓN -->
        <!-- =================================================== -->

        <div class="assignment-section">

          <div class="section-title">
            Programar entrega
          </div>

          <div class="section-description">
            Selecciona el colaborador responsable y la fecha
            programada para la entrega.
          </div>


          <v-row class="mt-2">

            <!-- COLABORADOR -->

            <v-col
                cols="12"
                md="7"
            >

              <v-autocomplete
                  v-model="form.colaborador_id"
                  :items="colaboradoresItems"
                  :loading="colaboradoresStore.loading"
                  item-title="nombre_completo"
                  item-value="id"
                  label="Colaborador responsable"
                  placeholder="Buscar colaborador..."
                  prepend-inner-icon="mdi-account-outline"
                  variant="outlined"
                  density="comfortable"
                  clearable
                  hide-details="auto"
                  no-data-text="No se encontraron colaboradores"
              />

            </v-col>


            <!-- FECHA -->

            <v-col
                cols="12"
                md="5"
            >

              <v-text-field
                  v-model="form.fecha_programada"
                  type="date"
                  label="Fecha programada"
                  prepend-inner-icon="mdi-calendar-outline"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
              />

            </v-col>

          </v-row>

        </div>

      </v-card-text>


      <!-- ===================================================== -->
      <!-- SIN INFORMACIÓN -->
      <!-- ===================================================== -->

      <div
          v-else
          class="loading-container"
      >

        <v-icon
            size="38"
            color="grey-lighten-1"
        >
          mdi-alert-circle-outline
        </v-icon>

        <div class="loading-title">
          No se pudo cargar la orden
        </div>

      </div>


      <!-- ===================================================== -->
      <!-- FOOTER -->
      <!-- ===================================================== -->

      <template v-if="!loading && orden">

        <v-divider />


        <div class="modal-footer">

          <v-btn
              variant="text"
              @click="cerrar"
          >
            Cerrar
          </v-btn>


          <div class="footer-actions">

            <v-btn
                variant="outlined"
                prepend-icon="mdi-printer-outline"
                @click="imprimir"
            >
              Imprimir
            </v-btn>


            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-calendar-check-outline"
                :disabled="!formValido"
                :loading="guardando"
                @click="guardar"
            >
              Asignar entrega
            </v-btn>

          </div>

        </div>

      </template>

    </v-card>

  </v-dialog>

</template>


<script setup lang="ts">

import {
  computed,
  reactive,
  watch,
  ref
} from 'vue'

import { useColaboradoresStore }
  from '~/store/colaboradores.store'

import { LogisticaAdminService }
  from '~/services/logistica/logistica_admin.service'


/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = withDefaults(
    defineProps<{
      modelValue: boolean
      orden: any | null
      loading?: boolean
    }>(),
    {
      loading: false
    }
)


/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'actualizado'
  ): void
}>()


/*
|--------------------------------------------------------------------------
| STORE
|--------------------------------------------------------------------------
*/

const colaboradoresStore =
    useColaboradoresStore()


/*
|--------------------------------------------------------------------------
| SERVICE
|--------------------------------------------------------------------------
*/

const {
  asignarOrdenEntrega
} = LogisticaAdminService()


/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/

const guardando = ref(false)


const form = reactive({

  colaborador_id: null as number | null,

  fecha_programada: ''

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


/*
|--------------------------------------------------------------------------
| CANTIDAD TOTAL ARTÍCULOS
|--------------------------------------------------------------------------
*/

const cantidadTotalArticulos = computed(() => {

  return articulos.value.reduce(
      (
          total: number,
          detalle: any
      ) => {

        return total +
            Number(
                detalle.cantidad || 0
            )

      },
      0
  )

})


/*
|--------------------------------------------------------------------------
| COLABORADORES
|--------------------------------------------------------------------------
*/

const colaboradoresItems = computed(() => {

  return colaboradoresStore.colaboradores.map(
      (colaborador: any) => {

        return {

          ...colaborador,

          nombre_completo: [
            colaborador.nombres,
            colaborador.apellidos
          ]
              .filter(Boolean)
              .join(' ')

        }

      }
  )

})


/*
|--------------------------------------------------------------------------
| VALIDAR FORMULARIO
|--------------------------------------------------------------------------
*/

const formValido = computed(() => {

  return !!(
      form.colaborador_id &&
      form.fecha_programada
  )

})


/*
|--------------------------------------------------------------------------
| WATCH MODAL
|--------------------------------------------------------------------------
|
| Al abrir el modal cargamos colaboradores.
|
| El store se encarga de no volver a consultar si
| ya fueron cargados anteriormente.
|
*/

watch(
    () => props.modelValue,

    async (abierto) => {

      if (!abierto) {
        return
      }


      /*
       * Reiniciamos los valores con los datos
       * actuales de la orden.
       */

      form.colaborador_id =
          props.orden?.colaborador_id
          ?? null


      form.fecha_programada =
          normalizarFechaInput(
              props.orden?.fecha_programada
          )


      /*
       * Cargar colaboradores.
       */

      try {

        await colaboradoresStore.cargar()

      } catch (error) {

        console.error(
            'Error cargando colaboradores:',
            error
        )

      }

    }
)


/*
|--------------------------------------------------------------------------
| WATCH ORDEN
|--------------------------------------------------------------------------
|
| La orden puede llegar después de abrir el modal porque primero
| hacemos el SHOW.
|
*/

watch(
    () => props.orden,

    (orden) => {

      if (!orden) {
        return
      }


      form.colaborador_id =
          orden.colaborador_id
          ?? null


      form.fecha_programada =
          normalizarFechaInput(
              orden.fecha_programada
          )

    }
)


/*
|--------------------------------------------------------------------------
| NOMBRE COMPLETO
|--------------------------------------------------------------------------
*/

const nombreCompleto = (
    persona: any
) => {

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


  return nombre ||
      'Sin información'

}


/*
|--------------------------------------------------------------------------
| SERIES
|--------------------------------------------------------------------------
|
| Actualmente:
|
| FacturasContado
|      belongsTo
| RemisionArticulo
|
| Por lo tanto normalmente recibiremos un objeto.
|
| Dejamos también compatibilidad con array por seguridad.
|
*/

const obtenerSeries = (
    detalle: any
): string[] => {

  if (
      Number(
          detalle?.is_remision
      ) !== 1
  ) {

    return []

  }


  const remision =
      detalle?.remision_articulo


  if (!remision) {
    return []
  }


  /*
   * Si por alguna razón llega como array.
   */

  if (
      Array.isArray(remision)
  ) {

    return remision
        .map(
            (item: any) =>
                item?.serie_fabricante
        )
        .filter(Boolean)

  }


  /*
   * Relación actual:
   * belongsTo
   */

  if (
      remision.serie_fabricante
  ) {

    return [
      remision.serie_fabricante
    ]

  }


  return []

}


/*
|--------------------------------------------------------------------------
| NORMALIZAR FECHA
|--------------------------------------------------------------------------
|
| Convierte:
|
| 2026-09-23 10:30:00
|
| en:
|
| 2026-09-23
|
*/

const normalizarFechaInput = (
    fecha: string | null | undefined
) => {

  if (!fecha) {
    return ''
  }


  return String(fecha)
      .substring(0, 10)

}


/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {

  /*
   * No permitimos cerrar mientras
   * se está asignando.
   */

  if (guardando.value) {
    return
  }


  dialog.value = false

}


/*
|--------------------------------------------------------------------------
| IMPRIMIR
|--------------------------------------------------------------------------
|
| Por ahora queda pendiente conectar la ruta del PDF.
|
*/

const imprimir = () => {

  if (!props.orden) {
    return
  }


  console.log(
      'Imprimir orden:',
      props.orden.id
  )

}


/*
|--------------------------------------------------------------------------
| GUARDAR / ASIGNAR ENTREGA
|--------------------------------------------------------------------------
|
| Enviamos únicamente:
|
| - ID de la orden en la URL
| - colaborador_id
| - fecha_programada
|
| Laravel se encargará de:
|
| - revisado_admin = 1
| - asignado_ruta_at = now()
|
*/

const guardar = async () => {

  /*
   * Validación básica.
   */

  if (
      !props.orden ||
      !formValido.value
  ) {

    return

  }


  /*
   * Evitamos doble click.
   */

  if (guardando.value) {
    return
  }


  guardando.value = true


  try {

    /*
     * Payload que espera Laravel.
     */

    const payload = {

      colaborador_id:
          Number(
              form.colaborador_id
          ),

      fecha_programada:
      form.fecha_programada

    }


    /*
     * Guardamos.
     */

    const response =
        await asignarOrdenEntrega(
            props.orden.id,
            payload
        )


    /*
     * Si todo salió correctamente,
     * notificamos al componente padre.
     */

    emit('actualizado')


    /*
     * Cerramos modal.
     */

    dialog.value = false


    return response


  } catch (error: any) {

    console.error(
        'Error asignando orden de entrega:',
        error
    )


  } finally {

    guardando.value = false

  }

}

</script>


<style scoped>

/* ============================================================
   MODAL
============================================================ */

.modal-card {
  border-radius: 14px !important;
  overflow: hidden;
}


/* ============================================================
   HEADER
============================================================ */

.modal-header {
  min-height: 76px;
  padding: 16px 20px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;
}


.header-left {
  display: flex;
  align-items: center;

  gap: 12px;

  min-width: 0;
}


.header-icon {
  width: 43px;
  height: 43px;

  flex: 0 0 43px;

  border-radius: 11px;

  background: #eaf2fb;
  color: #145b98;

  display: flex;
  align-items: center;
  justify-content: center;
}


.header-label {
  margin-bottom: 2px;

  color: #77838f;

  font-size: 10px;
  font-weight: 700;

  letter-spacing: .5px;
}


.header-title {
  color: #27313d;

  font-size: 18px;
  font-weight: 750;
}


/* ============================================================
   CONTENT
============================================================ */

.modal-content {
  padding: 22px !important;
}


.section-title {
  color: #27313d;

  font-size: 14px;
  font-weight: 750;
}


.section-description {
  margin-top: 3px;

  color: #87919c;

  font-size: 11px;
}


/* ============================================================
   INFORMATION
============================================================ */

.info-box {
  min-height: 76px;

  padding: 13px;

  display: flex;
  align-items: flex-start;

  gap: 10px;

  border: 1px solid #e3e7eb;
  border-radius: 10px;

  background: #fafbfc;
}


.info-icon {
  width: 33px;
  height: 33px;

  flex: 0 0 33px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 8px;

  background: #ffffff;

  color: #607080;

  border: 1px solid #e7eaed;
}


.info-label {
  color: #8b96a1;

  font-size: 10px;
}


.info-value {
  margin-top: 3px;

  color: #34404b;

  font-size: 12px;
  font-weight: 650;

  line-height: 1.35;
}


/* ============================================================
   SECTION HEADER
============================================================ */

.section-header {
  margin-top: 24px;
  margin-bottom: 10px;

  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  gap: 15px;
}


.articles-counter {
  padding: 5px 9px;

  display: flex;
  align-items: center;

  gap: 5px;

  border-radius: 20px;

  background: #eef2f5;

  color: #61707c;

  font-size: 10px;
  font-weight: 650;
}


/* ============================================================
   TABLE
============================================================ */

.table-container {
  overflow-x: auto;

  border: 1px solid #e3e7eb;
  border-radius: 10px;
}


.articles-table {
  min-width: 750px;
}


.articles-table :deep(th) {
  height: 42px !important;

  background: #f7f8fa !important;

  color: #6c7782 !important;

  font-size: 10px !important;
  font-weight: 700 !important;

  text-transform: uppercase;

  letter-spacing: .25px;
}


.articles-table :deep(td) {
  height: 52px !important;

  color: #4c5864;

  font-size: 11px;

  border-bottom-color: #edf0f2 !important;
}


.article-code {
  color: #34404b;

  font-weight: 650;
}


.article-name {
  color: #34404b;

  font-weight: 600;
}


.quantity-badge {
  min-width: 26px;
  height: 24px;

  padding: 0 7px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  border-radius: 6px;

  background: #eef2f5;

  font-weight: 700;
}


.series-container {
  display: flex;
  flex-wrap: wrap;

  gap: 4px;
}


.serie-badge {
  padding: 4px 7px;

  display: inline-flex;
  align-items: center;

  gap: 4px;

  border-radius: 6px;

  background: #f1f4f7;

  color: #53616d;

  font-size: 10px;
  font-weight: 600;
}


.empty-value {
  color: #a0a8af;
}


.empty-table {
  height: 110px !important;

  text-align: center;

  color: #8d969e !important;
}


/* ============================================================
   ASSIGNMENT
============================================================ */

.assignment-section {
  margin-top: 24px;

  padding: 17px;

  border: 1px solid #e3e7eb;
  border-radius: 10px;

  background: #fafbfc;
}


/* ============================================================
   LOADING
============================================================ */

.loading-container {
  min-height: 340px;

  padding: 30px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  text-align: center;
}


.loading-title {
  margin-top: 14px;

  color: #4c5864;

  font-size: 13px;
  font-weight: 650;
}


.loading-description {
  margin-top: 4px;

  color: #939ca5;

  font-size: 11px;
}


/* ============================================================
   FOOTER
============================================================ */

.modal-footer {
  min-height: 68px;

  padding: 12px 20px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;
}


.footer-actions {
  display: flex;
  align-items: center;

  gap: 8px;
}


/* ============================================================
   MOBILE
============================================================ */

@media (max-width: 600px) {

  .modal-header {
    padding: 14px;
  }


  .modal-content {
    padding: 15px !important;
  }


  .header-icon {
    width: 38px;
    height: 38px;

    flex-basis: 38px;
  }


  .header-title {
    font-size: 15px;
  }


  .section-header {
    align-items: flex-start;

    flex-direction: column;
  }


  .modal-footer {
    align-items: stretch;

    flex-direction: column-reverse;

    padding: 12px 15px;
  }


  .footer-actions {
    width: 100%;

    flex-direction: column;
  }


  .footer-actions .v-btn {
    width: 100%;
  }


  .modal-footer > .v-btn {
    width: 100%;
  }

}

</style>
