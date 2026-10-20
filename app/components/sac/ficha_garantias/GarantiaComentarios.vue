
<template>
  <div class="garantia-comentarios">
    <!-- Encabezado -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
      <div class="d-flex align-center ga-2">
        <v-icon
            icon="mdi-comment-text-multiple-outline"
            color="primary"
            size="20"
        />

        <span class="text-subtitle-1 font-weight-bold">
          Comentarios
        </span>

        <v-chip size="x-small" color="default">
          {{ comentariosOrdenados.length }}
        </v-chip>
      </div>

      <v-btn
          v-if="editable"
          color="primary"
          size="small"
          variant="flat"
          prepend-icon="mdi-plus"
          @click="abrirModal"
      >
        Agregar comentario
      </v-btn>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-3"
        closable
        @click:close="error = ''"
    >
      {{ error }}
    </v-alert>

    <!-- Tabla agrupada por día -->
    <div class="comentarios-tabla">
      <div
          v-if="!comentariosOrdenados.length"
          class="text-center py-10 text-medium-emphasis"
      >
        <v-icon
            icon="mdi-comment-outline"
            size="34"
            class="mb-2"
        />
        <div class="text-body-2">
          No hay comentarios registrados.
        </div>
      </div>

      <template v-else>
        <div
            v-for="grupo in comentariosAgrupados"
            :key="grupo.fecha"
            class="grupo-comentarios"
        >
          <div class="grupo-fecha">
            <div class="d-flex align-center ga-2">
              <v-icon
                  icon="mdi-calendar-blank-outline"
                  size="15"
                  color="primary"
              />
              <span>{{ grupo.titulo }}</span>
            </div>

            <span class="grupo-contador">
              {{ grupo.items.length }}
              {{ grupo.items.length === 1 ? 'comentario' : 'comentarios' }}
            </span>
          </div>

          <div
              v-for="comentario in grupo.items"
              :key="comentario.id"
              class="comentario-fila"
          >
            <div class="comentario-autor">
              <span class="autor-nombre">
                {{ nombreAutor(comentario) }}
              </span>

              <span
                  v-if="comentario.user?.usuario"
                  class="autor-usuario"
              >
                @{{ comentario.user.usuario }}
              </span>
            </div>

            <div class="comentario-contenido">
              <div class="comentario-texto">
                {{ textoComentario(comentario) }}
              </div>

              <div
                  v-if="comentario.file"
                  class="comentario-adjunto"
              >
                <v-icon icon="mdi-paperclip" size="13" />
                Archivo adjunto
              </div>
            </div>

            <div class="comentario-hora">
              {{ formatearHora(comentario.created_at) }}
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Modal -->
    <v-dialog
        v-model="modalComentario"
        max-width="520"
        :fullscreen="smAndDown"
        persistent
    >
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center ga-2">
          <v-icon
              icon="mdi-comment-plus-outline"
              color="primary"
          />
          <span class="text-subtitle-1 font-weight-bold">
            Agregar comentario
          </span>

          <v-spacer />

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              :disabled="guardando"
              @click="modalComentario = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <v-textarea
              v-model="nuevoComentario"
              label="Comentario"
              placeholder="Escribe el seguimiento de la garantía..."
              variant="outlined"
              density="comfortable"
              rows="4"
              auto-grow
              maxlength="2000"
              counter
              :disabled="guardando"
          />
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="guardando"
              @click="modalComentario = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-send"
              :loading="guardando"
              :disabled="!nuevoComentario.trim()"
              @click="guardarComentario"
          >
            Publicar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'

interface ComentarioGarantia {
  id: number
  comentario?: string | null
  contenido?: string | null
  created_at: string | null
  user_id?: number | null
  file?: string | null
  user?: {
    id: number
    usuario?: string | null
    colaborador?: {
      nombres?: string | null
      apellidos?: string | null
    } | null
  } | null
}

const props = withDefaults(
    defineProps<{
      slug: string
      comentarios?: ComentarioGarantia[]
      editable?: boolean
    }>(),
    {
      comentarios: () => [],
      editable: false
    }
)

const emit = defineEmits<{
  actualizado: []
}>()

const service = FichaGarantiaService()
const { smAndDown } = useDisplay()

const modalComentario = ref(false)
const nuevoComentario = ref('')
const guardando = ref(false)
const error = ref('')

function obtenerFecha(valor: string | null): Date | null {
  if (!valor) return null

  const fecha = new Date(valor)

  return Number.isNaN(fecha.getTime()) ? null : fecha
}

