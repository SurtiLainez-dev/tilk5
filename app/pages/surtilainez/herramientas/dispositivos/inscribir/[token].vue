
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRuntimeConfig } from '#app'
import axios from 'axios'

definePageMeta({
  layout: false
})

useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] })

interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
}

interface Dispositivo {
  uuid: string
  nombre: string
  tipo?: string
  sistema_operativo?: string
  navegador?: string
  estado: string
}

interface ValidacionInscripcion {
  inscripcion_uuid?: string
  expira_at?: string
  dispositivo: Dispositivo
  certificado?: {
    vigencia_dias?: number
    requiere_csr?: boolean
    clave_privada_en_dispositivo?: boolean
  }
}

interface EmisionCertificado {
  certificado_uuid?: string
  certificado_pem: string
  expira_at?: string
}

type Paso = 1 | 2 | 3

const route = useRoute()
const apiDispositivos = axios.create({ baseURL: useRuntimeConfig().public.api2Base, timeout: 20000 })

const token = computed(() => {
  const valor = route.params.token
  return typeof valor === 'string' ? valor : ''
})

const tokenValido = computed(() =>
    /^[a-f0-9]{64}$/i.test(token.value)
)

const paso = ref<Paso>(1)

const validando = ref(false)
const procesando = ref(false)
const preparandoArchivo = ref(false)

const error = ref('')
const mensajeProceso = ref('')

const validacion = ref<ValidacionInscripcion | null>(null)
const emision = ref<EmisionCertificado | null>(null)

const password = ref('')
const confirmarPassword = ref('')

const archivoDescargado = ref(false)

let clavePrivadaTemporal: any = null
let certificadoTemporal = ''

const dispositivo = computed(() =>
    validacion.value?.dispositivo || null
)

const nombreDispositivo = computed(() =>
    dispositivo.value?.nombre || 'Dispositivo'
)

const passwordValida = computed(() =>
    password.value.length >= 12 &&
    password.value === confirmarPassword.value
)

