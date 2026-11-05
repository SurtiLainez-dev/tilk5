```

<template>
  <section class="modulo-notas">
    <div class="encabezado">
      <v-icon
          icon="mdi-receipt-text-check-outline"
          color="primary"
          size="25"
      />
      <div>
        <h3>Notas de crédito</h3>
        <p>Vinculación y seguimiento de notas del proveedor.</p>
      </div>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        closable
        class="mb-4"
        @click:close="error = ''"
    >
      {{ error }}
    </v-alert>

    <v-alert
        v-if="exito"
        type="success"
        variant="tonal"
        density="compact"
        closable
        class="mb-4"
        @click:close="exito = ''"
    >
      {{ exito }}
    </v-alert>

    <!-- PROVEEDORES -->
    <v-row dense class="mb-4">
      <v-col cols="12" md="6">
        <div class="dato-proveedor">
          <div class="dato-label">
            <v-icon icon="mdi-file-document-outline" size="16" />
            Proveedor de la factura
          </div>
          <div class="dato-valor">
            {{ nombreProveedorFactura }}
          </div>
          <div v-if="ficha.factura_proveedor_id" class="dato-extra">
            Factura #{{ ficha.factura_proveedor_id }}
          </div>
        </div>
      </v-col>

      <v-col cols="12" md="6">
        <div class="dato-proveedor">
          <div class="dato-label">
            <v-icon icon="mdi-domain" size="16" />
            Proveedor principal del artículo
          </div>
          <div class="dato-valor">
            {{ nombreProveedorPrincipal }}
          </div>
          <div class="dato-extra">
            {{ proveedorId ? 'Proveedor identificado' : 'Sin proveedor asociado' }}
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- NOTA VINCULADA -->
    <div class="seccion-titulo">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-link-variant" color="primary" size="19" />
        <strong>Nota vinculada a la garantía</strong>
      </div>

      <v-chip
          v-if="notaVinculadaId"
          :color="aplicada ? 'success' : 'warning'"
          variant="tonal"
          size="small"
      >
        {{ aplicada ? 'Aplicada' : 'Pendiente de aplicar' }}
      </v-chip>
    </div>

    <div v-if="notaVinculadaId" class="tabla-contenedor">
      <v-table density="compact" class="tabla-notas">
        <thead>
        <tr>
          <th>Referencia nota</th>
          <th>Nota aplicada</th>
          <th>Factura proveedor aplicada</th>
          <th>Aplicada el día</th>
          <th>Aplicada por</th>
        </tr>
        </thead>
        <tbody>
        <tr>
          <td>
            <v-btn
                v-if="archivoNotaCredito"
                variant="text"
                color="primary"
                size="small"
                class="text-none px-1"
                :loading="abriendoDocumento"
                :disabled="abriendoDocumento"
                @click="verDocumentoNota"
            >
              <v-icon
                  v-if="!abriendoDocumento"
                  icon="mdi-file-pdf-box"
                  size="18"
                  class="mr-1"
              />
              {{ referenciaVinculada }}
            </v-btn>
            <span v-else class="text-primary font-weight-bold">
              {{ referenciaVinculada }}
            </span>
          </td>
          <td>
            <v-chip
                :color="aplicada ? 'success' : 'warning'"
                variant="tonal"
                size="x-small"
            >
              {{ aplicada ? 'Sí' : 'No' }}
            </v-chip>
          </td>
          <td>
            {{
              ficha.factura_aplica_nota_id
                  ? `#${ficha.factura_aplica_nota_id}`
                  : '—'
            }}
          </td>
          <td>{{ fecha(ficha.nota_aplicada_at) }}</td>
          <td>{{ nombreAplicador }}</td>
        </tr>
        </tbody>
      </v-table>
    </div>

    <!-- APLICAR NOTA -->
    <div
        v-if="notaVinculadaId && editable && !aplicada"
        class="acciones mb-4"
    >
    </div>

    <!-- SIN NOTA VINCULADA -->
    <template v-if="!notaVinculadaId">
      <div class="estado-vacio">
        <v-icon
            icon="mdi-receipt-text-plus-outline"
            size="29"
            color="primary"
        />
        <div>
          <strong>Esta garantía no tiene nota de crédito</strong>
          <p>
            Puedes vincular una nota existente del proveedor
            o registrar una nueva con su documento PDF.
          </p>
        </div>
      </div>

      <template v-if="editable">
        <div class="selector-metodo">
          <button
              type="button"
              class="metodo"
              :class="{ activo: modo === 'existente' }"
              @click="cambiarModo('existente')"
          >
            <v-icon icon="mdi-link-variant" size="23" />
            <span>
              <strong>Vincular existente</strong>
              <small>Seleccionar una nota registrada</small>
            </span>
            <v-icon
                :icon="modo === 'existente'
                ? 'mdi-radiobox-marked'
                : 'mdi-radiobox-blank'"
                size="19"
            />
          </button>

          <button
              type="button"
              class="metodo"
              :class="{ activo: modo === 'nueva' }"
              @click="cambiarModo('nueva')"
          >
            <v-icon icon="mdi-file-plus-outline" size="23" />
            <span>
              <strong>Registrar nueva</strong>
              <small>Crear nota y adjuntar PDF</small>
            </span>
            <v-icon
                :icon="modo === 'nueva'
                ? 'mdi-radiobox-marked'
                : 'mdi-radiobox-blank'"
                size="19"
            />
          </button>
        </div>

        <!-- EXISTENTE -->
        <div v-if="modo === 'existente'" class="panel-formulario">
          <div class="panel-titulo">
            <strong>Seleccionar nota del proveedor</strong>
            <v-btn
                icon="mdi-refresh"
                size="x-small"
                variant="text"
                color="primary"
                :loading="cargando"
                :disabled="!proveedorId"
                @click="cargarNotas"
            />
          </div>

          <v-autocomplete
              v-model="notaSeleccionada"
              :items="notas"
              item-title="referencia"
              item-value="id"
              label="Buscar nota de crédito"
              placeholder="Selecciona una nota"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              :loading="cargando"
              :disabled="!proveedorId || cargando"
              :no-data-text="proveedorId
              ? 'No se encontraron notas de crédito'
              : 'El artículo no tiene proveedor principal'"
              clearable
              hide-details="auto"
          >
            <template #item="{ props: itemProps, item }">
              <v-list-item
                  v-bind="itemProps"
                  :title="item.raw.referencia"
                  :subtitle="`${fecha(item.raw.fecha_creado)} · ${item.raw.concepto}`"
              >
                <template #append>
                  <strong class="text-primary">
                    {{ moneda(item.raw.total) }}
                  </strong>
                </template>
              </v-list-item>
            </template>
          </v-autocomplete>

          <div v-if="notaElegida" class="detalle-nota">
            <v-row dense>
              <v-col cols="12" sm="4">
                <span class="detalle-label">Referencia</span>
                <strong>{{ notaElegida.referencia }}</strong>
              </v-col>
              <v-col cols="12" sm="4">
                <span class="detalle-label">Fecha</span>
                <strong>{{ fecha(notaElegida.fecha_creado) }}</strong>
              </v-col>
              <v-col cols="12" sm="4">
                <span class="detalle-label">Importe</span>
                <strong class="text-primary">
                  {{ moneda(notaElegida.total) }}
                </strong>
              </v-col>
              <v-col cols="12">
                <span class="detalle-label">Concepto</span>
                <div>{{ notaElegida.concepto }}</div>
              </v-col>
            </v-row>
          </div>

          <div class="acciones">
            <v-btn
                color="primary"
                size="small"
                prepend-icon="mdi-link-variant"
                :loading="guardando"
                :disabled="!puedeVincular"
                @click="vincularExistente"
            >
              Vincular nota
            </v-btn>
          </div>
        </div>

        <!-- NUEVA -->
        <div v-if="modo === 'nueva'" class="panel-formulario">
          <div class="panel-titulo">
            <strong>Registrar nueva nota de crédito</strong>
            <v-chip size="x-small" variant="tonal" color="primary">
              PDF
            </v-chip>
          </div>

          <v-form ref="formNueva" @submit.prevent="registrarNueva">
            <v-row dense>
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="nueva.referencia"
                    label="Referencia de la nota"
                    placeholder="Ej. NC-000123"
                    variant="outlined"
                    density="comfortable"
                    maxlength="19"
                    :rules="[reglaRequerido]"
                    prepend-inner-icon="mdi-pound"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                    v-model.number="nueva.total"
                    label="Importe total"
                    type="number"
                    min="0.01"
                    step="0.01"
                    variant="outlined"
                    density="comfortable"
                    :rules="[reglaTotal]"
                    prepend-inner-icon="mdi-cash"
                />
              </v-col>

              <v-col cols="12">
                <v-textarea
                    v-model="nueva.concepto"
                    label="Concepto de la nota"
                    placeholder="Describe el motivo de la nota de crédito"
                    variant="outlined"
                    density="comfortable"
                    rows="2"
                    auto-grow
                    maxlength="255"
                    counter
                    :rules="[reglaRequerido]"
                />
              </v-col>


              <v-col cols="12">
                <v-file-input
                    v-model="archivoNuevo"
                    label="Documento de la nota de crédito"
                    accept=".pdf,application/pdf"
                    variant="outlined"
                    density="comfortable"
                    prepend-icon=""
                    prepend-inner-icon="mdi-file-pdf-box"
                    show-size
                    :rules="[reglaArchivo]"
                    hint="Únicamente PDF, máximo 10 MB."
                    persistent-hint
                    @update:model-value="error = ''"
                />
              </v-col>
            </v-row>

            <div class="acciones">
              <v-btn
                  type="submit"
                  color="primary"
                  size="small"
                  prepend-icon="mdi-cloud-upload-outline"
                  :loading="guardando"
                  :disabled="guardando"
              >
                Registrar y vincular nota
              </v-btn>

              <v-btn
                  variant="text"
                  size="small"
                  :disabled="guardando"
                  @click="limpiarFormulario"
              >
                Limpiar
              </v-btn>
            </div>
          </v-form>
        </div>

        <v-alert
            v-if="!proveedorId"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
        >
          No se encontró el proveedor principal del artículo.
          Verifica la relación
          <strong>remision_articulo.articulo.marca.proveedor_id</strong>.
          Para registrar una nota sin factura, el backend también debe
          guardar el proveedor directamente en la nota.
        </v-alert>
      </template>
    </template>

    <!-- CONFIRMACIÓN DE APLICACIÓN -->
    <v-dialog v-model="confirmar" max-width="440">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold">
          Confirmar aplicación
        </v-card-title>

        <v-card-text>
          ¿Confirmas que la nota
          <strong>{{ referenciaVinculada }}</strong>
          ya fue aplicada?

          <p class="mt-3 text-medium-emphasis">
            Se registrarán la fecha y el usuario responsable.
          </p>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirmar = false">
            Cancelar
          </v-btn>
          <v-btn
              color="success"
              variant="flat"
              :loading="guardando"
              @click="aplicar"
          >
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- MISMO VISOR S3 UTILIZADO EN FACTURA PROVEEDOR -->
    <GarantiaDocumentoS3
        v-model="modalDocumento"
        :ruta="rutaDocumento"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import GarantiaDocumentoS3 from './GarantiaDocumentoS3.vue'
