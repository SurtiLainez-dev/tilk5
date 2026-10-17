
<template>
  <v-container class="portal-proveedor py-6 py-md-10">
    <div class="portal-encabezado mb-6">
      <div class="d-flex align-center ga-3">
        <v-avatar color="primary" variant="tonal" size="52">
          <v-icon icon="mdi-shield-check-outline" size="29" />
        </v-avatar>

        <div>
          <div class="portal-marca">SURTIDORA LAÍNEZ</div>
          <h1 class="portal-titulo">Portal de garantías</h1>
          <div class="text-medium-emphasis">
            Consulta segura para proveedores
          </div>
        </div>
      </div>
    </div>

    <!-- ACCESO POR PIN -->
    <v-card
        v-if="!autorizado"
        class="mx-auto"
        max-width="600"
        rounded="xl"
        elevation="2"
    >
      <v-card-title class="pa-5 pb-2 d-flex align-center ga-2">
        <v-icon icon="mdi-lock-outline" color="primary" />
        Acceso protegido
      </v-card-title>

      <v-card-text class="px-5 pb-5">
        <v-alert
            type="info"
            variant="tonal"
            density="comfortable"
            class="mb-5"
        >
          Este enlace es confidencial y está destinado exclusivamente
          a Surtidora Laínez y al proveedor autorizado.
        </v-alert>

        <div class="text-subtitle-1 font-weight-bold mb-3">
          Aviso de seguridad y privacidad
        </div>

        <p class="mb-3">
          Para proteger la información de las garantías, este portal
          registra información técnica de los accesos realizados.
        </p>

        <div class="aviso-detalle mb-4">
          <div class="d-flex align-start ga-2 mb-2">
            <v-icon icon="mdi-ip-network-outline" color="primary" />
            <span>Dirección IP utilizada para acceder.</span>
          </div>

          <div class="d-flex align-start ga-2 mb-2">
            <v-icon icon="mdi-monitor-cellphone" color="primary" />
            <span>
              Información técnica del dispositivo, navegador
              y sistema operativo.
            </span>
          </div>

          <div class="d-flex align-start ga-2">
            <v-icon icon="mdi-clock-outline" color="primary" />
            <span>
              Fecha, hora y resultado de los intentos de acceso.
            </span>
          </div>
        </div>

        <p class="mb-4">
          La información consultada no debe compartirse con personas
          ajenas al proveedor autorizado. El enlace tiene una vigencia
          máxima de 15 días desde su creación.
        </p>

        <v-checkbox
            v-model="aceptaAviso"
            color="primary"
            hide-details
            class="mb-4"
        >
          <template #label>
            <span class="text-body-2">
              He leído y acepto el aviso de seguridad y el registro
              de los datos técnicos de acceso.
            </span>
          </template>
        </v-checkbox>

        <v-text-field
            v-model="pin"
            label="PIN de acceso"
            placeholder="Ingresa los 5 caracteres"
            prepend-inner-icon="mdi-form-textbox-password"
            :type="mostrarPin ? 'text' : 'password'"
            :append-inner-icon="mostrarPin ? 'mdi-eye-off' : 'mdi-eye'"
            maxlength="5"
            autocomplete="off"
            autocapitalize="characters"
            variant="outlined"
            :disabled="verificando"
            @update:model-value="normalizarPin"
            @click:append-inner="mostrarPin = !mostrarPin"
            @keyup.enter="verificarAcceso"
        />

        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
        >
          {{ error }}
        </v-alert>

        <v-btn
            block
            color="primary"
            size="large"
            prepend-icon="mdi-lock-open-check-outline"
            :loading="verificando"
            :disabled="!aceptaAviso || pin.length !== 5"
            @click="verificarAcceso"
        >
          Acceder al expediente
        </v-btn>
      </v-card-text>
    </v-card>

    <!-- EXPEDIENTE AUTORIZADO -->
    <template v-else>
      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          class="mb-4"
          closable
          @click:close="error = ''"
      >
        {{ error }}
      </v-alert>

      <div
          class="d-flex align-center justify-space-between flex-wrap ga-3 mb-5"
      >
        <div>
          <h2 class="text-h5 font-weight-bold">
            Expediente de garantía
          </h2>
          <div class="text-medium-emphasis">
            Información compartida con el proveedor autorizado
          </div>
        </div>

        <v-btn
            color="error"
            variant="outlined"
            prepend-icon="mdi-logout"
            :loading="saliendo"
            @click="cerrarSesion"
        >
          Cerrar acceso
        </v-btn>
      </div>

      <v-card
          v-if="cargandoExpediente"
          rounded="xl"
          class="pa-8 text-center"
      >
        <v-progress-circular indeterminate color="primary" />
        <div class="mt-3">Cargando expediente...</div>
      </v-card>

      <!-- Nunca se renderiza si expediente es null -->
      <template v-else-if="expediente">
        <!-- 1. DOCUMENTOS Y ARCHIVOS -->
        <v-card rounded="xl" variant="outlined" class="mb-4">
          <v-card-title class="seccion-titulo">
            <v-icon
                icon="mdi-file-document-multiple-outline"
                color="primary"
                class="mr-2"
            />
            Documentos y archivos autorizados
          </v-card-title>

          <v-card-text>
            <v-alert
                type="info"
                variant="tonal"
                density="compact"
                class="mb-4"
            >
              Solamente se muestran los documentos, fotografías
              y videos autorizados para compartir con el proveedor.
            </v-alert>

            <div
                v-if="!documentos.length"
                class="text-center py-8 text-medium-emphasis"
            >
              <v-icon
                  icon="mdi-folder-open-outline"
                  size="42"
                  class="mb-2"
              />
              <div>No hay documentos públicos disponibles.</div>
            </div>

            <v-list v-else lines="two" class="lista-documentos">
              <template
                  v-for="(documento, index) in documentos"
                  :key="documento.id ?? index"
              >
                <v-list-item>
                  <template #prepend>
                    <v-avatar
                        color="primary"
                        variant="tonal"
                        rounded="lg"
                    >
                      <v-icon :icon="iconoDocumento(documento)" />
                    </v-avatar>
                  </template>

                  <v-list-item-title class="font-weight-medium">
                    {{ nombreDocumento(documento) }}
                  </v-list-item-title>

                  <v-list-item-subtitle>
                    {{ descripcionDocumento(documento) }}
                  </v-list-item-subtitle>

                  <template #append>
                    <v-btn
                        color="primary"
                        variant="tonal"
                        size="small"
                        prepend-icon="mdi-open-in-new"
                        :loading="abriendoDocumento === String(documento.id)"
                        @click="abrirDocumento(documento)"
                    >
                      Ver
                    </v-btn>
                  </template>
                </v-list-item>

                <v-divider
                    v-if="index < documentos.length - 1"
                />
              </template>
            </v-list>
          </v-card-text>
        </v-card>

        <!-- 2. PROVEEDOR Y CLIENTE -->
        <v-row>
          <v-col cols="12" md="6">
            <v-card rounded="xl" variant="outlined" height="100%">
              <v-card-title class="seccion-titulo">
                <v-icon
                    icon="mdi-domain"
                    color="primary"
                    class="mr-2"
                />
                Proveedor autorizado
              </v-card-title>

              <v-card-text>
                <div class="dato-etiqueta">
                  Nombre del proveedor
                </div>

                <div class="dato-valor">
                  {{ nombreProveedor }}
                </div>

                <div
                    v-if="fechaVencimiento"
                    class="mt-3 text-medium-emphasis"
                >
                  <v-icon
                      icon="mdi-calendar-clock"
                      size="17"
                      class="mr-1"
                  />
                  Acceso válido hasta:
                  {{ formatearFecha(fechaVencimiento) }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card rounded="xl" variant="outlined" height="100%">
              <v-card-title class="seccion-titulo">
                <v-icon
                    icon="mdi-account-outline"
                    color="primary"
                    class="mr-2"
                />
                Cliente
              </v-card-title>

              <v-card-text>
                <div class="dato-etiqueta">
                  Nombre del cliente
                </div>

                <div class="dato-valor">
                  {{ nombreCliente }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- 3. INFORMACIÓN DEL ARTÍCULO -->
        <v-card rounded="xl" variant="outlined" class="mt-4">
          <v-card-title class="seccion-titulo">
            <v-icon
                icon="mdi-package-variant-closed"
                color="primary"
                class="mr-2"
            />
            Información del artículo
          </v-card-title>

          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <div class="dato-etiqueta">Artículo</div>
                <div class="dato-valor">
                  {{
                    valor(
                        expediente?.articulo?.nombre ??
                        expediente?.articulo?.nombre_articulo
                    )
                  }}
                </div>
              </v-col>

              <v-col cols="12" md="6">
                <div class="dato-etiqueta">
                  Serie del fabricante
                </div>
                <div class="dato-valor">
                  {{
                    valor(expediente?.articulo?.serie_fabricante)
                  }}
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- 4. COMENTARIO DEL CLIENTE -->
        <v-card rounded="xl" variant="outlined" class="mt-4">
          <v-card-title class="seccion-titulo">
            <v-icon
                icon="mdi-comment-text-outline"
                color="primary"
                class="mr-2"
            />
            Comentario del cliente
          </v-card-title>

          <v-card-text>
            <div class="comentario-cliente">
              {{
                valor(expediente?.garantia?.comentario_cliente)
              }}
            </div>
          </v-card-text>
        </v-card>
      </template>
    </template>

    <div class="text-center text-caption text-medium-emphasis mt-7">
      © Surtidora Laínez · Portal de consulta confidencial
    </div>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

definePageMeta({
  layout: false
})

useHead({
  title: 'Consulta de garantía | Surtidora Laínez',
  meta: [
    { name: 'robots', content: 'noindex, nofollow, noarchive' },
    { name: 'referrer', content: 'no-referrer' }
  ]
})

interface DocumentoProveedor {
  id?: number | string
  nombre?: string
  nombre_original?: string
  descripcion?: string
  tipo?: string
  mime_type?: string
  url?: string
}

interface ExpedienteProveedor {
  proveedor?: {
    id?: number
    nombre?: string
    nombre_proveedor?: string
  }
  garantia?: {
    codigo?: string
    cod?: string
    estado?: string
    ubicacion_articulo?: string
    comentario_cliente?: string | null
  }
  cliente?: {
    nombre?: string
    nombres?: string
    apellidos?: string
  }
  articulo?: {
    nombre?: string
    nombre_articulo?: string
    serie_fabricante?: string
  }
  archivos?: DocumentoProveedor[]
  documentos?: DocumentoProveedor[]
  expires_at?: string
  enlace?: {
    expires_at?: string
  }
}

interface ApiRespuesta<T> {
  ok?: boolean
  message?: string
  data?: T
}

interface Verificacion {
  access_token?: string
  token?: string
  expires_at?: string
}

const route = useRoute()
const config = useRuntimeConfig()

const tokenEnlace = computed(() =>
    String(route.params.token || '')
)

const apiBase = String(
    config.public.apiBase || 'https://grupolainez.com/api'
).replace(/\/+$/, '')

const baseEndpoint = computed(() =>
    `${apiBase}/garantias/proveedor/${encodeURIComponent(tokenEnlace.value)}`
)

const aceptaAviso = ref(false)
const pin = ref('')
const mostrarPin = ref(false)
const verificando = ref(false)
const cargandoExpediente = ref(false)
const saliendo = ref(false)
const autorizado = ref(false)
const error = ref('')
const accessToken = ref('')
const fechaAcceso = ref('')
const expediente = ref<ExpedienteProveedor | null>(null)
const abriendoDocumento = ref('')

function normalizarPin(value: string) {
  pin.value = String(value || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 5)
}

function mensajeError(e: any): string {
  const estado =
      e?.response?.status ||
      e?.statusCode ||
      e?.status

  if (estado === 404) {
    return 'El enlace no existe o ya no está disponible.'
  }

  if (estado === 410) {
    return 'Este enlace ha vencido o fue revocado. Solicita uno nuevo a Surtidora Laínez.'
  }

  if (estado === 429) {
    return 'Demasiados intentos de acceso. Intenta nuevamente más tarde.'
  }

  if (estado === 401 || estado === 403) {
    return 'PIN incorrecto o acceso no autorizado.'
  }

  return (
      e?.data?.message ||
      e?.response?._data?.message ||
      e?.message ||
      'No fue posible completar la operación.'
  )
}

function valor(dato: unknown): string {
  if (
      dato === null ||
      dato === undefined ||
      dato === ''
  ) {
    return 'No disponible'
  }

  return String(dato)
}

function formatearFecha(dato: string): string {
  const fecha = new Date(dato)

  if (Number.isNaN(fecha.getTime())) {
    return dato
  }

  return fecha.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const nombreProveedor = computed(() => {
  const proveedor = expediente.value?.proveedor

  return valor(
      proveedor?.nombre ??
      proveedor?.nombre_proveedor
  )
})

const nombreCliente = computed(() => {
  const cliente = expediente.value?.cliente

  if (!cliente) {
    return 'No disponible'
  }

  if (cliente.nombre) {
    return cliente.nombre
  }

  return valor(
      [cliente.nombres, cliente.apellidos]
          .filter(Boolean)
          .join(' ')
          .trim()
  )
})

const fechaVencimiento = computed(() =>
    expediente.value?.expires_at ||
    expediente.value?.enlace?.expires_at ||
    fechaAcceso.value
)

const documentos = computed<DocumentoProveedor[]>(() => {
  const datos = expediente.value

  if (!datos) {
    return []
  }

  const archivos =
      datos.archivos ??
      datos.documentos ??
      []

  return Array.isArray(archivos) ? archivos : []
})

function nombreDocumento(doc: DocumentoProveedor): string {
  return (
      doc.nombre_original ||
      doc.nombre ||
      doc.descripcion ||
      `Documento ${doc.id ?? ''}`
  )
}

function descripcionDocumento(doc: DocumentoProveedor): string {
  return doc.tipo || doc.mime_type || 'Archivo de garantía'
}

function iconoDocumento(doc: DocumentoProveedor): string {
  const tipo =
      `${doc.mime_type || ''} ${doc.tipo || ''}`.toLowerCase()

  if (tipo.includes('video')) {
    return 'mdi-video-outline'
  }

  if (
      tipo.includes('image') ||
      tipo.includes('imagen') ||
      tipo.includes('foto')
  ) {
    return 'mdi-image-outline'
  }

  if (tipo.includes('pdf')) {
    return 'mdi-file-pdf-box'
  }

  return 'mdi-file-document-outline'
}

function headersAcceso() {
  return {
    Authorization: `Bearer ${accessToken.value}`
  }
}

async function verificarAcceso() {
  if (
      verificando.value ||
      !aceptaAviso.value ||
      pin.value.length !== 5 ||
      !tokenEnlace.value
  ) {
    return
  }

  verificando.value = true
  error.value = ''

  try {
    const respuesta = await $fetch<ApiRespuesta<Verificacion>>(
        `${baseEndpoint.value}/verificar`,
        {
          method: 'POST',
          body: {
            acepta_aviso: true,
            pin: pin.value
          },
          credentials: 'omit'
        }
    )

    if (respuesta.ok === false) {
      throw new Error(
          respuesta.message ||
          'No fue posible verificar el acceso.'
      )
    }

    const token =
        respuesta.data?.access_token ||
        respuesta.data?.token

    if (!token) {
      throw new Error(
          'El servidor no devolvió un token de acceso.'
      )
    }

    accessToken.value = token
    fechaAcceso.value = respuesta.data?.expires_at || ''

    pin.value = ''

    await cargarExpediente()

    autorizado.value = true
  } catch (e: any) {
    accessToken.value = ''
    autorizado.value = false
    expediente.value = null
    error.value = mensajeError(e)
  } finally {
    verificando.value = false
  }
}

async function cargarExpediente() {
  cargandoExpediente.value = true

  try {
    const respuesta = await $fetch<ApiRespuesta<ExpedienteProveedor>>(
        baseEndpoint.value,
        {
          method: 'GET',
          headers: headersAcceso(),
          credentials: 'omit'
        }
    )

    if (respuesta.ok === false || !respuesta.data) {
      throw new Error(
          respuesta.message ||
          'No se pudo obtener el expediente.'
      )
    }

    expediente.value = respuesta.data
  } finally {
    cargandoExpediente.value = false
  }
}

async function abrirDocumento(documento: DocumentoProveedor) {
  if (!accessToken.value) {
    return
  }

  error.value = ''
  abriendoDocumento.value = String(documento.id ?? '')

  const ventana = window.open('about:blank', '_blank')

  try {
    if (
        documento.id === undefined ||
        documento.id === null
    ) {
      throw new Error(
          'El documento no tiene un identificador válido.'
      )
    }

    const respuesta = await $fetch<
        ApiRespuesta<{ url?: string; signed_url?: string }>
    >(
        `${baseEndpoint.value}/documentos/${encodeURIComponent(String(documento.id))}`,
        {
          method: 'GET',
          headers: headersAcceso(),
          credentials: 'omit'
        }
    )

    if (respuesta.ok === false) {
      throw new Error(
          respuesta.message ||
          'No se pudo abrir el documento.'
      )
    }

    const url =
        respuesta.data?.url ||
        respuesta.data?.signed_url

    if (!url) {
      throw new Error(
          'El servidor no devolvió la URL temporal del documento.'
      )
    }

    const destino = new URL(url)

    if (
        destino.protocol !== 'https:' &&
        destino.protocol !== 'http:'
    ) {
      throw new Error(
          'La URL del documento no es válida.'
      )
    }

    if (ventana && !ventana.closed) {
      ventana.opener = null
      ventana.location.replace(destino.href)
    } else {
      throw new Error(
          'El navegador bloqueó la nueva pestaña. Permite las ventanas emergentes para este sitio.'
      )
    }
  } catch (e: any) {
    if (ventana && !ventana.closed) {
      ventana.close()
    }

    error.value = mensajeError(e)
  } finally {
    abriendoDocumento.value = ''
  }
}

async function cerrarSesion() {
  saliendo.value = true

  try {
    if (accessToken.value) {
      await $fetch(`${baseEndpoint.value}/salir`, {
        method: 'POST',
        headers: headersAcceso(),
        credentials: 'omit'
      })
    }
  } catch {
    // Se elimina el acceso local incluso si falla la solicitud.
  } finally {
    accessToken.value = ''
    fechaAcceso.value = ''
    expediente.value = null
    autorizado.value = false
    aceptaAviso.value = false
    pin.value = ''
    saliendo.value = false
  }
}
</script>

<style scoped>
.portal-proveedor {
  max-width: 1100px;
  min-height: 100vh;
}

.portal-encabezado {
  border-bottom: 1px solid #e4e9ef;
  padding-bottom: 20px;
}

.portal-marca {
  color: #009ec4;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.2px;
}

.portal-titulo {
  font-size: 25px;
  font-weight: 800;
  line-height: 1.25;
  color: #253747;
}

.aviso-detalle {
  background: #f4f8fb;
  border: 1px solid #e1eaf0;
  border-radius: 10px;
  padding: 16px;
  font-size: 14px;
}

.seccion-titulo {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 800;
  padding: 18px 20px 10px;
  white-space: normal;
}

.dato-etiqueta {
  font-size: 12px;
  color: #788797;
  margin-bottom: 4px;
}

.dato-valor {
  font-size: 15px;
  font-weight: 700;
  color: #293b4c;
  overflow-wrap: anywhere;
}

.comentario-cliente {
  padding: 12px 14px;
  background: #f1f8fc;
  border: 1px solid #e2eef5;
  border-radius: 9px;
  font-size: 15px;
  line-height: 1.6;
  color: #293b4c;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.lista-documentos {
  border: 1px solid #e5ebf1;
  border-radius: 10px;
  overflow: hidden;
}

@media (max-width: 600px) {
  .portal-titulo {
    font-size: 21px;
  }

  .seccion-titulo {
    font-size: 15px;
  }

  .dato-valor {
    font-size: 14px;
  }
}
</style>
