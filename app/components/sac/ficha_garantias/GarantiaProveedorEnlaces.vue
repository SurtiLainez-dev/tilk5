
<template>
  <div class="proveedor-workspace">
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <div class="d-flex align-center ga-3">
        <v-avatar color="cyan-lighten-5" size="42" rounded="lg">
          <v-icon icon="mdi-link-variant" color="primary" size="24" />
        </v-avatar>

        <div>
          <div class="titulo">Acceso para proveedores</div>
          <div class="subtitulo">
            Comparte el expediente de garantía mediante un enlace protegido.
          </div>
        </div>
      </div>

      <v-btn
          color="primary"
          prepend-icon="mdi-link-plus"
          :disabled="!editable"
          @click="abrirGenerador"
      >
        Generar enlace
      </v-btn>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        closable
        class="mb-3"
        @click:close="error = ''"
    >
      {{ error }}
    </v-alert>

    <v-alert
        type="info"
        variant="tonal"
        density="compact"
        class="mb-4"
    >
      Cada enlace tiene una duración de 15 días y requiere un PIN.
      El proveedor solo podrá consultar los documentos marcados como públicos.
    </v-alert>

    <!-- ENLACE RECIÉN GENERADO -->
    <v-card
        v-if="generado"
        variant="outlined"
        rounded="lg"
        class="mb-4"
    >
      <v-card-title class="d-flex align-center ga-2 text-subtitle-1">
        <v-icon icon="mdi-check-circle-outline" color="success" />
        Enlace generado
      </v-card-title>

      <v-divider />

      <v-card-text>
        <v-alert
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-4"
        >
          Guarda o comparte estos datos ahora. Por seguridad,
          el PIN no podrá consultarse nuevamente.
        </v-alert>

        <div class="campo-label">Enlace del proveedor</div>

        <div class="d-flex align-center ga-2 mb-4">
          <v-text-field
              :model-value="generado.url"
              variant="outlined"
              density="compact"
              hide-details
              readonly
          />

          <v-btn
              color="primary"
              variant="tonal"
              icon="mdi-content-copy"
              title="Copiar enlace"
              @click="copiar(generado.url, 'Enlace copiado')"
          />
        </div>

        <div class="campo-label">PIN de acceso</div>

        <div class="d-flex align-center ga-3 flex-wrap mb-4">
          <div class="pin-codigo">
            {{ generado.pin }}
          </div>

          <v-btn
              color="primary"
              variant="outlined"
              prepend-icon="mdi-content-copy"
              @click="copiar(generado.pin, 'PIN copiado')"
          >
            Copiar PIN
          </v-btn>
        </div>

        <div class="text-body-2 text-medium-emphasis mb-4">
          Válido hasta: {{ formatearFecha(generado.expires_at) }}
        </div>

        <v-btn
            color="primary"
            prepend-icon="mdi-content-copy"
            @click="copiarMensaje"
        >
          Copiar enlace y PIN
        </v-btn>
      </v-card-text>
    </v-card>

    <!-- HISTORIAL DE ENLACES -->
    <v-card variant="outlined" rounded="lg">
      <div class="d-flex align-center justify-space-between pa-4">
        <div class="text-subtitle-1 font-weight-bold">
          Enlaces generados
        </div>

        <v-btn
            icon="mdi-refresh"
            variant="text"
            size="small"
            :loading="cargando"
            @click="cargarEnlaces"
        />
      </div>

      <v-divider />

      <div v-if="cargando" class="pa-6 text-center">
        <v-progress-circular indeterminate color="primary" />
      </div>

      <div
          v-else-if="!enlaces.length"
          class="pa-8 text-center text-medium-emphasis"
      >
        <v-icon icon="mdi-link-off" size="36" class="mb-2" />
        <div>No hay enlaces generados para esta garantía.</div>
      </div>

      <v-table v-else density="comfortable">
        <thead>
        <tr>
          <th>ID</th>
          <th>Proveedor</th>
          <th>Creación</th>
          <th>Vencimiento</th>
          <th>Estado</th>
          <th class="text-end">Acciones</th>
        </tr>
        </thead>

        <tbody>
        <tr v-for="enlace in enlaces" :key="enlace.id">
          <td>{{ enlace.id }}</td>
          <td>#{{ enlace.proveedor_id }}</td>
          <td>{{ formatearFecha(enlace.created_at) }}</td>
          <td>{{ formatearFecha(enlace.expires_at) }}</td>

          <td>
            <v-chip
                :color="colorEstado(enlace)"
                size="small"
                variant="tonal"
            >
              {{ textoEstado(enlace) }}
            </v-chip>
          </td>

          <td class="text-end">
            <v-btn
                icon="mdi-history"
                size="small"
                variant="text"
                color="primary"
                title="Ver accesos"
                @click="abrirAccesos(enlace)"
            />

            <v-btn
                v-if="esVigente(enlace) && editable"
                icon="mdi-link-off"
                size="small"
                variant="text"
                color="error"
                title="Revocar enlace"
                :loading="revocando === enlace.id"
                @click="confirmarRevocacion(enlace)"
            />
          </td>
        </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- GENERAR ENLACE -->
    <v-dialog v-model="modalGenerar" max-width="460">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4">
          <v-icon
              icon="mdi-link-plus"
              color="primary"
              class="mr-2"
          />
          Generar enlace para proveedor
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <v-alert
              type="info"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            El enlace vencerá automáticamente después de 15 días.
          </v-alert>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="generando"
              @click="modalGenerar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              :loading="generando"
              :disabled="!editable || !proveedorId || proveedorId < 1"
              @click="crear"
          >
            Generar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- REVOCAR ENLACE -->
    <v-dialog v-model="modalRevocar" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-subtitle-1 font-weight-bold pa-4">
          Revocar enlace
        </v-card-title>

        <v-card-text>
          ¿Deseas revocar el enlace #{{ enlaceSeleccionado?.id }}?
          El proveedor perderá inmediatamente el acceso.
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="revocando !== null"
              @click="modalRevocar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              variant="flat"
              :loading="revocando !== null"
              @click="revocar"
          >
            Revocar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- HISTORIAL DE ACCESOS -->
    <v-dialog v-model="modalAccesos" max-width="900">
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center justify-space-between pa-4">
          <span class="text-subtitle-1 font-weight-bold">
            Historial de accesos
          </span>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="modalAccesos = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text>
          <v-progress-linear
              v-if="cargandoAccesos"
              indeterminate
              color="primary"
              class="mb-3"
          />

          <v-table density="compact">
            <thead>
            <tr>
              <th>Fecha</th>
              <th>IP</th>
              <th>Equipo</th>
              <th>Navegador</th>
              <th>Acción</th>
              <th>Resultado</th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="acceso in accesos" :key="acceso.id">
              <td>{{ formatearFecha(acceso.created_at) }}</td>
              <td>{{ acceso.ip_address }}</td>
              <td>
                {{ acceso.dispositivo || '—' }}
                <span class="text-medium-emphasis">
                    {{ acceso.sistema_operativo || '' }}
                  </span>
              </td>
              <td>{{ acceso.navegador || '—' }}</td>
              <td>{{ acceso.accion }}</td>
              <td>{{ acceso.resultado }}</td>
            </tr>

            <tr v-if="!accesos.length && !cargandoAccesos">
              <td colspan="6" class="text-center py-6">
                No hay accesos registrados.
              </td>
            </tr>
            </tbody>
          </v-table>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-snackbar
        v-model="snackbar"
        color="success"
        :timeout="2200"
    >
      {{ mensajeSnackbar }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  FichaGarantiaProveedorService,
  type EnlaceProveedor,
  type EnlaceProveedorGenerado,
  type AccesoProveedor
} from '@/services/sac/ficha_garantia_proveedor.service'