import {
  FichaGarantiaService,
  type NotaCreditoProveedor
} from '@/services/sac/ficha_garantia.service'

interface FichaNota {
  num_nota_credito?: number | string | null
  is_nota_aplicada?: boolean | number | null
  nota_aplicada_at?: string | null
  nota_aplicada_por?: number | null
  factura_proveedor_id?: number | null
  factura_aplica_nota_id?: number | null
  factura_proveedor?: any
  remision_articulo?: any
  nota_credito?: any
  nota_aplicada_usuario?: any
}

type ModoVinculacion = 'existente' | 'nueva'

const props = defineProps<{
  slug: string
  ficha: FichaNota
  editable: boolean
}>()

const emit = defineEmits<{
  actualizado: []
}>()

const service = FichaGarantiaService()

const modalDocumento = ref(false)
const rutaDocumento = ref<string | null>(null)
const abriendoDocumento = ref(false)

const modo = ref<ModoVinculacion>('existente')
const notas = ref<NotaCreditoProveedor[]>([])
const notaSeleccionada = ref<number | null>(null)

const cargando = ref(false)
const guardando = ref(false)
const confirmar = ref(false)
const error = ref('')
const exito = ref('')

const formNueva = ref<any>(null)

const nueva = ref<{
  referencia: string
  concepto: string
  total: number | null
  factura_proveedor_id: number | null
}>({
  referencia: '',
  concepto: '',
  total: null,
  factura_proveedor_id: null
})

