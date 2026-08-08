<template>
  <section class="section-card">
    <div class="section-header">
      <div>
        <h3>
          <v-icon icon="mdi-comment-text-multiple-outline" />
          Comentarios e historial
        </h3>

        <p>
          Agrega observaciones relacionadas con la revisión de esta solicitud.
        </p>
      </div>

      <v-chip
          variant="tonal"
          color="primary"
          size="small"
      >
        {{ comentariosLocales.length }}
      </v-chip>
    </div>

    <div class="comment-form">
      <v-textarea
          v-model="nuevoComentario"
          label="Agregar comentario"
          placeholder="Escribe una observación sobre la solicitud..."
          variant="outlined"
          rows="3"
          auto-grow
          counter="2000"
          maxlength="2000"
          :disabled="guardando"
          hide-details="auto"
          @keydown.ctrl.enter="guardarComentario"
      />

      <div class="form-footer">
        <v-checkbox
            v-model="visibleVendedor"
            label="Visible para el vendedor"
            color="primary"
            density="compact"
            hide-details
            :disabled="guardando"
        />

        <v-btn
            color="primary"
            prepend-icon="mdi-send"
            :loading="guardando"
            :disabled="!puedeGuardar"
            @click="guardarComentario"
        >
          Agregar comentario
        </v-btn>
      </div>
    </div>

    <v-divider class="my-5" />

    <div
        v-if="comentariosLocales.length"
        class="comments-list"
    >
      <article
          v-for="comentario in comentariosOrdenados"
          :key="comentario.id"
          class="comment-item"
          :class="{ sistema: comentario.es_sistema }"
      >
        <div class="avatar-box">
          <v-avatar
              :color="comentario.es_sistema ? 'grey' : 'primary'"
              variant="tonal"
              size="42"
          >
            <v-icon
                :icon="comentario.es_sistema ? 'mdi-cog-outline' : 'mdi-account-outline'"
            />
          </v-avatar>
        </div>

        <div class="comment-content">
          <div class="comment-head">
            <div>
              <strong>{{ nombreUsuario(comentario) }}</strong>

              <span>
                {{ formatearFecha(comentario.created_at) }}
              </span>
            </div>

            <div class="comment-chips">
              <v-chip
                  size="x-small"
                  variant="tonal"
                  :color="colorTipo(comentario.tipo)"
              >
                {{ textoTipo(comentario.tipo) }}
              </v-chip>

              <v-chip
                  v-if="comentario.visible_vendedor"
                  size="x-small"
                  variant="tonal"
                  color="info"
                  prepend-icon="mdi-eye-outline"
              >
                Visible
              </v-chip>
            </div>
          </div>

          <p>{{ comentario.comentario }}</p>

          <div
              v-if="comentario.numero_revision"
              class="revision-text"
          >
            Revisión {{ comentario.numero_revision }}
          </div>
        </div>
      </article>
    </div>

    <div
        v-else
        class="empty-state"
    >
      <v-icon
          icon="mdi-comment-outline"
          size="48"
      />

      <strong>No hay comentarios registrados</strong>

      <span>
        Agrega el primer comentario relacionado con esta solicitud.
      </span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { SdcV2Service } from '~/services/ventas/sdc.service'
import { useUiStore } from '~/store/ui'

const props = defineProps<{
  codigo: string
  comentarios: any[]
}>()

const emit = defineEmits<{
  (e: 'guardado', comentario: any): void
}>()

const useUi = useUiStore()

const {
  agregarComentarioSdc,
} = SdcV2Service()

const nuevoComentario = ref('')
const visibleVendedor = ref(true)
const guardando = ref(false)
const comentariosLocales = ref<any[]>([])

const puedeGuardar = computed(() => {
  return nuevoComentario.value.trim().length > 0 &&
      nuevoComentario.value.trim().length <= 2000 &&
      !guardando.value
})

const comentariosOrdenados = computed(() => {
  return [...comentariosLocales.value].sort((a, b) => {
    return new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
  })
})

watch(
    () => props.comentarios,
    (value) => {
      comentariosLocales.value = Array.isArray(value)
          ? [...value]
          : []
    },
    {
      immediate: true,
      deep: true,
    }
)