const fecha = (valor?: string | null) => {
  if (!valor) return 'No disponible'

  const d = new Date(valor.replace(' ', 'T'))

  return Number.isNaN(d.getTime())
      ? valor
      : d.toLocaleString('es-HN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      })
}

const obtenerError = (e: any): string =>
    e?.response?.data?.message ||
    e?.message ||
    'Ocurrió un error inesperado.'

const limpiarClaveTemporal = () => {
  clavePrivadaTemporal = null
  certificadoTemporal = ''
}

const validarToken = async (): Promise<boolean> => {
  if (!tokenValido.value) {
    error.value = 'El enlace de inscripción es inválido.'
    return false
  }

  validando.value = true
  error.value = ''

  try {
    const respuesta = await apiDispositivos.get<
        ApiResponse<ValidacionInscripcion>
    >(
        `dispositivos/inscripciones/${encodeURIComponent(
            token.value
        )}`
    )

    const resultado = respuesta.data

    if (!resultado?.success || !resultado.data) {
      throw new Error(
          resultado?.message ||
          'No se pudo validar el enlace.'
      )
    }

    if (
        resultado.data.dispositivo?.estado !== 'AUTORIZADO'
    ) {
      throw new Error(
          'El dispositivo no está autorizado.'
      )
    }

    validacion.value = resultado.data

    return true
  } catch (e) {
    error.value = obtenerError(e)
    validacion.value = null
    return false
  } finally {
    validando.value = false
  }
}

const continuar = async () => {
  if (validando.value || !tokenValido.value) return

  const valido = await validarToken()

  if (valido) {
    paso.value = 2
  }
}

const descargarP12 = async (forge: any) => {
  if (!clavePrivadaTemporal || !certificadoTemporal) {
    throw new Error(
        'No se encuentra disponible la clave privada o el certificado.'
    )
  }

  if (!passwordValida.value) {
    throw new Error(
        'La contraseña debe tener al menos 12 caracteres y coincidir.'
    )
  }

  preparandoArchivo.value = true

  try {
    const certificado = forge.pki.certificateFromPem(
        certificadoTemporal
    )

    // Verificar que el certificado corresponda
    // a la clave privada generada en este navegador.
    const publicaLocal = forge.pki.publicKeyToPem(
        forge.pki.setRsaPublicKey(
            clavePrivadaTemporal.n,
            clavePrivadaTemporal.e
        )
    )

    const publicaCertificado = forge.pki.publicKeyToPem(
        certificado.publicKey
    )

    if (publicaLocal !== publicaCertificado) {
      throw new Error(
          'El certificado recibido no corresponde a la clave privada.'
      )
    }

    const certificadoDer = forge.pem.decode(certificadoTemporal)[0].body
    const certificadoAsn1 = forge.asn1.fromDer(certificadoDer)
    if (forge.asn1.toDer(certificadoAsn1).getBytes() !== certificadoDer) {
      throw new Error('No se pudo conservar el certificado original para la instalación.')
    }

    // Forge reconstruye el identificador de firma y agrega parámetros NULL
    // en certificados ECDSA. Empaquetar el ASN.1 original conserva el DER.
    const convertirCertificado = forge.pki.certificateToAsn1
    let p12
    try {
      forge.pki.certificateToAsn1 = (cert: any) => (
          cert === certificado ? certificadoAsn1 : convertirCertificado(cert)
      )
      p12 = forge.pkcs12.toPkcs12Asn1(clavePrivadaTemporal, [certificado], password.value, {
        algorithm: '3des',
        friendlyName: 'Tilk Cloud Device'
      })
    } finally {
      forge.pki.certificateToAsn1 = convertirCertificado
    }

    const der = forge.asn1.toDer(p12).getBytes()
    const bytes = new Uint8Array(der.length)

    for (let i = 0; i < der.length; i++) {
      bytes[i] = der.charCodeAt(i)
    }

    const blob = new Blob([bytes], {
      type: 'application/x-pkcs12'
    })

    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `tilk-dispositivo-${
        dispositivo.value?.uuid || 'certificado'
    }.p12`

    document.body.appendChild(a)
    a.click()
    a.remove()

    setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 60000)

    archivoDescargado.value = true

    limpiarClaveTemporal()

    password.value = ''
    confirmarPassword.value = ''
  } finally {
    preparandoArchivo.value = false
  }
}

const generarCertificado = async () => {
  if (
      procesando.value ||
      !validacion.value ||
      !passwordValida.value
  ) {
    return
  }

  error.value = ''
  mensajeProceso.value = ''
  procesando.value = true

  try {
    if (!window.isSecureContext) {
      throw new Error(
          'Este proceso requiere HTTPS o localhost.'
      )
    }

    // No repetir una emisión si ya se obtuvo
    // un certificado en esta sesión.
    if (emision.value) {
      throw new Error(
          'El certificado ya fue emitido. Debes preparar su archivo de instalación.'
      )
    }

    const modulo = await import('node-forge')
    const forge = modulo.default || modulo

    // Confirmar nuevamente que el enlace es válido.
    const valido = await validarToken()

    if (!valido || !validacion.value) {
      throw new Error(
          'La inscripción ya no está disponible.'
      )
    }

    mensajeProceso.value =
        'Generando clave privada RSA de 3072 bits...'

    const claves = await new Promise<any>(
        (resolve, reject) => {
          forge.pki.rsa.generateKeyPair(
              {
                bits: 3072,
                workers: 2
              },
              (err: any, pair: any) => {
                if (err) {
                  reject(err)
                } else {
                  resolve(pair)
                }
              }
          )
        }
    )

    clavePrivadaTemporal = claves.privateKey

    mensajeProceso.value =
        'Preparando solicitud de certificado (CSR)...'

    const csr = forge.pki.createCertificationRequest()

    csr.publicKey = claves.publicKey

    csr.setSubject([
      {
        name: 'commonName',
        value: validacion.value.dispositivo.uuid
      },
      {
        name: 'organizationName',
        value: 'Tilk Cloud'
      }
    ])

    csr.sign(
        claves.privateKey,
        forge.md.sha256.create()
    )

    if (!csr.verify()) {
      throw new Error(
          'No se pudo verificar la solicitud CSR.'
      )
    }

    const csrPem =
        forge.pki.certificationRequestToPem(csr)

    mensajeProceso.value =
        'Solicitando certificado al servidor Tilk...'

    const respuesta = await apiDispositivos.post<
        ApiResponse<EmisionCertificado>
    >(
        `dispositivos/inscripciones/${encodeURIComponent(
            token.value
        )}/emitir`,
        {
          csr_pem: csrPem,
          vigencia_dias: 90
        }
    )

    const resultado = respuesta.data

    if (
        !resultado?.success ||
        !resultado.data?.certificado_pem
    ) {
      throw new Error(
          resultado?.message ||
          'No se recibió el certificado firmado.'
      )
    }

    emision.value = resultado.data
    certificadoTemporal = resultado.data.certificado_pem

    mensajeProceso.value =
        'Preparando archivo protegido de instalación...'

    await descargarP12(forge)

    mensajeProceso.value = ''
    paso.value = 3
  } catch (e) {
    error.value = obtenerError(e)
    mensajeProceso.value = ''

    if (!emision.value) {
      limpiarClaveTemporal()
    }
  } finally {
    procesando.value = false
  }
}

