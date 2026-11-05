
<template>
  <section class="modulo">
    <div class="encabezado">
      <v-icon icon="mdi-state-machine" color="primary" size="24" />
      <div>
        <h3>Estados de la garantía</h3>
        <p>Seguimiento del proceso, cierre y rechazo.</p>
      </div>
    </div>

    <v-alert
        v-if="error"
        type="error"
        density="compact"
        variant="tonal"
        class="mb-4"
        closable
        @click:close="error = ''"
    >
      {{ error }}
    </v-alert>

    <div class="estado-actual mb-4">
      <span>Estado actual</span>
      <v-chip
          :color="rechazada ? 'error' : cerrada ? 'success' : 'info'"
          variant="tonal"
          size="small"
      >
        {{ rechazada ? 'Cerrado · Rechazada' : ficha.estado }}
      </v-chip>
    </div>

    <!-- Línea de progreso -->
    <div class="progreso-panel">
      <div class="progreso-titulo">
        <v-icon icon="mdi-timeline-check-outline" size="17" />
        Progreso de la garantía
      </div>

      <div class="progreso-scroll">
        <div class="progreso-linea">
          <template
              v-for="(paso, index) in pasos"
              :key="paso.valor"
          >
            <div
                class="progreso-paso"
                :class="clasePaso(index)"
            >
              <div class="paso-circulo">
                <v-icon
                    :icon="iconoPaso(index)"
                    size="19"
                />
              </div>

              <div class="paso-nombre">
                {{ paso.nombre }}
              </div>

              <div class="paso-descripcion">
                {{ descripcionPaso(index) }}
              </div>
            </div>

            <div
                v-if="index < pasos.length - 1"
                class="paso-conector"
                :class="{
                completado: indiceActual > index,
                rechazado: rechazada && index === pasos.length - 2
              }"
            />
          </template>
        </div>
      </div>

      <div v-if="rechazada" class="rechazo-rama">
        <div class="rama-linea"></div>
        <div class="rama-contenido">
          <v-icon icon="mdi-close-circle" color="error" size="22" />
          <div>
            <strong>Garantía rechazada</strong>
            <p>
              La ficha fue cerrada mediante un rechazo.
              No se considera un cierre satisfactorio.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Ficha cerrada -->
    <template v-if="cerrada">
      <v-alert
          :type="rechazada ? 'error' : 'success'"
          variant="tonal"
          density="comfortable"
          class="mb-4"
      >
        <template v-if="rechazada">
          <strong>
            Garantía rechazada por
            {{ responsableNombre(ficha.rechazado_por) }}
          </strong>

          <div v-if="ficha.motivo_rechazo" class="mt-2">
            {{ ficha.motivo_rechazo }}
          </div>

          <div v-if="ficha.rechazado_at" class="text-caption mt-2">
            {{ formatearFecha(ficha.rechazado_at) }}
          </div>
        </template>

        <template v-else>
          <strong>Garantía cerrada</strong>
          <div class="mt-1">
            Esta garantía ha finalizado correctamente.
          </div>
        </template>
      </v-alert>

      <div class="accion accion-reabrir">
        <div>
          <strong>Reabrir garantía</strong>
          <p>
            Esta funcionalidad estará disponible próximamente.
          </p>
        </div>

        <v-btn
            color="primary"
            variant="outlined"
            prepend-icon="mdi-lock-open-outline"
            disabled
        >
          Reabrir
        </v-btn>
      </div>
    </template>

    <!-- Ficha abierta -->
    <template v-else-if="editable">
      <div
          v-if="ficha.estado === 'Recibido'"
          class="accion mb-4"
      >
        <div>
          <strong>Iniciar procesamiento</strong>
          <p>
            El equipo comenzará a trabajar en esta garantía.
          </p>
        </div>

        <v-btn
            color="primary"
            prepend-icon="mdi-progress-wrench"
            :loading="guardando"
            @click="confirmarProcesando = true"
        >
          Pasar a Procesando
        </v-btn>
      </div>

      <div
          v-else-if="ficha.estado === 'Procesando'"
          class="accion mb-4"
      >
        <div>
          <strong>Garantía en proceso</strong>
          <p>
            Actualmente se está trabajando en esta garantía.
          </p>
        </div>

        <v-chip color="info" variant="tonal" size="small">
          <v-icon
              icon="mdi-progress-wrench"
              start
              size="16"
          />
          Procesando
        </v-chip>
      </div>

      <div class="decision-titulo">
        <h4>¿Qué deseas hacer con esta garantía?</h4>
        <p>Selecciona cómo finalizar el proceso.</p>
      </div>

      <div class="decision-grid">
        <button
            type="button"
            class="decision-card"
            :class="{ seleccionada: accionSeleccionada === 'cerrar' }"
            :disabled="guardando"
            @click="accionSeleccionada = 'cerrar'"
        >
          <div class="decision-icono verde">
            <v-icon icon="mdi-check-circle-outline" size="24" />
          </div>

          <div class="decision-contenido">
            <strong>Cerrar garantía</strong>
            <p>Finalizar normalmente, sin rechazo.</p>
          </div>

          <v-icon
              :icon="accionSeleccionada === 'cerrar'
              ? 'mdi-radiobox-marked'
              : 'mdi-radiobox-blank'"
              :color="accionSeleccionada === 'cerrar'
              ? 'success'
              : 'grey'"
              size="22"
          />
        </button>

        <button
            type="button"
            class="decision-card"
            :class="{
            seleccionada: accionSeleccionada === 'rechazar',
            seleccionada_rechazo: accionSeleccionada === 'rechazar'
          }"
            :disabled="guardando"
            @click="accionSeleccionada = 'rechazar'"
        >
          <div class="decision-icono rojo">
            <v-icon icon="mdi-close-circle-outline" size="24" />
          </div>

          <div class="decision-contenido">
            <strong>Rechazar garantía</strong>
            <p>Registrar el rechazo y cerrar la ficha.</p>
          </div>

          <v-icon
              :icon="accionSeleccionada === 'rechazar'
              ? 'mdi-radiobox-marked'
              : 'mdi-radiobox-blank'"
              :color="accionSeleccionada === 'rechazar'
              ? 'error'
              : 'grey'"
              size="22"
          />
        </button>
      </div>

      <!-- Cierre normal -->
      <div
          v-if="accionSeleccionada === 'cerrar'"
          class="formulario-accion formulario-cierre"
      >
        <div class="formulario-encabezado">
          <v-icon icon="mdi-check-decagram-outline" color="success" />
          <div>
            <strong>Cierre de garantía</strong>
            <p>
              Es obligatorio indicar por qué se está cerrando.
              El comentario se agregará al historial de la ficha.
            </p>
          </div>
        </div>

        <v-textarea
            v-model="comentarioCierre"
            label="Comentario de cierre"
            placeholder="Describe el resultado de la garantía y el motivo del cierre..."
            variant="outlined"
            density="comfortable"
            rows="3"
            auto-grow
            counter="2000"
            maxlength="2000"
            :disabled="guardando"
            class="mt-4"
        />

        <div class="d-flex justify-end">
          <v-btn
              color="success"
              prepend-icon="mdi-check-circle-outline"
              :disabled="!comentarioCierre.trim()"
              :loading="guardando"
              @click="confirmarCierre = true"
          >
            Cerrar garantía
          </v-btn>
        </div>
      </div>

      <!-- Rechazo -->
      <div
          v-if="accionSeleccionada === 'rechazar'"
          class="formulario-accion formulario-rechazo"
      >
        <div class="formulario-encabezado">
          <v-icon icon="mdi-alert-circle-outline" color="error" />
          <div>
            <strong>Rechazar garantía</strong>
            <p>
              El rechazo registrará el responsable, el motivo
              y cerrará definitivamente la ficha.
            </p>
          </div>
        </div>

        <v-select
            v-model="rechazadoPor"
            :items="responsables"
            label="Rechazado por"
            variant="outlined"
            density="comfortable"
            :disabled="guardando"
            class="mt-4"
        />

        <v-textarea
            v-model="motivo"
            label="Motivo del rechazo"
            variant="outlined"
            density="comfortable"
            rows="3"
            auto-grow
            counter="2000"
            maxlength="2000"
            :disabled="guardando"
        />

        <div class="d-flex justify-end">
          <v-btn
              color="error"
              prepend-icon="mdi-close-circle-outline"
              :disabled="!rechazadoPor || !motivo.trim()"
              :loading="guardando"
              @click="confirmarRechazo = true"
          >
            Rechazar y cerrar garantía
          </v-btn>
        </div>
      </div>

      <div v-if="!accionSeleccionada" class="seleccion-ayuda">
        <v-icon icon="mdi-information-outline" size="17" />
        Selecciona cerrar o rechazar para continuar.
      </div>
    </template>

    <v-alert
        v-else
        type="info"
        variant="tonal"
        density="compact"
    >
      La garantía no admite modificaciones en su estado actual.
    </v-alert>

    <!-- Reabrir deshabilitado para futuras versiones -->
    <div v-if="!cerrada" class="reabrir-futuro">
      <v-btn
          size="small"
          variant="text"
          prepend-icon="mdi-lock-open-outline"
          disabled
      >
        Reabrir garantía
      </v-btn>
      <span>Próximamente</span>
    </div>

    <!-- Confirmación de procesamiento -->
    <v-dialog v-model="confirmarProcesando" max-width="450">
      <v-card>
        <v-card-title>Pasar a Procesando</v-card-title>
        <v-card-text>
          ¿Confirmas que la garantía debe pasar de
          Recibido a Procesando?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              variant="text"
              :disabled="guardando"
              @click="confirmarProcesando = false"
          >
            Cancelar
          </v-btn>
          <v-btn
              color="primary"
              :loading="guardando"
              @click="procesar"
          >
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirmación de cierre -->
    <v-dialog v-model="confirmarCierre" max-width="470">
      <v-card>
        <v-card-title class="text-success">
          Confirmar cierre
        </v-card-title>

        <v-card-text>
          La garantía pasará a estado Cerrado y se registrará
          el comentario en el historial de la ficha.

          <div class="comentario-preview mt-3">
            {{ comentarioCierre }}
          </div>

          <p class="mt-3">
            ¿Deseas continuar?
          </p>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
              variant="text"
              :disabled="guardando"
              @click="confirmarCierre = false"
          >
            Cancelar
          </v-btn>
          <v-btn
              color="success"
              :loading="guardando"
              @click="cerrar"
          >
            Confirmar cierre
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirmación de rechazo -->
    <v-dialog v-model="confirmarRechazo" max-width="480">
      <v-card>
        <v-card-title class="text-error">
          Confirmar rechazo
        </v-card-title>

        <v-card-text>
          Se marcará como rechazada y su estado pasará
          a Cerrado. ¿Deseas continuar?
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
              variant="text"
              :disabled="guardando"
              @click="confirmarRechazo = false"
          >
            Cancelar
          </v-btn>
          <v-btn
              color="error"
              :loading="guardando"
              @click="rechazar"
          >
            Rechazar y cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