async function guardarComentario() {
  if (!puedeGuardar.value) return

  try {
    guardando.value = true

    const response = await agregarComentarioSdc(
        props.codigo,
        {
          comentario: nuevoComentario.value.trim(),
          visible_vendedor: visibleVendedor.value,
        }
    )

    const comentarioGuardado =
        response?.data ??
        response

    comentariosLocales.value.unshift(
        comentarioGuardado
    )

    nuevoComentario.value = ''
    visibleVendedor.value = true

    useUi.notify(
        response?.message ??
        'Comentario agregado correctamente.',
        'success'
    )

    emit(
        'guardado',
        comentarioGuardado
    )
  } catch (error) {
    console.error(
        'Error guardando comentario:',
        error
    )
  } finally {
    guardando.value = false
  }
}

function nombreUsuario(comentario: any) {
  if (comentario.es_sistema) {
    return 'Sistema'
  }

  const usuario = comentario.usuario

  if (!usuario) {
    return 'Usuario'
  }

  const colaborador = usuario.colaborador

  const nombreColaborador = [
    colaborador?.nombres,
    colaborador?.apellidos,
  ]
      .filter(Boolean)
      .join(' ')
      .trim()

  return nombreColaborador ||
      usuario.usuario ||
      'Usuario'
}

function formatearFecha(value: any) {
  if (!value) return 'Fecha no disponible'

  const fecha = new Date(value)

  if (Number.isNaN(fecha.getTime())) {
    return String(value)
  }

  return fecha.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function textoTipo(tipo: string) {
  const textos: Record<string, string> = {
    COMENTARIO: 'Comentario',
    REVISION: 'Revisión',
    DEVOLUCION: 'Devolución',
    REENVIO: 'Reenvío',
    APROBACION: 'Aprobación',
    RECHAZO: 'Rechazo',
    CANCELACION: 'Cancelación',
    SISTEMA: 'Sistema',
  }

  return textos[tipo] ?? tipo ?? 'Comentario'
}

function colorTipo(tipo: string) {
  const colores: Record<string, string> = {
    COMENTARIO: 'primary',
    REVISION: 'info',
    DEVOLUCION: 'warning',
    REENVIO: 'info',
    APROBACION: 'success',
    RECHAZO: 'error',
    CANCELACION: 'error',
    SISTEMA: 'grey',
  }

  return colores[tipo] ?? 'primary'
}
</script>

<style scoped>
.section-card {
  padding: 20px;
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.section-header h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
}

.section-header p {
  margin: 6px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 14px;
}

.comment-form {
  margin-top: 20px;
  padding: 16px;
  border-radius: 18px;
  background: rgba(var(--v-theme-primary), 0.045);
  border: 1px solid rgba(var(--v-theme-primary), 0.14);
}

.form-footer {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.comments-list {
  display: grid;
  gap: 12px;
}

.comment-item {
  padding: 16px;
  display: flex;
  align-items: flex-start;
  gap: 13px;
  border-radius: 18px;
  background: rgba(var(--v-theme-primary), 0.045);
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.comment-item.sistema {
  background: rgba(var(--v-theme-on-surface), 0.035);
}

.avatar-box {
  flex: 0 0 auto;
}

.comment-content {
  min-width: 0;
  flex: 1;
}

.comment-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
}

.comment-head strong,
.comment-head span {
  display: block;
}

.comment-head span {
  margin-top: 2px;
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-size: 12px;
}

.comment-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.comment-content p {
  margin: 11px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.revision-text {
  margin-top: 9px;
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-size: 11px;
}

.empty-state {
  min-height: 220px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.empty-state strong {
  color: rgb(var(--v-theme-on-surface));
}

@media (max-width: 600px) {
  .section-card {
    padding: 15px;
  }

  .form-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .form-footer .v-btn {
    width: 100%;
  }

  .comment-head {
    flex-direction: column;
  }

  .comment-chips {
    justify-content: flex-start;
  }

  .comment-item {
    padding: 13px;
  }
}
</style>