const props = withDefaults(
    defineProps<{
      slug: string
      editable?: boolean
      proveedorIdInicial?: number | null
    }>(),
    {
      editable: false,
      proveedorIdInicial: null
    }
)

const service = FichaGarantiaProveedorService()

// Todos los estados se inicializan aquí para evitar
// valores undefined al renderizar el componente.
const enlaces = ref<EnlaceProveedor[]>([])
const generado = ref<EnlaceProveedorGenerado | null>(null)

const cargando = ref(false)
const generando = ref(false)
const revocando = ref<number | null>(null)

const error = ref('')

const modalGenerar = ref(false)
const modalRevocar = ref(false)
const modalAccesos = ref(false)

const proveedorId = ref<number | null>(
    props.proveedorIdInicial ?? null
)

const enlaceSeleccionado = ref<EnlaceProveedor | null>(null)

const accesos = ref<AccesoProveedor[]>([])
const cargandoAccesos = ref(false)

const snackbar = ref(false)
const mensajeSnackbar = ref('')

// Evita que una respuesta anterior reemplace los
// enlaces cuando el usuario cambia de garantía.
let solicitudActual = 0

function mensajeError(
    e: any,
    predeterminado: string
): string {
  return (
      e?.response?.data?.message ||
      e?.message ||
      predeterminado
  )
}