import { FichasGarantiasService } from '@/services/sac/fichas_garantias.service'

type EstadoFicha = {
  estado: string
  is_rechazado?: boolean | number
  rechazado_por?: string | null
  motivo_rechazo?: string | null
  rechazado_at?: string | null
}

type Accion = 'cerrar' | 'rechazar' | null

const props = defineProps<{
  slug: string
  ficha: EstadoFicha
  editable: boolean
}>()

const emit = defineEmits<{
  actualizado: []
}>()

const service = FichaGarantiaService()
const serviceFichas = FichasGarantiasService()

const responsables = [
  { title: 'Proveedor', value: 'PROVEEDOR' },
  { title: 'Surtidora Laínez', value: 'SURTIDORA_LAINEZ' }
]

const pasos = [
  { valor: 'Pendiente', nombre: 'Pendiente' },
  { valor: 'Recibido', nombre: 'Recibido' },
  { valor: 'Procesando', nombre: 'Procesando' },
  { valor: 'Cerrado', nombre: 'Cerrado' }
]

const rechazadoPor = ref<string | null>(null)
const motivo = ref('')
const comentarioCierre = ref('')
const error = ref('')
const guardando = ref(false)

const accionSeleccionada = ref<Accion>(null)

const confirmarProcesando = ref(false)
const confirmarCierre = ref(false)
const confirmarRechazo = ref(false)