const reintentarDescarga = async () => {
  if (!emision.value || !clavePrivadaTemporal) return

  error.value = ''

  try {
    const modulo = await import('node-forge')
    const forge = modulo.default || modulo

    await descargarP12(forge)

    paso.value = 3
  } catch (e) {
    error.value = obtenerError(e)
  }
}

watch(token, () => {
  paso.value = 1
  error.value = ''
  mensajeProceso.value = ''

  validacion.value = null
  emision.value = null

  archivoDescargado.value = false

  password.value = ''
  confirmarPassword.value = ''

  limpiarClaveTemporal()
})
</script>

<template>
  <v-app>
    <div class="inscripcion-page">
      <header class="inscripcion-header">
        <div class="marca">
          <v-avatar
              color="blue-lighten-5"
              rounded="lg"
              size="52"
          >
            <v-icon
                icon="mdi-shield-key-outline"
                color="primary"
                size="30"
            />
          </v-avatar>

          <div>
            <div class="marca-titulo">
              TILK CLOUD
            </div>

            <div class="marca-subtitulo">
              Seguridad de dispositivos
            </div>
          </div>
        </div>

        <v-chip
            color="primary"
            variant="tonal"
            size="small"
        >
          Inscripción segura
        </v-chip>
      </header>

      <main class="inscripcion-main">
        <v-card
            rounded="xl"
            elevation="4"
            class="inscripcion-card"
        >
          <div class="card-encabezado">
            <v-avatar
                color="blue-lighten-5"
                size="72"
            >
              <v-icon
                  :icon="
                  paso === 3
                    ? 'mdi-check-decagram-outline'
                    : 'mdi-laptop'
                "
                  color="primary"
                  size="40"
              />
            </v-avatar>

            <h1>
              {{
                paso === 3
                    ? 'Certificado preparado'
                    : 'Registrar dispositivo'
              }}
            </h1>

            <p>
              {{
                paso === 3
                    ? 'Tu certificado digital está listo para instalarse.'
                    : 'Vincula este equipo al sistema de seguridad de Tilk Cloud.'
              }}
            </p>
          </div>

          <v-card-text class="px-6 pb-6">
            <v-alert
                v-if="error"
                type="error"
                variant="tonal"
                class="mb-5"
                closable
                @click:close="error = ''"
            >
              {{ error }}
            </v-alert>

            <v-alert
                v-if="mensajeProceso"
                type="info"
                variant="tonal"
                class="mb-5"
            >
              <v-progress-circular
                  indeterminate
                  size="18"
                  width="2"
                  class="mr-2"
              />

              {{ mensajeProceso }}
            </v-alert>

            <template v-if="!tokenValido">
              <v-alert
                  type="error"
                  variant="tonal"
              >
                El enlace de inscripción tiene un formato inválido.
              </v-alert>
            </template>

            <template v-else-if="paso === 1">
              <v-alert
                  type="info"
                  variant="tonal"
                  class="mb-5"
              >
                Este proceso debe realizarse desde el equipo
                que deseas registrar.
              </v-alert>

              <div class="pasos-titulo">
                Antes de continuar
              </div>

              <div class="requisito">
                <v-icon
                    icon="mdi-check-circle-outline"
                    color="success"
                />

                <span>
                  Utiliza el dispositivo autorizado
                  por tu administrador.
                </span>
              </div>

              <div class="requisito">
                <v-icon
                    icon="mdi-check-circle-outline"
                    color="success"
                />

                <span>
                  Mantén abierto el navegador
                  durante el procedimiento.
                </span>
              </div>

              <div class="requisito">
                <v-icon
                    icon="mdi-check-circle-outline"
                    color="success"
                />

                <span>
                  No compartas este enlace con otras personas.
                </span>
              </div>

              <v-btn
                  block
                  color="primary"
                  size="x-large"
                  rounded="lg"
                  class="mt-6"
                  append-icon="mdi-arrow-right"
                  :loading="validando"
                  :disabled="validando"
                  @click="continuar"
              >
                Continuar inscripción
              </v-btn>
            </template>

            <template v-else-if="paso === 2">
              <div class="text-center mb-5">
                <v-icon
                    icon="mdi-shield-check-outline"
                    color="success"
                    size="48"
                    class="mb-3"
                />

                <h2 class="text-h6 font-weight-bold">
                  Dispositivo autorizado
                </h2>

                <p class="text-body-2 text-medium-emphasis mt-2">
                  {{ nombreDispositivo }}
                </p>
              </div>

              <v-alert
                  type="success"
                  variant="tonal"
                  class="mb-5"
              >
                Tilk verificó correctamente el enlace
                de inscripción.
              </v-alert>

              <v-alert
                  v-if="emision && !archivoDescargado"
                  type="warning"
                  variant="tonal"
                  class="mb-5"
              >
                El certificado ya fue emitido, pero todavía
                no se descargó el archivo de instalación.
                No cierres esta página.
              </v-alert>

              <p class="text-body-2 mb-4">
                Tilk generará una clave privada en este
                navegador y solicitará el certificado
                al servidor.
              </p>

              <p class="text-body-2 mb-4">
                Establece una contraseña para proteger
                el archivo de instalación.
              </p>

              <v-text-field
                  v-model="password"
                  label="Contraseña del certificado"
                  type="password"
                  variant="outlined"
                  autocomplete="new-password"
                  :disabled="procesando"
                  hint="Mínimo 12 caracteres."
                  persistent-hint
                  class="mb-4"
              />

              <v-text-field
                  v-model="confirmarPassword"
                  label="Confirmar contraseña"
                  type="password"
                  variant="outlined"
                  autocomplete="new-password"
                  :disabled="procesando"
                  class="mb-3"
              />

              <v-alert
                  type="warning"
                  variant="tonal"
                  density="comfortable"
                  class="mb-5"
              >
                Conserva esta contraseña. Será necesaria
                para instalar el certificado en el equipo.
              </v-alert>

              <v-btn
                  v-if="!emision"
                  block
                  color="primary"
                  size="large"
                  class="accion-inscripcion"
                  prepend-icon="mdi-key-chain"
                  :loading="procesando"
                  :disabled="!passwordValida || procesando"
                  @click="generarCertificado"
              >
                Generar clave y solicitar certificado
              </v-btn>

              <v-btn
                  v-else
                  block
                  color="primary"
                  size="large"
                  prepend-icon="mdi-download"
                  :loading="preparandoArchivo"
                  :disabled="!passwordValida"
                  @click="reintentarDescarga"
              >
                Descargar certificado
              </v-btn>

              <v-btn
                  v-if="!procesando && !emision"
                  block
                  variant="outlined"
                  color="primary"
                  class="mt-3"
                  @click="paso = 1"
              >
                Volver
              </v-btn>
            </template>

            <template v-else>
              <div class="text-center">
                <v-icon
                    icon="mdi-check-circle"
                    color="success"
                    size="70"
                    class="mb-4"
                />

                <h2 class="text-h6 font-weight-bold mb-3">
                  Certificado emitido
                </h2>

                <p class="text-body-2 mb-4">
                  El archivo de instalación .p12
                  se ha preparado para su descarga.
                </p>
              </div>

              <v-alert
                  type="success"
                  variant="tonal"
                  class="mb-4"
              >
                El certificado quedó registrado en Tilk.
              </v-alert>

              <v-list density="compact">
                <v-list-item
                    title="Dispositivo"
                    :subtitle="nombreDispositivo"
                />

                <v-list-item
                    title="Vencimiento"
                    :subtitle="fecha(emision?.expira_at)"
                />

                <v-list-item
                    title="Archivo"
                    subtitle="Certificado PKCS#12 (.p12)"
                />
              </v-list>

              <v-alert
                  type="warning"
                  variant="tonal"
                  class="mt-4"
              >
                Debes instalar el archivo .p12 en
                Windows o Android. La descarga no
                instala automáticamente el certificado.
              </v-alert>

              <p class="text-body-2 text-medium-emphasis mt-4">
                Guarda el archivo y su contraseña
                de forma segura.
              </p>
            </template>
          </v-card-text>
        </v-card>

        <div class="pie-seguridad">
          <v-icon
              icon="mdi-lock-outline"
              size="17"
          />

          <span>
            Tilk Cloud · Inscripción de dispositivos
          </span>
        </div>
      </main>
    </div>
  </v-app>