function normalizarEnlaces(respuesta: any): EnlaceProveedor[] {
  const datos = respuesta?.data

  if (Array.isArray(datos)) {
    return datos
  }

  if (Array.isArray(datos?.data)) {
    return datos.data
  }

  if (Array.isArray(datos?.enlaces)) {
    return datos.enlaces
  }

  if (Array.isArray(respuesta?.enlaces)) {
    return respuesta.enlaces
  }

  return []
}

async function cargarEnlaces() {
  const slug = props.slug
  const solicitud = ++solicitudActual

  enlaces.value = []

  if (!slug) {
    cargando.value = false
    return
  }

  cargando.value = true
  error.value = ''

  try {
    const respuesta = await service.listar(slug)

    if (solicitud !== solicitudActual) return

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'No se pudieron consultar los enlaces.'
      )
    }

    enlaces.value = normalizarEnlaces(respuesta)
  } catch (e: any) {
    if (solicitud !== solicitudActual) return

    enlaces.value = []
    error.value = mensajeError(
        e,
        'No se pudieron cargar los enlaces del proveedor.'
    )
  } finally {
    if (solicitud === solicitudActual) {
      cargando.value = false
    }
  }
}

watch(
    () => props.slug,
    () => {
      generado.value = null
      accesos.value = []
      modalAccesos.value = false
      modalGenerar.value = false
      modalRevocar.value = false

      cargarEnlaces()
    },
    { immediate: true }
)

watch(
    () => props.proveedorIdInicial,
    id => {
      proveedorId.value = id ?? null
    }
)

function abrirGenerador() {
  if (!props.editable) return

  proveedorId.value = props.proveedorIdInicial ?? null
  modalGenerar.value = true
  error.value = ''
}

async function crear() {
  if (
      !props.editable ||
      !props.slug ||
      !proveedorId.value ||
      proveedorId.value < 1 ||
      generando.value
  ) {
    return
  }

  generando.value = true
  error.value = ''

  try {
    const respuesta = await service.generar(
        props.slug,
        proveedorId.value
    )

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'No se pudo generar el enlace.'
      )
    }

    const datos = respuesta?.data

    if (
        !datos ||
        typeof datos.url !== 'string' ||
        typeof datos.pin !== 'string'
    ) {
      throw new Error(
          'El servidor no devolvió el enlace y PIN esperados.'
      )
    }

    generado.value = datos
    modalGenerar.value = false

    // Se actualiza el listado sin borrar el enlace
    // recién generado ni su PIN.
    await cargarEnlaces()
  } catch (e: any) {
    error.value = mensajeError(
        e,
        'No se pudo generar el enlace.'
    )
  } finally {
    generando.value = false
  }
}

function esVigente(enlace: EnlaceProveedor): boolean {
  if (enlace.revocado_at) return false

  if (enlace.expires_at) {
    const fecha = new Date(enlace.expires_at)

    if (!Number.isNaN(fecha.getTime())) {
      return fecha.getTime() > Date.now()
    }
  }

  return enlace.vigente === true
}

function colorEstado(enlace: EnlaceProveedor): string {
  if (enlace.revocado_at) return 'error'
  return esVigente(enlace) ? 'success' : 'warning'
}