const rechazada = computed(
    () => props.ficha.is_rechazado === true ||
        props.ficha.is_rechazado === 1
)

const cerrada = computed(
    () => props.ficha.estado === 'Cerrado'
)

const indiceActual = computed(() => {
  const indice = pasos.findIndex(
      paso => paso.valor === props.ficha.estado
  )

  return indice
})

function clasePaso(index: number) {
  if (indiceActual.value < 0) {
    return 'paso-espera'
  }

  if (index < indiceActual.value) {
    return 'paso-completado'
  }

  if (index === indiceActual.value) {
    if (rechazada.value && cerrada.value) {
      return 'paso-rechazado'
    }

    if (cerrada.value) {
      return 'paso-completado'
    }

    return 'paso-activo'
  }

  return 'paso-espera'
}

function iconoPaso(index: number) {
  if (indiceActual.value < 0) {
    return 'mdi-clock-outline'
  }

  if (index < indiceActual.value) {
    return 'mdi-check'
  }

  if (index === indiceActual.value) {
    if (rechazada.value && cerrada.value) {
      return 'mdi-close'
    }

    if (cerrada.value) {
      return 'mdi-check'
    }

    return 'mdi-progress-wrench'
  }

  return 'mdi-clock-outline'
}

function descripcionPaso(index: number) {
  if (indiceActual.value < 0) return 'En espera'

  if (index < indiceActual.value) {
    return 'Completado'
  }

  if (index === indiceActual.value) {
    if (rechazada.value && cerrada.value) {
      return 'Rechazada'
    }

    if (cerrada.value) return 'Finalizado'

    return 'En curso'
  }

  return 'En espera'
}