</template>

<style scoped>
.accion-inscripcion { height: auto; min-height: 44px; padding-block: 8px; }
.accion-inscripcion :deep(.v-btn__content) { white-space: normal; text-align: center; flex-shrink: 1; }
.inscripcion-page {
  min-height: 100vh;
  background: #f4f7fb;
  color: #253342;
}

.inscripcion-header {
  min-height: 92px;
  padding: 20px 6%;
  background: #fff;
  border-bottom: 1px solid #e4eaf2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.marca {
  display: flex;
  align-items: center;
  gap: 14px;
}

.marca-titulo {
  font-size: 19px;
  font-weight: 800;
  color: #1263a5;
  letter-spacing: 1px;
}

.marca-subtitulo {
  font-size: 13px;
  color: #7c8794;
}

.inscripcion-main {
  max-width: 610px;
  margin: 0 auto;
  padding: 65px 18px 40px;
}

.inscripcion-card {
  background: #fff;
  overflow: hidden;
}

.card-encabezado {
  text-align: center;
  padding: 38px 25px 24px;
}

.card-encabezado h1 {
  font-size: 26px;
  font-weight: 750;
  margin: 20px 0 8px;
}

.card-encabezado p {
  color: #788491;
  font-size: 14px;
  line-height: 1.7;
}

.pasos-titulo {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 20px;
}

.requisito {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  margin-bottom: 20px;
  font-size: 14px;
  line-height: 1.6;
}

.requisito .v-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.pie-seguridad {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #84909e;
  font-size: 12px;
  margin-top: 25px;
}

@media (max-width: 600px) {
  .inscripcion-header {
    padding: 16px;
  }

  .inscripcion-main {
    padding-top: 30px;
  }

  .card-encabezado h1 {
    font-size: 23px;
  }

  .inscripcion-header .v-chip {
    display: none;
  }
}
</style>
