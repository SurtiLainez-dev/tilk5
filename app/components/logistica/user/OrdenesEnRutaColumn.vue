<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  ordenes: any[]
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'seleccionar', orden: any): void
}>()

const { $api } = useNuxtApp()

const search = ref('')

/*
|--------------------------------------------------------------------------
| LINK DE RECEPCIÓN
|--------------------------------------------------------------------------
*/

const dialogLink = ref(false)
const generandoLink = ref(false)
const copiandoLink = ref(false)

const linkOrden = ref('')
const ordenLink = ref<any>(null)

const ordenesFiltradas = computed(() => {
  const texto = search.value.trim().toLowerCase()

  if (!texto) {
    return props.ordenes || []
  }

  return (props.ordenes || []).filter((orden: any) => {
    const codigo = String(
        orden?.codigo ||
        orden?.cod ||
        orden?.numero ||
        ''
    ).toLowerCase()

    const cliente = String(
        nombreCliente(orden)
    ).toLowerCase()

    const colaborador = String(
        nombreColaborador(orden)
    ).toLowerCase()

    return (
        codigo.includes(texto) ||
        cliente.includes(texto) ||
        colaborador.includes(texto)
    )
  })
})

const nombreCliente = (orden: any) => {
  const cliente = orden?.venta?.cliente

  if (!cliente) {
    return 'Cliente sin información'
  }

  return [
    cliente.nombres,
    cliente.apellidos
  ]
      .filter(Boolean)
      .join(' ')
}

const nombreColaborador = (orden: any) => {
  const colaborador =
      orden?.colaborador ||
      orden?.venta?.colaborador

  if (!colaborador) {
    return 'Sin colaborador'
  }

  return [
    colaborador.nombres,
    colaborador.apellidos
  ]
      .filter(Boolean)
      .join(' ')
}

const codigoOrden = (orden: any) => {
  return (
      orden?.codigo ||
      orden?.cod ||
      `Orden #${orden?.id}`
  )
}

