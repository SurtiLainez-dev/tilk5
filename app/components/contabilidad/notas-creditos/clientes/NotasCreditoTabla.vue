<script setup lang="ts">
import { useNotaCreditoFormato } from '@app/composables/contabilidad/useNotaCreditoFormato'
import type { NotaCreditoListado } from '@apptypes/response/contabilidad/nota-credito-consulta.types'

const props = defineProps<{
  registros: NotaCreditoListado[]
  cargando: boolean
  slugSeleccionado?: string | null
}>()

const emit = defineEmits<{
  seleccionar: [registro: NotaCreditoListado]
}>()

const { formatoMoneda, formatoFecha, colorEstado, nombreEstado, nombreModalidad } = useNotaCreditoFormato()

function seleccionar(registro: NotaCreditoListado) {
  if (!props.cargando) emit('seleccionar', registro)
}
</script>

<template>
  <div class="nc-listado-contenedor">
    <v-progress-linear v-if="cargando" indeterminate color="primary" height="2" />

    <div class="nc-listado-scroll">
      <template v-if="cargando && registros.length === 0">
        <v-skeleton-loader v-for="numero in 8" :key="numero" type="list-item-avatar-three-line" />
      </template>

      <v-list v-else class="nc-listado" lines="three" density="compact" bg-color="transparent">
        <v-list-item
            v-for="(registro, posicion) in registros"
            :key="registro.slug || `historico-${posicion}`"
            :active="Boolean(registro.slug && registro.slug === slugSeleccionado)"
            :class="{ 'nc-item-anulado': registro.estado === 3 }"
            class="nc-listado-item"
            color="primary"
            rounded="lg"
            @click="seleccionar(registro)"
        >
          <div class="nc-item-grid">
            <!-- Icono -->
            <div class="nc-item-icono">
              <v-avatar :color="colorEstado(registro.estado)" variant="tonal" rounded="lg" size="40">
                <v-icon icon="mdi-file-document-outline" size="22" />
              </v-avatar>
            </div>

            <!-- Cliente y código -->
            <div class="nc-item-cliente">
              <div class="nc-item-codigo">
                {{ registro.codigo || 'Sin código' }}
              </div>

              <div class="nc-item-nombre">
                {{ registro.cliente?.nombre_completo || 'Cliente no identificado' }}
              </div>

              <div class="nc-item-secundario">
                {{ registro.cliente?.identidad || 'Sin identidad' }}
              </div>

              <div class="nc-item-secundario nc-item-fecha">
                {{ formatoFecha(registro.fecha_creacion, true) }}
              </div>
            </div>

            <!-- Tipo y modalidad -->
            <div class="nc-item-tipo">
              <div class="nc-item-texto">
                {{ registro.tipo_nota_credito || 'Sin tipo' }}
              </div>

              <div class="nc-item-secundario">
                {{ nombreModalidad(registro.modalidad) }}
              </div>

              <div v-if="registro.cuenta?.codigo" class="nc-item-secundario mt-1">
                Cuenta:
                <span class="text-primary font-weight-medium">
                                    {{ registro.cuenta.codigo }}
                                </span>
              </div>
            </div>

            <!-- Estado -->
            <div class="nc-item-estado">
              <v-chip :color="colorEstado(registro.estado)" size="x-small" variant="tonal">
                {{ nombreEstado(registro.estado) }}
              </v-chip>

              <div v-if="registro.vencida && registro.estado === 1" class="nc-item-secundario text-warning">
                Vencida
              </div>

              <div class="nc-item-documentos">
                <v-icon v-if="registro.archivo_adjunto" icon="mdi-paperclip" size="17" color="primary">
                  <v-tooltip activator="parent" location="top">Documento adjunto</v-tooltip>
                </v-icon>

                <v-icon v-if="registro.comprobante_disponible" icon="mdi-file-pdf-box" size="17" color="success">
                  <v-tooltip activator="parent" location="top">Comprobante oficial</v-tooltip>
                </v-icon>
              </div>
            </div>

            <!-- Usuario -->
            <div class="nc-item-usuario">
              <div class="nc-item-etiqueta">Registrado por</div>

              <div class="nc-item-texto">
                {{ registro.usuario?.nombre || registro.usuario?.usuario || '—' }}
              </div>

              <div class="nc-item-secundario">
                {{ registro.origen }}
              </div>
            </div>

            <!-- Montos -->
            <div class="nc-item-montos">
              <div class="nc-item-monto-bloque">
                <div class="nc-item-etiqueta">Monto original</div>
                <div class="nc-item-monto">
                  {{ formatoMoneda(registro.monto) }}
                </div>
              </div>

              <div class="nc-item-monto-bloque">
                <div class="nc-item-etiqueta">Saldo disponible</div>
                <div class="nc-item-saldo" :class="registro.estado === 1 && registro.saldo_disponible > 0 ? 'text-success' : 'text-medium-emphasis'">
                  {{ formatoMoneda(registro.saldo_disponible) }}
                </div>
              </div>
            </div>

            <!-- Abrir detalle -->
            <div class="nc-item-accion">
              <v-icon
                  :icon="registro.permite_consultar ? 'mdi-chevron-right' : 'mdi-lock-outline'"
                  color="medium-emphasis"
                  size="20"
              />
            </div>
          </div>
        </v-list-item>

        <div v-if="!cargando && registros.length === 0" class="nc-estado-vacio">
          <v-icon icon="mdi-file-search-outline" size="48" color="grey" />
          <div class="text-subtitle-1 font-weight-medium mt-3">
            No se encontraron notas de crédito
          </div>
          <div class="text-body-2 text-medium-emphasis">
            Intenta buscar con otros datos.
          </div>
        </div>
      </v-list>
    </div>
  </div>
</template>

<style src="@app/assets/css/notas-credito-listado.css"></style>