const archivoNuevo = ref<File | File[] | null>(null)

let solicitudActual = 0

const proveedorId = computed<number | null>(() => {
  const valor =
      props.ficha.remision_articulo
          ?.articulo
          ?.marca
          ?.proveedor_id

  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : null
})

const proveedorPrincipal = computed(() =>
    props.ficha.remision_articulo?.articulo?.marca?.proveedor
)

const nombreProveedorPrincipal = computed(() => {
  const p = proveedorPrincipal.value

  return p?.nombre
      || p?.nombre_proveedor
      || p?.razon_social
      || 'Proveedor no disponible'
})

const nombreProveedorFactura = computed(() => {
  if (!props.ficha.factura_proveedor_id) {
    return 'Sin factura vinculada'
  }

  const p = props.ficha.factura_proveedor?.proveedor

  return p?.nombre
      || p?.nombre_proveedor
      || p?.razon_social
      || 'Proveedor no disponible'
})

const aplicada = computed(() =>
    props.ficha.is_nota_aplicada === true
    || Number(props.ficha.is_nota_aplicada) === 1
)

const notaVinculadaId = computed<number | null>(() => {
  if (
      props.ficha.num_nota_credito === null
      || props.ficha.num_nota_credito === undefined
      || props.ficha.num_nota_credito === ''
  ) {
    return null
  }

  const id = Number(props.ficha.num_nota_credito)

  return Number.isInteger(id) && id > 0 ? id : null
})