function responsableNombre(valor?: string | null) {
  return responsables.find(x => x.value === valor)?.title ||
      valor ||
      'No especificado'
}

function formatearFecha(valor: string) {
  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) {
    return valor
  }

  return fecha.toLocaleString('es-HN')
}

async function ejecutar(fn: () => Promise<any>) {
  if (!props.editable || guardando.value || cerrada.value) return

  guardando.value = true
  error.value = ''

  try {
    const respuesta = await fn()

    if (!respuesta?.ok) {
      throw new Error(
          respuesta?.message || 'No se pudo actualizar la garantía.'
      )
    }

    confirmarProcesando.value = false
    confirmarCierre.value = false
    confirmarRechazo.value = false

    accionSeleccionada.value = null
    comentarioCierre.value = ''
    motivo.value = ''
    rechazadoPor.value = null

    emit('actualizado')
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'Error al guardar.'
  } finally {
    guardando.value = false
  }
}

function procesar() {
  if (props.ficha.estado !== 'Recibido') return

  ejecutar(() => service.pasarAProcesando(props.slug))
}

function cerrar() {
  const comentario = comentarioCierre.value.trim()

  if (!comentario || comentario.length > 2000) {
    error.value = 'Debes escribir un comentario de cierre válido.'
    return
  }

  ejecutar(() =>
      serviceFichas.cerrarDesdeEstados(props.slug, comentario)
  )
}

function rechazar() {
  if (!rechazadoPor.value || !motivo.value.trim()) return

  ejecutar(() =>
      service.rechazarDesdeEstados(
          props.slug,
          rechazadoPor.value!,
          motivo.value.trim()
      )
  )
}
</script>

<style scoped>
.modulo {
  padding: 4px 0;
}