const fechaProgramada = (fecha: string | null) => {
  if (!fecha) {
    return 'Sin fecha'
  }

  const partes = fecha.substring(0, 10).split('-')

  if (partes.length !== 3) {
    return fecha
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

const horaRuta = (fecha: string | null) => {
  if (!fecha) {
    return ''
  }

  const date = new Date(fecha)

  if (isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleTimeString('es-HN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

const totalArticulos = (orden: any) => {
  return orden?.venta?.facturas_contados?.length || 0
}

/*
|--------------------------------------------------------------------------
| SOLICITAR LINK
|--------------------------------------------------------------------------
*/

const solicitarLink = async (
    orden: any,
    event?: Event
) => {
  event?.stopPropagation()

  if (!orden?.id) {
    return
  }

  generandoLink.value = true
  linkOrden.value = ''
  ordenLink.value = orden

  try {
    // @ts-ignore
    const { data } = await $api.post(
        `logistica/ordenes-entrega/${orden.id}/link`
    )

    if (!data?.ok || !data?.data?.url) {
      throw new Error(
          data?.message ||
          'No fue posible generar el enlace.'
      )
    }

    linkOrden.value = data.data.url
    dialogLink.value = true
  } catch (error: any) {
    console.error(
        'Error generando link de orden:',
        error
    )

    alert(
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible generar el enlace de recepción.'
    )
  } finally {
    generandoLink.value = false
  }
}

/*
|--------------------------------------------------------------------------
| COPIAR LINK
|--------------------------------------------------------------------------
*/

const copiarLink = async () => {
  if (!linkOrden.value) {
    return
  }

  copiandoLink.value = true

  try {
    await navigator.clipboard.writeText(
        linkOrden.value
    )

    /*
     * Dejamos un pequeño feedback visual
     * antes de cerrar el diálogo.
     */
    setTimeout(() => {
      dialogLink.value = false
      copiandoLink.value = false
    }, 600)
  } catch (error) {
    console.error(
        'No se pudo copiar el link:',
        error
    )

    copiandoLink.value = false
  }
}

/*
|--------------------------------------------------------------------------
| CERRAR DIALOG
|--------------------------------------------------------------------------
*/

const cerrarDialogLink = () => {
  dialogLink.value = false

  setTimeout(() => {
    linkOrden.value = ''
    ordenLink.value = null
  }, 200)
}
</script>

<template>
  <div class="ordenes-column">
    <v-text-field
        v-model="search"
        placeholder="Buscar orden, cliente..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        hide-details
        class="search-field"
    />

    <div
        v-if="loading"
        class="loading-container"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          :size="28"
      />
    </div>

    <template v-else>
      <div
          v-if="ordenesFiltradas.length"
          class="ordenes-list"
      >
        <div
            v-for="orden in ordenesFiltradas"
            :key="orden.id"
            class="orden-card"
            @click="emit('seleccionar', orden)"
        >
          <div class="orden-top">
            <div>
              <div class="orden-codigo">
                {{ codigoOrden(orden) }}
              </div>

              <div class="orden-fecha">
                <v-icon
                    icon="mdi-calendar-outline"
                    :size="15"
                />

                {{ fechaProgramada(orden.fecha_programada) }}
              </div>
            </div>

            <v-icon
                icon="mdi-chevron-right"
                :size="22"
                class="chevron"
            />
          </div>

          <div class="cliente">
            {{ nombreCliente(orden) }}
          </div>

          <div class="colaborador">
            <v-icon
                icon="mdi-account-outline"
                :size="15"
            />

            {{ nombreColaborador(orden) }}
          </div>

          <div class="divider" />

          <div class="ruta-info">
            <div class="articulos">
              <v-icon
                  icon="mdi-package-variant-closed"
                  :size="16"
              />

              {{ totalArticulos(orden) }}
              {{ totalArticulos(orden) === 1 ? 'artículo' : 'artículos' }}
            </div>

            <div class="ruta-badge">
              <v-icon
                  icon="mdi-truck-delivery-outline"
                  :size="14"
              />

              En ruta
            </div>
          </div>

          <div
              v-if="orden.asignado_ruta_at"
              class="salida-ruta"
          >
            Salió a ruta:
            <strong>{{ horaRuta(orden.asignado_ruta_at) }}</strong>
          </div>

          <!-- ======================================================
               COMPARTIR LINK
          ======================================================= -->

          <div class="link-section">
            <v-btn
                variant="tonal"
                color="primary"
                prepend-icon="mdi-link-variant"
                size="small"
                block
                :loading="
                generandoLink &&
                ordenLink?.id === orden.id
              "
                :disabled="generandoLink"
                @click.stop="
                solicitarLink(
                  orden,
                  $event
                )
              "
            >
              Compartir link de orden
            </v-btn>
          </div>
        </div>
      </div>

      <div
          v-else
          class="empty-state"
      >
        <v-icon
            icon="mdi-truck-delivery-outline"
            :size="38"
            class="empty-icon"
        />

        <div class="empty-title">
          Sin órdenes en ruta
        </div>

        <div class="empty-text">
          No hay entregas en proceso.
        </div>
      </div>
    </template>

    <!-- ==========================================================
         DIALOG LINK
    =========================================================== -->

    <v-dialog
        v-model="dialogLink"
        max-width="520"
        persistent
    >
      <v-card class="link-dialog">
        <v-card-text class="link-dialog-content">
          <div class="link-icon">
            <v-icon
                icon="mdi-link-variant"
                :size="27"
            />
          </div>

          <div class="link-title">
            Link de recepción
          </div>

          <div class="link-description">
            Comparte este enlace con el cliente para que pueda
            revisar y confirmar la recepción de sus artículos.
          </div>

          <div
              v-if="ordenLink"
              class="link-order"
          >
            <span>Orden</span>

            <strong>
              {{ codigoOrden(ordenLink) }}
            </strong>
          </div>

          <!-- URL -->

          <div class="url-container">
            <v-text-field
                :model-value="linkOrden"
                readonly
                variant="outlined"
                density="comfortable"
                hide-details
                class="url-field"
                @click="
                ($event.target as HTMLInputElement)?.select?.()
              "
            />

            <v-btn
                color="primary"
                variant="flat"
                class="copy-button"
                :loading="copiandoLink"
                prepend-icon="mdi-content-copy"
                @click="copiarLink"
            >
              Copiar
            </v-btn>
          </div>

          <div class="expiration-message">
            <v-icon
                icon="mdi-clock-outline"
                :size="15"
            />

            Este enlace estará disponible durante 24 horas.
          </div>
        </v-card-text>

        <v-card-actions class="link-dialog-actions">
          <v-spacer />

          <v-btn
              variant="text"
              color="grey-darken-1"
              @click="cerrarDialogLink"
          >
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.ordenes-column {
  width: 100%;
}

.search-field {
  margin-bottom: 14px;
}

.ordenes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.orden-card {
  background: #ffffff;
  border: 1px solid #dfe5eb;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: 0.18s ease;
}

.orden-card:hover {
  border-color: #b8c7d5;
  box-shadow: 0 3px 10px rgba(39, 51, 65, 0.06);
  transform: translateY(-1px);
}

.orden-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.orden-codigo {
  color: #273341;
  font-size: 17px;
  font-weight: 800;
}

.orden-fecha {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
  color: #1976d2;
  font-size: 12px;
  font-weight: 700;
}

.chevron {
  color: #657585;
}

.cliente {
  color: #273341;
  font-size: 14px;
  font-weight: 800;
  margin-top: 15px;
}

.colaborador {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #738397;
  font-size: 12px;
  margin-top: 8px;
}

.divider {
  height: 1px;
  background: #e7ebef;
  margin: 14px 0 12px;
}

.ruta-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.articulos {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #536577;
  font-size: 12px;
  font-weight: 600;
}

.ruta-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 15px;
  background: #e8f4fd;
  color: #1976d2;
  font-size: 11px;
  font-weight: 700;
}

.salida-ruta {
  margin-top: 11px;
  color: #8190a0;
  font-size: 11px;
}

.salida-ruta strong {
  color: #536577;
}

/*
|--------------------------------------------------------------------------
| LINK
|--------------------------------------------------------------------------
*/

.link-section {
  margin-top: 14px;
  padding-top: 13px;
  border-top: 1px solid #e7ebef;
}

/*
|--------------------------------------------------------------------------
| DIALOG
|--------------------------------------------------------------------------
*/

.link-dialog {
  border-radius: 18px !important;
  overflow: hidden;
}

.link-dialog-content {
  padding: 28px !important;
}

.link-icon {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: #e8f4fd;
  color: #1976d2;
  margin-bottom: 17px;
}

.link-title {
  color: #273341;
  font-size: 20px;
  font-weight: 800;
}

.link-description {
  margin-top: 6px;
  color: #738397;
  font-size: 13px;
  line-height: 1.55;
}

.link-order {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  padding: 11px 13px;
  border-radius: 10px;
  background: #f5f7f9;
  color: #8190a0;
  font-size: 12px;
}

.link-order strong {
  color: #273341;
  font-size: 13px;
}

/*
|--------------------------------------------------------------------------
| URL
|--------------------------------------------------------------------------
*/

.url-container {
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin-top: 16px;
}

.url-field {
  flex: 1;
  min-width: 0;
}

.copy-button {
  min-width: 105px;
}

.expiration-message {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: #8190a0;
  font-size: 11px;
}

.link-dialog-actions {
  padding: 0 20px 16px !important;
}

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

.loading-container {
  display: flex;
  justify-content: center;
  padding: 50px 0;
}

.empty-state {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.empty-icon {
  color: #b7c1ca;
  margin-bottom: 12px;
}

.empty-title {
  color: #536273;
  font-size: 13px;
  font-weight: 700;
}

.empty-text {
  color: #9aa6b2;
  font-size: 11px;
  margin-top: 5px;
}

/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {
  .link-dialog-content {
    padding: 22px !important;
  }

  .url-container {
    flex-direction: column;
  }

  .copy-button {
    width: 100%;
  }
}
</style>