function textoEstado(enlace: EnlaceProveedor): string {
  if (enlace.revocado_at) return 'Revocado'
  return esVigente(enlace) ? 'Vigente' : 'Vencido'
}

function confirmarRevocacion(enlace: EnlaceProveedor) {
  if (!props.editable || !esVigente(enlace)) return

  enlaceSeleccionado.value = enlace
  modalRevocar.value = true
}

async function revocar() {
  if (
      !props.editable ||
      !enlaceSeleccionado.value ||
      revocando.value !== null
  ) {
    return
  }

  const id = enlaceSeleccionado.value.id

  revocando.value = id
  error.value = ''

  try {
    const respuesta = await service.revocar(props.slug, id)

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'No se pudo revocar el enlace.'
      )
    }

    modalRevocar.value = false
    enlaceSeleccionado.value = null

    await cargarEnlaces()

    mostrarMensaje('Enlace revocado correctamente')
  } catch (e: any) {
    error.value = mensajeError(
        e,
        'No se pudo revocar el enlace.'
    )
  } finally {
    revocando.value = null
  }
}

function normalizarAccesos(respuesta: any): AccesoProveedor[] {
  const datos = respuesta?.data

  if (Array.isArray(datos)) return datos
  if (Array.isArray(datos?.data)) return datos.data
  if (Array.isArray(datos?.accesos)) return datos.accesos
  if (Array.isArray(respuesta?.accesos)) return respuesta.accesos

  return []
}

async function abrirAccesos(enlace: EnlaceProveedor) {
  enlaceSeleccionado.value = enlace
  accesos.value = []
  modalAccesos.value = true
  cargandoAccesos.value = true
  error.value = ''

  try {
    const respuesta = await service.obtenerAccesos(
        props.slug,
        enlace.id
    )

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'No se pudo consultar el historial.'
      )
    }

    if (
        enlaceSeleccionado.value?.id === enlace.id &&
        modalAccesos.value
    ) {
      accesos.value = normalizarAccesos(respuesta)
    }
  } catch (e: any) {
    error.value = mensajeError(
        e,
        'No se pudo consultar el historial.'
    )
  } finally {
    cargandoAccesos.value = false
  }
}

function mostrarMensaje(mensaje: string) {
  mensajeSnackbar.value = mensaje
  snackbar.value = true
}

async function copiar(texto: string, mensaje: string) {
  try {
    await navigator.clipboard.writeText(texto)
    mostrarMensaje(mensaje)
  } catch {
    error.value =
        'No se pudo copiar al portapapeles. Verifica los permisos del navegador.'
  }
}

async function copiarMensaje() {
  if (!generado.value) return

  const texto = [
    'Surtidora Laínez - Garantía',
    '',
    'Enlace de consulta:',
    generado.value.url,
    '',
    'PIN de acceso:',
    generado.value.pin,
    '',
    'Válido hasta:',
    formatearFecha(generado.value.expires_at),
    '',
    'Acceso exclusivo para el proveedor autorizado.'
  ].join('\n')

  await copiar(texto, 'Enlace y PIN copiados')
}

function formatearFecha(valor?: string | null): string {
  if (!valor) return '—'

  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) {
    return valor
  }

  return fecha.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.proveedor-workspace {
  width: 100%;
  min-width: 0;
}

.titulo {
  font-size: 17px;
  font-weight: 800;
  color: #263747;
}

.subtitulo {
  font-size: 13px;
  color: #8492a1;
  margin-top: 3px;
}

.campo-label {
  font-size: 13px;
  font-weight: 700;
  color: #435466;
  margin-bottom: 7px;
}

.pin-codigo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 160px;
  padding: 10px 20px;
  border: 1px dashed #00a5cb;
  border-radius: 10px;
  background: #effbfe;
  color: #007e9f;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 6px;
  font-family: monospace;
}

@media (max-width: 600px) {
  .titulo {
    font-size: 15px;
  }

  .pin-codigo {
    font-size: 23px;
    min-width: 135px;
  }
}
</style>