.encabezado {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.encabezado h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.encabezado p {
  margin: 3px 0 0;
  color: #8793a1;
  font-size: 12px;
}

.estado-actual {
  display: flex;
  align-items: center;
  gap: 12px;
}

.estado-actual span {
  color: #82909d;
  font-size: 12px;
}

.progreso-panel {
  padding: 18px;
  margin-bottom: 22px;
  border: 1px solid #e4eaf0;
  border-radius: 10px;
  background: #f9fbfd;
}

.progreso-titulo {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 20px;
  color: #344054;
  font-size: 12px;
  font-weight: 700;
}

.progreso-scroll {
  width: 100%;
  overflow-x: auto;
}

.progreso-linea {
  display: flex;
  align-items: flex-start;
  min-width: 480px;
}

.progreso-paso {
  flex: 0 0 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.paso-circulo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 39px;
  height: 39px;
  border-radius: 50%;
  border: 2px solid #d5dde6;
  background: #fff;
  color: #a3afbc;
}

.paso-nombre {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
}

.paso-descripcion {
  margin-top: 3px;
  font-size: 10px;
  color: #8793a1;
}

.paso-completado .paso-circulo {
  border-color: #22a66a;
  background: #22a66a;
  color: #fff;
}

.paso-completado .paso-nombre {
  color: #168653;
}

.paso-activo .paso-circulo {
  border-color: #1686dc;
  background: #e5f3ff;
  color: #1686dc;
  animation: pulso 2s infinite;
}

.paso-activo .paso-nombre {
  color: #1686dc;
}

.paso-rechazado .paso-circulo {
  border-color: #dc3545;
  background: #dc3545;
  color: #fff;
}

.paso-rechazado .paso-nombre {
  color: #dc3545;
}

.paso-conector {
  flex: 1 1 0;
  min-width: 35px;
  height: 3px;
  margin-top: 18px;
  background: #dce3ea;
  border-radius: 3px;
}

.paso-conector.completado {
  background: #22a66a;
}

.paso-conector.rechazado {
  background: #dc3545;
}

.rechazo-rama {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding-right: 8px;
  margin-top: 5px;
}

.rama-linea {
  width: 2px;
  height: 22px;
  margin-right: 40px;
  background: #dc3545;
}

.rama-contenido {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 350px;
  padding: 11px 14px;
  border: 1px solid #f2bdc3;
  border-radius: 8px;
  background: #fff2f3;
  color: #b42332;
}

.rama-contenido strong {
  font-size: 12px;
}

.rama-contenido p {
  margin: 3px 0 0;
  font-size: 11px;
}

.accion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e5edf3;
  border-radius: 10px;
  background: #f6f9fb;
}

.accion strong {
  font-size: 13px;
}

.accion p {
  margin: 4px 0 0;
  color: #81909f;
  font-size: 12px;
}

.decision-titulo {
  margin: 20px 0 12px;
}

.decision-titulo h4 {
  margin: 0;
  font-size: 14px;
}

.decision-titulo p {
  margin: 4px 0 0;
  color: #8793a1;
  font-size: 12px;
}

.decision-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.decision-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 15px;
  border: 1px solid #dfe6ee;
  border-radius: 10px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: .15s;
}

.decision-card:hover {
  background: #f8fafc;
}

.decision-card.seleccionada {
  border-color: #22a66a;
  background: #f1fbf5;
}

.decision-card.seleccionada_rechazo {
  border-color: #dc3545;
  background: #fff5f5;
}

.decision-icono {
  flex: 0 0 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 43px;
  border-radius: 10px;
}

.decision-icono.verde {
  color: #168653;
  background: #e0f6e9;
}

.decision-icono.rojo {
  color: #dc3545;
  background: #ffe8eb;
}

.decision-contenido {
  flex: 1;
  min-width: 0;
}

.decision-contenido strong {
  font-size: 13px;
}

.decision-contenido p {
  margin: 4px 0 0;
  color: #8793a1;
  font-size: 11px;
}

.formulario-accion {
  margin-top: 14px;
  padding: 18px;
  border: 1px solid #e5edf3;
  border-radius: 10px;
}

.formulario-cierre {
  background: #fbfefc;
  border-color: #bce5ce;
}

.formulario-rechazo {
  background: #fffafa;
  border-color: #f0c7cc;
}

.formulario-encabezado {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.formulario-encabezado strong {
  font-size: 13px;
}

.formulario-encabezado p {
  margin: 4px 0 0;
  color: #81909f;
  font-size: 12px;
}

.seleccion-ayuda {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 14px 0;
  color: #8793a1;
  font-size: 12px;
}

.reabrir-futuro {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  opacity: .65;
}

.reabrir-futuro span {
  font-size: 11px;
}

.comentario-preview {
  padding: 12px;
  border: 1px solid #e3e9ee;
  border-radius: 7px;
  background: #f7f9fb;
  font-size: 12px;
  white-space: pre-wrap;
}

@keyframes pulso {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(22, 134, 220, .2);
  }

  50% {
    box-shadow: 0 0 0 7px rgba(22, 134, 220, 0);
  }
}

@media (max-width: 650px) {
  .decision-grid {
    grid-template-columns: 1fr;
  }

  .accion {
    flex-direction: column;
    align-items: stretch;
  }

  .progreso-panel {
    padding: 12px;
  }

  .formulario-accion {
    padding: 12px;
  }

  .rama-contenido {
    max-width: 100%;
  }
}
</style>
