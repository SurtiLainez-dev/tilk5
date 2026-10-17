
<template>
  <div class="comentarios-workspace">
    <div class="comentarios-header">
      <div class="d-flex align-center ga-2">
        <v-icon
            icon="mdi-comment-text-multiple-outline"
            color="primary"
            size="24"
        />
        <div>
          <div class="titulo">Comentarios de la garantía</div>
          <div class="subtitulo">
            Historial de seguimiento y observaciones
          </div>
        </div>
      </div>

      <v-btn
          v-if="editable"
          color="primary"
          size="small"
          prepend-icon="mdi-plus"
          @click="modalComentario = true"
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
    >
      {{ error }}
    </v-alert>

    <div v-if="!comentariosOrdenados.length" class="sin-comentarios">
      <v-icon
          icon="mdi-comment-text-outline"
          size="34"
          color="grey-lighten-1"
      />
      <strong>No hay comentarios registrados</strong>
      <span>Los comentarios de seguimiento aparecerán aquí.</span>
    </div>

    <div v-else class="comentarios-lista">
      <section
          v-for="grupo in comentariosAgrupados"
          :key="grupo.clave"
          class="grupo-dia"
      >
        <div class="grupo-fecha">
          <v-icon
              icon="mdi-calendar-month-outline"
              size="18"
              color="primary"
          />
          <span>{{ grupo.fecha }}</span>
          <span class="grupo-contador">
            {{ grupo.comentarios.length }}
            {{ grupo.comentarios.length === 1 ? 'comentario' : 'comentarios' }}
          </span>
        </div>

        <div class="grupo-contenido">
          <div
              v-for="comentario in grupo.comentarios"
              :key="comentario.id"
              class="comentario-item"
          >
            <div class="comentario-avatar">
              <v-avatar
                  v-if="comentario.user?.colaborador?.foto_perfil"
                  size="38"
                  :image="comentario.user.colaborador.foto_perfil"
              />
              <v-avatar
                  v-else
                  size="38"
                  color="blue-lighten-5"
              >
                <span class="avatar-iniciales">
                  {{ iniciales(comentario) }}
                </span>
              </v-avatar>
            </div>

            <div class="comentario-contenido">
              <div class="comentario-top">
                <div class="comentario-autor">
                  <strong>{{ nombreAutor(comentario) }}</strong>
                  <span
                      v-if="comentario.user?.usuario"
                      class="usuario"
                  >
                    @{{ comentario.user.usuario }}
                  </span>
                </div>

                <div class="comentario-fecha">
                  <v-icon icon="mdi-clock-outline" size="15" />
                  {{ formatearHora(comentario.created_at) }}
                </div>
              </div>

              <div class="comentario-texto">
                {{ comentario.comentario }}
              </div>

              <div
                  v-if="comentario.file"
                  class="comentario-adjunto"
              >
                <v-icon icon="mdi-paperclip" size="16" />
                Archivo adjunto
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <v-dialog v-model="modalComentario" max-width="560">
      <v-card rounded="lg">
        <v-card-title class="modal-titulo">
          <v-icon
              icon="mdi-comment-plus-outline"
              color="primary"
              class="mr-2"
          />
          Nuevo comentario
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <v-textarea
              v-model="nuevoComentario"
              label="Comentario"
              placeholder="Escribe el seguimiento o la observación..."
              variant="outlined"
              density="comfortable"
              rows="5"
              auto-grow
              counter="2000"
              maxlength="2000"
              autofocus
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
              prepend-icon="mdi-content-save-outline"
              :loading="guardando"
              :disabled="!nuevoComentario.trim()"
              @click="guardarComentario"
          >
            Guardar comentario
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'

interface Colaborador {
  id: number
  nombres: string | null
  apellidos: string | null
  foto_perfil?: string | null
}

interface Usuario {
  id: number
  usuario: string | null
  colaborador?: Colaborador | null
}

interface ComentarioGarantia {
  id: number
  comentario: string
  created_at: string | null
  updated_at?: string | null
  user_id?: number | null
  file?: string | null
  user?: Usuario | null
}

interface GrupoComentarios {
  clave: string
  fecha: string
  comentarios: ComentarioGarantia[]
}

const props = withDefaults(
    defineProps<{
      slug: string
      comentarios: ComentarioGarantia[]
      editable?: boolean
    }>(),
    {
      editable: false,
      comentarios: () => []
    }
)

const emit = defineEmits<{
  actualizado: []
}>()

const service = FichaGarantiaService()

const modalComentario = ref(false)
const nuevoComentario = ref('')
const guardando = ref(false)
const error = ref('')

const comentariosOrdenados = computed(() => {
  return [...props.comentarios].sort((a, b) => {
    const fechaA = new Date(a.created_at || 0).getTime()
    const fechaB = new Date(b.created_at || 0).getTime()

    return fechaB - fechaA
  })
})

function obtenerFecha(valor: string | null): Date | null {
  if (!valor) return null

  const fecha = new Date(valor)

  return Number.isNaN(fecha.getTime()) ? null : fecha
}