const notaElegida = computed(() =>
    notas.value.find(
        n => Number(n.id) === Number(notaSeleccionada.value)
    ) || null
)

const notaVinculada = computed(() =>
    notas.value.find(
        n => Number(n.id) === notaVinculadaId.value
    ) || null
)

// El PDF pertenece a la nota de crédito, no a la factura del proveedor.
// La relación nota_credito del detalle tiene prioridad; la lista es respaldo.
const archivoNotaCredito = computed<string | null>(() => {
  const notaLista = notaVinculada.value as (NotaCreditoProveedor & { file?: string | null }) | null
  const ruta = props.ficha.nota_credito?.file || notaLista?.file
  return typeof ruta === 'string' && ruta.trim() ? ruta : null
})

async function verDocumentoNota() {
  if (!archivoNotaCredito.value || abriendoDocumento.value) return

  abriendoDocumento.value = true
  rutaDocumento.value = archivoNotaCredito.value
  modalDocumento.value = true

  // Esperar a que Vue monte el visor. La carga del PDF
  // continúa dentro de GarantiaDocumentoS3.
  try {
    await nextTick()
  } finally {
    abriendoDocumento.value = false
  }
}

const referenciaVinculada = computed(() =>
        notaVinculada.value?.referencia
        || props.ficha.nota_credito?.referencia
        || (
            notaVinculadaId.value
                ? `Nota #${notaVinculadaId.value}`
                : '—'
        )
)

const nombreAplicador = computed(() => {
  const u = props.ficha.nota_aplicada_usuario

  if (!u) {
    return props.ficha.nota_aplicada_por
        ? 'Usuario no disponible'
        : '—'
  }

  if (u.colaborador) {
    return [
      u.colaborador.nombres,
      u.colaborador.apellidos
    ].filter(Boolean).join(' ') || '—'
  }

  return u.name || u.nombre || '—'
})

const puedeVincular = computed(() =>
    props.editable
    && !aplicada.value
    && !guardando.value
    && !notaVinculadaId.value
    && notaSeleccionada.value !== null
    && notaElegida.value !== null
)

const archivoSeleccionado = computed<File | null>(() => {
  const valor = archivoNuevo.value
  if (Array.isArray(valor)) return valor[0] || null
  return valor || null
})

const reglaRequerido = (valor: unknown) =>
    !!String(valor ?? '').trim() || 'Este campo es obligatorio.'

const reglaTotal = (valor: unknown) =>
    (Number(valor) > 0 && Number.isFinite(Number(valor)))
    || 'Ingresa un importe mayor a cero.'