function fechaClave(valor: string | null): string {
  const fecha = obtenerFecha(valor)

  if (!fecha) return 'sin-fecha'

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0')
  ].join('-')
}

function formatearDia(valor: string | null): string {
  const fecha = obtenerFecha(valor)

  if (!fecha) return 'Sin fecha'

  const texto = fecha.toLocaleDateString('es-HN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function formatearHora(valor: string | null): string {
  const fecha = obtenerFecha(valor)

  if (!fecha) return '--'

  return fecha.toLocaleTimeString('es-HN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

function nombreAutor(comentario: ComentarioGarantia): string {
  const colaborador = comentario.user?.colaborador

  const nombre = [
    colaborador?.nombres,
    colaborador?.apellidos
  ].filter(Boolean).join(' ').trim()

  if (nombre) return nombre

  return comentario.user?.usuario || 'No disponible'
}

function textoComentario(comentario: ComentarioGarantia): string {
  return comentario.comentario ||
      comentario.contenido ||
      'Sin descripción'
}

const comentariosOrdenados = computed(() => {
  return [...props.comentarios].sort((a, b) => {
    const fechaA = obtenerFecha(a.created_at)?.getTime() ?? 0
    const fechaB = obtenerFecha(b.created_at)?.getTime() ?? 0

    return fechaB - fechaA || b.id - a.id
  })
})

const comentariosAgrupados = computed(() => {
  const grupos: {
    fecha: string
    titulo: string
    items: ComentarioGarantia[]
  }[] = []

  for (const comentario of comentariosOrdenados.value) {
    const fecha = fechaClave(comentario.created_at)

    let grupo = grupos.find(item => item.fecha === fecha)

    if (!grupo) {
      grupo = {
        fecha,
        titulo: formatearDia(comentario.created_at),
        items: []
      }

      grupos.push(grupo)
    }

    grupo.items.push(comentario)
  }

  return grupos
})

function abrirModal() {
  error.value = ''
  nuevoComentario.value = ''
  modalComentario.value = true
}

async function guardarComentario() {
  const comentario = nuevoComentario.value.trim()

  if (!props.editable || !comentario || guardando.value) return

  guardando.value = true
  error.value = ''

  try {
    const respuesta = await service.agregarComentario(
        props.slug,
        comentario
    )

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'No se pudo guardar el comentario.'
      )
    }

    nuevoComentario.value = ''
    modalComentario.value = false

    emit('actualizado')
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'Error al publicar el comentario.'
  } finally {
    guardando.value = false
  }
}
</script>

<style scoped>
.garantia-comentarios {
  width: 100%;
  min-width: 0;
}

.comentarios-tabla {
  border: 1px solid #e5eaf0;
  border-radius: 9px;
  overflow: hidden;
  background: #fff;
}

.grupo-comentarios + .grupo-comentarios {
  border-top: 1px solid #dce5ec;
}

.grupo-fecha {
  background: #f0f5f9;
  padding: 9px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  color: #344b60;
  font-size: 12px;
  font-weight: 700;
}

.grupo-contador {
  color: #8798a9;
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.comentario-fila {
  display: grid;
  grid-template-columns: minmax(130px, 190px) minmax(0, 1fr) 90px;
  gap: 14px;
  align-items: start;
  padding: 11px 13px;
  border-top: 1px solid #edf0f3;
}

.comentario-fila:hover {
  background: #fafcfe;
}

.comentario-autor {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.autor-nombre {
  font-size: 12px;
  font-weight: 700;
  color: #33465a;
  overflow-wrap: anywhere;
}

.autor-usuario {
  font-size: 10px;
  color: #8a9bab;
}

.comentario-contenido {
  min-width: 0;
}

.comentario-texto {
  font-size: 12px;
  line-height: 1.5;
  color: #425466;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comentario-adjunto {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 5px;
  font-size: 11px;
  color: #00a5c8;
}

.comentario-hora {
  font-size: 11px;
  color: #8898a8;
  text-align: right;
  white-space: nowrap;
}

@media (max-width: 600px) {
  .grupo-fecha {
    padding: 8px 10px;
    font-size: 11px;
  }

  .comentario-fila {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px 10px;
    padding: 10px;
  }

  .comentario-autor {
    grid-column: 1;
    grid-row: 1;
  }

  .comentario-hora {
    grid-column: 2;
    grid-row: 1;
    font-size: 10px;
  }

  .comentario-contenido {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .comentario-texto {
    font-size: 12px;
  }
}
</style>