function claveDia(valor: string | null): string {
  const fecha = obtenerFecha(valor)

  if (!fecha) return 'sin-fecha'

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function formatearDia(valor: string | null): string {
  const fecha = obtenerFecha(valor)

  if (!fecha) return 'Sin fecha'

  const hoy = new Date()
  const ayer = new Date()
  ayer.setDate(hoy.getDate() - 1)

  const clave = claveDia(valor)

  if (clave === claveDia(hoy.toISOString())) {
    return 'Hoy'
  }

  if (clave === claveDia(ayer.toISOString())) {
    return 'Ayer'
  }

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

  if (!fecha) return 'Sin hora'

  return fecha.toLocaleTimeString('es-HN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

const comentariosAgrupados = computed<GrupoComentarios[]>(() => {
  const grupos: GrupoComentarios[] = []
  const indice = new Map<string, GrupoComentarios>()

  for (const comentario of comentariosOrdenados.value) {
    const clave = claveDia(comentario.created_at)

    let grupo = indice.get(clave)

    if (!grupo) {
      grupo = {
        clave,
        fecha: formatearDia(comentario.created_at),
        comentarios: []
      }

      indice.set(clave, grupo)
      grupos.push(grupo)
    }

    grupo.comentarios.push(comentario)
  }

  return grupos
})

function nombreAutor(comentario: ComentarioGarantia): string {
  const colaborador = comentario.user?.colaborador

  if (colaborador) {
    const nombre = [
      colaborador.nombres,
      colaborador.apellidos
    ].filter(Boolean).join(' ').trim()

    if (nombre) return nombre
  }

  if (comentario.user?.usuario) {
    return comentario.user.usuario
  }

  return comentario.user_id
      ? `Usuario #${comentario.user_id}`
      : 'Usuario no disponible'
}

function iniciales(comentario: ComentarioGarantia): string {
  const nombre = nombreAutor(comentario)
  const palabras = nombre.trim().split(/\s+/)

  return palabras
      .slice(0, 2)
      .map(palabra => palabra.charAt(0).toUpperCase())
      .join('')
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
        'Ocurrió un error al guardar el comentario.'
  } finally {
    guardando.value = false
  }
}
</script>

<style scoped>
.comentarios-workspace {
  width: 100%;
  min-width: 0;
}

.comentarios-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.titulo {
  font-size: 18px;
  font-weight: 800;
  color: #293746;
}

.subtitulo {
  font-size: 13px;
  color: #82909e;
  margin-top: 3px;
}

.sin-comentarios {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #8995a3;
  font-size: 14px;
}

.sin-comentarios strong {
  font-size: 15px;
  color: #667587;
}

.comentarios-lista {
  display: flex;
  flex-direction: column;
  gap: 17px;
  max-height: 570px;
  overflow-y: auto;
  padding-right: 5px;
}

.grupo-dia {
  border: 1px solid #e1e8ef;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
}

.grupo-fecha {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 15px;
  background: #f3f8fc;
  border-bottom: 1px solid #e1e8ef;
  font-size: 14px;
  font-weight: 800;
  color: #344b60;
}

.grupo-contador {
  margin-left: auto;
  font-size: 12px;
  font-weight: 600;
  color: #8795a3;
  white-space: nowrap;
}

.grupo-contenido {
  width: 100%;
}

.comentario-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px 15px;
  background: #fff;
}

.comentario-item + .comentario-item {
  border-top: 1px solid #e7edf2;
}

.comentario-avatar {
  flex-shrink: 0;
}

.avatar-iniciales {
  font-size: 13px;
  font-weight: 800;
  color: #009fc8;
}

.comentario-contenido {
  flex: 1;
  min-width: 0;
}

.comentario-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-bottom: 7px;
}

.comentario-autor {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.comentario-autor strong {
  font-size: 14px;
  font-weight: 800;
  color: #263747;
  line-height: 1.3;
}

.usuario {
  font-size: 12px;
  color: #82909e;
}

.comentario-fecha {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #83919f;
  white-space: nowrap;
}

.comentario-texto {
  padding: 0;
  background: transparent;
  border-radius: 0;
  font-size: 15px;
  color: #344454;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comentario-adjunto {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  color: #009fc8;
  font-size: 13px;
}

.modal-titulo {
  display: flex;
  align-items: center;
  font-size: 17px;
  font-weight: 800;
}

@media (max-width: 600px) {
  .comentarios-header {
    align-items: flex-start;
  }

  .titulo {
    font-size: 16px;
  }

  .grupo-fecha {
    padding: 10px 12px;
    font-size: 13px;
  }

  .grupo-contador {
    font-size: 11px;
  }

  .comentario-item {
    padding: 11px 10px;
    gap: 9px;
  }

  .comentario-autor strong {
    font-size: 13px;
  }

  .comentario-texto {
    font-size: 14px;
  }

  .comentario-fecha {
    font-size: 11px;
  }
}
</style>