const reglaArchivo = (valor: File | File[] | null) => {
  const archivo = Array.isArray(valor) ? valor[0] : valor

  if (!archivo) return 'Selecciona un documento PDF.'

  const esPdf =
      archivo.type === 'application/pdf'
      || archivo.name.toLowerCase().endsWith('.pdf')

  if (!esPdf) return 'El archivo debe ser PDF.'
  if (archivo.size > 10 * 1024 * 1024) {
    return 'El PDF no debe superar los 10 MB.'
  }

  return true
}

function fecha(valor?: string | null): string {
  if (!valor) return '—'

  const d = new Date(valor)
  if (Number.isNaN(d.getTime())) return valor

  return d.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function moneda(valor: number | string): string {
  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL'
  }).format(Number(valor) || 0)
}

function cambiarModo(nuevoModo: ModoVinculacion) {
  if (guardando.value) return

  modo.value = nuevoModo
  error.value = ''
  exito.value = ''
}

function limpiarFormulario() {
  nueva.value = {
    referencia: '',
    concepto: '',
    total: null,
    factura_proveedor_id: props.ficha.factura_proveedor_id ?? null
  }

  archivoNuevo.value = null
  formNueva.value?.resetValidation?.()
}

async function cargarNotas() {
  const id = proveedorId.value
  const slug = props.slug
  const solicitud = ++solicitudActual

  notas.value = []
  notaSeleccionada.value = null

  if (!id || !slug) {
    cargando.value = false
    return
  }

  cargando.value = true

  try {
    const respuesta = await service.getNotasCreditosProveedor(
        slug,
        id
    )

    if (solicitud !== solicitudActual) return

    if (!respuesta.ok) {
      throw new Error(
          respuesta.message || 'No se pudieron cargar las notas.'
      )
    }

    notas.value = Array.isArray(respuesta.data)
        ? respuesta.data
        : []

    if (
        notaVinculadaId.value
        && notas.value.some(
            n => Number(n.id) === notaVinculadaId.value
        )
    ) {
      notaSeleccionada.value = notaVinculadaId.value
    }
  } catch (e: any) {
    if (solicitud !== solicitudActual) return

    error.value =
        e?.response?.data?.message
        || e?.message
        || 'Error al cargar las notas de crédito.'
  } finally {
    if (solicitud === solicitudActual) {
      cargando.value = false
    }
  }
}

async function ejecutar(
    fn: () => Promise<any>,
    mensajeExito: string
): Promise<boolean> {
  if (
      guardando.value
      || !props.editable
      || aplicada.value
  ) {
    return false
  }

  guardando.value = true
  error.value = ''
  exito.value = ''

  try {
    const respuesta = await fn()

    if (!respuesta.ok) {
      throw new Error(
          respuesta.message || 'No se pudo guardar.'
      )
    }

    confirmar.value = false
    exito.value = mensajeExito
    emit('actualizado')

    return true
  } catch (e: any) {
    error.value =
        e?.response?.data?.message
        || e?.message
        || 'Error al guardar.'

    return false
  } finally {
    guardando.value = false
  }
}

async function vincularExistente() {
  if (!puedeVincular.value || !notaSeleccionada.value) return

  const id = notaSeleccionada.value

  await ejecutar(
      () => service.guardarNotaCredito(props.slug, id),
      'Nota de crédito vinculada correctamente.'
  )
}

async function registrarNueva() {
  if (
      !props.editable
      || aplicada.value
      || notaVinculadaId.value
      || guardando.value
  ) {
    return
  }

  const validacion = await formNueva.value?.validate?.()
  if (validacion && !validacion.valid) return

  const archivo = archivoSeleccionado.value

  if (!archivo || reglaArchivo(archivo) !== true) {
    error.value = 'Selecciona un archivo PDF válido.'
    return
  }

  const referencia = nueva.value.referencia.trim()
  const concepto = nueva.value.concepto.trim()
  const total = Number(nueva.value.total)

  if (!referencia || !concepto || !Number.isFinite(total) || total <= 0) {
    error.value = 'Completa correctamente los datos de la nota.'
    return
  }

  const correcto = await ejecutar(
      () => service.crearNotaCredito(props.slug, {
        referencia,
        concepto,
        total,
        factura_proveedor_id:
            nueva.value.factura_proveedor_id || null,
        file: archivo
      }),
      'Nota creada y vinculada correctamente.'
  )

  if (correcto) {
    limpiarFormulario()
    // El padre recarga la ficha mediante el evento actualizado.
  }
}

async function aplicar() {
  if (!notaVinculadaId.value) return

  await ejecutar(
      () => service.aplicarNotaCredito(props.slug),
      'La nota de crédito fue marcada como aplicada.'
  )
}

watch(
    () => [props.slug, proveedorId.value],
    () => {
      error.value = ''
      exito.value = ''
      cargarNotas()
    },
    { immediate: true }
)

watch(
    () => props.ficha.factura_proveedor_id,
    valor => {
      nueva.value.factura_proveedor_id = valor ?? null
    },
    { immediate: true }
)

watch(
    () => props.ficha.num_nota_credito,
    valor => {
      const id = Number(valor)

      notaSeleccionada.value =
          valor != null
          && Number.isInteger(id)
          && id > 0
          && notas.value.some(n => Number(n.id) === id)
              ? id
              : null
    }
)
</script>

<style scoped>
.modulo-notas {
  padding: 4px 0;
}

.encabezado {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 20px;
}

.encabezado h3 {
  font-size: 16px;
  font-weight: 750;
  margin: 0;
  color: #26384d;
}

.encabezado p {
  font-size: 12px;
  color: #8793a1;
  margin: 3px 0 0;
}

.dato-proveedor {
  background: #f8fafc;
  border: 1px solid #e8edf3;
  border-radius: 9px;
  padding: 13px 15px;
  min-height: 88px;
}

.dato-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #8391a3;
  margin-bottom: 7px;
}

.dato-valor {
  font-size: 13px;
  font-weight: 700;
  color: #26384d;
}

.dato-extra {
  font-size: 11px;
  color: #95a1af;
  margin-top: 5px;
}

.seccion-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 13px;
}

.tabla-contenedor {
  border: 1px solid #e8edf3;
  border-radius: 9px;
  overflow-x: auto;
  margin-bottom: 16px;
}

.tabla-notas {
  min-width: 660px;
}

.tabla-notas th {
  background: #f8fafc;
  font-size: 11px;
  font-weight: 700;
  color: #77869a;
  white-space: nowrap;
}

.tabla-notas td {
  font-size: 12px;
  color: #34445a;
  padding-top: 11px !important;
  padding-bottom: 11px !important;
}

.estado-vacio {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
  border: 1px dashed #c9d9eb;
  background: #f8fbff;
  border-radius: 10px;
  margin-bottom: 16px;
}

.estado-vacio strong {
  font-size: 13px;
  color: #2b4057;
}

.estado-vacio p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #8090a3;
}

.selector-metodo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
  margin-bottom: 15px;
}

.metodo {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  border: 1px solid #e1e8f0;
  border-radius: 10px;
  background: #fff;
  color: #77879b;
  cursor: pointer;
  text-align: left;
  transition: border-color .15s, background .15s;
}

.metodo:hover {
  border-color: #8dbde9;
  background: #f9fcff;
}

.metodo.activo {
  border-color: #2196f3;
  background: #f1f8ff;
  color: #1976d2;
}

.metodo span {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.metodo strong {
  font-size: 12px;
  color: #2b4057;
}

.metodo small {
  font-size: 11px;
  color: #8a97a8;
}

.panel-formulario {
  border: 1px solid #e8edf3;
  border-radius: 10px;
  padding: 17px;
  background: #fff;
}

.panel-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 17px;
  font-size: 13px;
  color: #26384d;
}

.detalle-nota {
  background: #f8fafc;
  border: 1px solid #e8edf3;
  border-radius: 8px;
  padding: 13px;
  margin-top: 12px;
  font-size: 12px;
  color: #34445a;
}

.detalle-label {
  display: block;
  color: #8a97a8;
  font-size: 11px;
  margin-bottom: 4px;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 15px;
}

@media (max-width: 600px) {
  .selector-metodo {
    grid-template-columns: 1fr;
  }

  .panel-formulario {
    padding: 13px;
  }
}
</style>

```
