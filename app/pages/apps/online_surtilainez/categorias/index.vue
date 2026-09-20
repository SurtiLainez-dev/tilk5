<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CategoriaService } from '~/services/online/categoria.service'

interface Subfamilia {
  id: number
  nombre: string
  codigo: number | string
  familia_articulo_id: number
  img: string | null
  is_online: boolean | number
}

interface Familia {
  id: number
  nombre: string
  codigo: number | string
  img: string | null
  is_online: boolean | number
  subcategorias: Subfamilia[]
}

type TipoSeleccion = 'familia' | 'subfamilia'

interface Seleccion {
  tipo: TipoSeleccion
  id: number
  nombre: string
  codigo: number | string
  img: string | null
  is_online: boolean
}

const router = useRouter()
const categoriaService = CategoriaService()

const familias = ref<Familia[]>([])
const busqueda = ref('')

const dialog = ref(false)
const guardando = ref(false)

const seleccionado = ref<Seleccion | null>(null)

const nuevaImagen = ref<File | null>(null)
const previewLocal = ref<string | null>(null)

const visibleWeb = ref(false)

const totalFamiliasOnline = computed(()=>{
  return familias.value.filter(
      familia => Boolean(Number(familia.is_online))
  ).length
})

const totalSubfamilias = computed(()=>{
  return familias.value.reduce(
      (total, familia)=>{
        return total + (familia.subcategorias?.length || 0)
      },
      0
  )
})

const totalSubfamiliasOnline = computed(()=>{
  return familias.value.reduce(
      (total, familia)=>{
        return total + (
            familia.subcategorias || []
        ).filter(
            sub => Boolean(Number(sub.is_online))
        ).length
      },
      0
  )
})

const familiasFiltradas = computed(()=>{
  const search = busqueda.value
      .trim()
      .toLowerCase()

  if (!search) return familias.value

  return familias.value.filter((familia)=>{
    const familiaCoincide =
        familia.nombre
            ?.toLowerCase()
            .includes(search) ||
        String(familia.codigo)
            .toLowerCase()
            .includes(search)

    const subCoincide =
        familia.subcategorias?.some((sub)=>{
          return (
              sub.nombre
                  ?.toLowerCase()
                  .includes(search) ||
              String(sub.codigo)
                  .toLowerCase()
                  .includes(search)
          )
        })

    return familiaCoincide || subCoincide
  })
})

const imagenPreview = computed(()=>{
  return (
      previewLocal.value ||
      seleccionado.value?.img ||
      null
  )
})

const cargar = async ()=>{
  try {
    const response =
        await categoriaService.index()

    familias.value =
        response?.data || []
  } catch (error) {
    console.error(
        'Error cargando categorías:',
        error
    )
  }
}

const estaOnline = (
    valor: boolean | number
)=>{
  return Boolean(Number(valor))
}

const abrirFamilia = (
    familia: Familia
)=>{
  limpiarImagen()

  seleccionado.value = {
    tipo: 'familia',
    id: familia.id,
    nombre: familia.nombre,
    codigo: familia.codigo,
    img: familia.img,
    is_online: estaOnline(
        familia.is_online
    )
  }

  visibleWeb.value =
      seleccionado.value.is_online

  dialog.value = true
}

const abrirSubfamilia = (
    subfamilia: Subfamilia
)=>{
  limpiarImagen()

  seleccionado.value = {
    tipo: 'subfamilia',
    id: subfamilia.id,
    nombre: subfamilia.nombre,
    codigo: subfamilia.codigo,
    img: subfamilia.img,
    is_online: estaOnline(
        subfamilia.is_online
    )
  }

  visibleWeb.value =
      seleccionado.value.is_online

  dialog.value = true
}

const seleccionarImagen = (
    value: File | File[] | null
)=>{
  const file = Array.isArray(value)
      ? value[0]
      : value

  limpiarImagen()

  nuevaImagen.value = file || null

  if (!file) return

  previewLocal.value =
      URL.createObjectURL(file)
}

const limpiarImagen = ()=>{
  nuevaImagen.value = null

  if (previewLocal.value) {
    URL.revokeObjectURL(
        previewLocal.value
    )
  }

  previewLocal.value = null
}

const cerrarModal = ()=>{
  if (guardando.value) return

  dialog.value = false

  limpiarImagen()

  seleccionado.value = null
}

const guardar = async ()=>{
  if (!seleccionado.value) return

  guardando.value = true

  try {
    const data = new FormData()

    data.append(
        'is_online',
        visibleWeb.value ? '1' : '0'
    )

    if (nuevaImagen.value) {
      data.append(
          'img',
          nuevaImagen.value
      )
    }

    let response

    if (
        seleccionado.value.tipo ===
        'familia'
    ) {
      response =
          await categoriaService
              .actualizarFamilia(
                  seleccionado.value.id,
                  data
              )
    } else {
      response =
          await categoriaService
              .actualizarSubfamilia(
                  seleccionado.value.id,
                  data
              )
    }

    actualizarLocal(
        response?.data
    )

    dialog.value = false
    limpiarImagen()
    seleccionado.value = null

  } catch (error) {
    console.error(
        'Error actualizando categoría:',
        error
    )
  } finally {
    guardando.value = false
  }
}

const actualizarLocal = (
    actualizado: any
)=>{
  if (
      !seleccionado.value ||
      !actualizado
  ) return

  if (
      seleccionado.value.tipo ===
      'familia'
  ) {
    const familia =
        familias.value.find(
            item =>
                item.id ===
                seleccionado.value?.id
        )

    if (!familia) return

    familia.img =
        actualizado.img

    familia.is_online =
        actualizado.is_online

    return
  }

  for (const familia of familias.value) {
    const sub =
        familia.subcategorias?.find(
            item =>
                item.id ===
                seleccionado.value?.id
        )

    if (!sub) continue

    sub.img =
        actualizado.img

    sub.is_online =
        actualizado.is_online

    break
  }
}

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez'
  )
}

onMounted(()=>{
  cargar()
})
</script>

<template>
  <div class="pa-5">

    <!-- CABECERA -->
    <div
        class="d-flex flex-wrap align-center justify-space-between ga-4 mb-5"
    >
      <div
          class="d-flex align-center ga-3"
      >
        <v-avatar
            color="primary"
            variant="tonal"
            size="44"
        >
          <v-icon
              icon="mdi-shape-outline"
              size="24"
          />
        </v-avatar>

        <div>
          <div
              class="text-h5 font-weight-bold"
          >
            Categorías
          </div>

          <div
              class="text-body-2 text-medium-emphasis"
          >
            Administra las categorías visibles
            en Surtidora Laínez.
          </div>
        </div>
      </div>

      <div
          class="d-flex align-center ga-2"
      >
        <v-btn
            variant="outlined"
            prepend-icon="mdi-arrow-left"
            @click="volver"
        >
          Volver
        </v-btn>

        <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="
                        categoriaService.loading.value
                    "
            @click="cargar"
        >
          Actualizar
        </v-btn>
      </div>
    </div>

    <!-- RESUMEN -->
    <v-row class="mb-3">

      <v-col
          cols="12"
          md="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="primary"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-shape-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Familias
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ familias.length }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="6"
          md="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="success"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-eye-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Familias online
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ totalFamiliasOnline }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="6"
          md="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="info"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-format-list-bulleted"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Subfamilias online
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ totalSubfamiliasOnline }}
                /
                {{ totalSubfamilias }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

    </v-row>

    <!-- CONTENIDO -->
    <v-card
        variant="outlined"
        rounded="lg"
    >
      <div
          class="pa-4 d-flex align-center ga-3"
      >
        <v-text-field
            v-model="busqueda"
            placeholder="Buscar familia o subfamilia..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            max-width="500"
        />

        <v-spacer />

        <div
            class="text-caption text-medium-emphasis"
        >
          {{ familiasFiltradas.length }}
          familias
        </div>
      </div>

      <v-divider />

      <v-progress-linear
          v-if="
                    categoriaService.loading.value
                "
          indeterminate
          color="primary"
      />

      <!-- VACÍO -->
      <div
          v-if="
                    !categoriaService.loading.value &&
                    familiasFiltradas.length === 0
                "
          class="pa-12 text-center"
      >
        <v-icon
            icon="mdi-shape-outline"
            size="50"
            color="grey"
        />

        <div
            class="text-subtitle-1 font-weight-bold mt-3"
        >
          No se encontraron categorías
        </div>
      </div>

      <!-- FAMILIAS -->
      <div
          v-for="familia in familiasFiltradas"
          :key="familia.id"
          class="familia-block"
      >

        <!-- FAMILIA -->
        <div
            class="familia-header"
            role="button"
            tabindex="0"
            @click="abrirFamilia(familia)"
            @keydown.enter="
                        abrirFamilia(familia)
                    "
        >
          <div
              class="categoria-image"
          >
            <img
                v-if="familia.img"
                :src="familia.img"
                :alt="familia.nombre"
            >

            <v-icon
                v-else
                icon="mdi-image-outline"
                size="28"
            />
          </div>

          <div class="flex-grow-1">

            <div
                class="d-flex align-center flex-wrap ga-2"
            >
              <div
                  class="text-subtitle-1 font-weight-bold"
              >
                {{ familia.nombre }}
              </div>

              <v-chip
                  :color="
                                    estaOnline(
                                        familia.is_online
                                    )
                                        ? 'success'
                                        : 'grey'
                                "
                  size="small"
                  variant="tonal"
              >
                {{
                  estaOnline(
                      familia.is_online
                  )
                      ? 'En web'
                      : 'Oculta'
                }}
              </v-chip>
            </div>

            <div
                class="text-caption text-medium-emphasis mt-1"
            >
              Código:
              {{ familia.codigo }}
              ·
              {{
                familia.subcategorias
                    ?.length || 0
              }}
              subfamilias
            </div>

          </div>

          <v-icon
              icon="mdi-pencil-outline"
              color="primary"
          />
        </div>

        <!-- SUBFAMILIAS -->
        <div
            v-if="
                        familia.subcategorias?.length
                    "
            class="subfamilias"
        >
          <div
              v-for="sub in familia.subcategorias"
              :key="sub.id"
              class="subfamilia-card"
              :class="{
                            'subfamilia-off':
                                !estaOnline(
                                    sub.is_online
                                )
                        }"
              role="button"
              tabindex="0"
              @click="
                            abrirSubfamilia(sub)
                        "
              @keydown.enter="
                            abrirSubfamilia(sub)
                        "
          >
            <div
                class="sub-image"
            >
              <img
                  v-if="sub.img"
                  :src="sub.img"
                  :alt="sub.nombre"
              >

              <v-icon
                  v-else
                  icon="mdi-image-outline"
                  size="23"
              />
            </div>

            <div
                class="sub-info"
            >
              <div
                  class="sub-name"
              >
                {{ sub.nombre }}
              </div>

              <div
                  class="text-caption text-medium-emphasis"
              >
                {{ sub.codigo }}
              </div>
            </div>

            <v-chip
                :color="
                                estaOnline(
                                    sub.is_online
                                )
                                    ? 'success'
                                    : 'grey'
                            "
                size="x-small"
                variant="tonal"
            >
              {{
                estaOnline(
                    sub.is_online
                )
                    ? 'En web'
                    : 'Oculta'
              }}
            </v-chip>
          </div>
        </div>

      </div>
    </v-card>

    <!-- MODAL -->
    <v-dialog
        v-model="dialog"
        max-width="570"
        persistent
    >
      <v-card
          v-if="seleccionado"
          rounded="lg"
      >
        <v-card-title
            class="pa-5 d-flex align-center"
        >
          <div>
            <div
                class="text-h6 font-weight-bold"
            >
              {{
                seleccionado.tipo ===
                'familia'
                    ? 'Editar familia'
                    : 'Editar subfamilia'
              }}
            </div>

            <div
                class="text-caption text-medium-emphasis mt-1"
            >
              {{ seleccionado.nombre }}
              · Código
              {{ seleccionado.codigo }}
            </div>
          </div>

          <v-spacer />

          <v-btn
              icon="mdi-close"
              variant="text"
              :disabled="guardando"
              @click="cerrarModal"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">

          <!-- IMAGEN -->
          <div
              class="text-subtitle-2 font-weight-bold mb-1"
          >
            Imagen para la página web
          </div>

          <div
              class="text-caption text-medium-emphasis mb-3"
          >
            Esta imagen representa la categoría
            en el sitio web.
          </div>

          <div
              class="modal-preview mb-4"
          >
            <img
                v-if="imagenPreview"
                :src="imagenPreview"
                :alt="
                                seleccionado.nombre
                            "
            >

            <div
                v-else
                class="modal-no-image"
            >
              <v-icon
                  icon="mdi-image-outline"
                  size="45"
              />

              <span>
                                Sin imagen
                            </span>
            </div>
          </div>

          <v-file-input
              accept="image/png,image/jpeg,image/webp"
              label="Seleccionar nueva imagen"
              prepend-icon=""
              prepend-inner-icon="mdi-image-outline"
              variant="outlined"
              show-size
              clearable
              hide-details="auto"
              @update:model-value="
                            seleccionarImagen
                        "
          />

          <div
              v-if="nuevaImagen"
              class="d-flex justify-end mt-1"
          >
            <v-btn
                size="small"
                variant="text"
                color="error"
                @click="limpiarImagen"
            >
              Cancelar cambio de imagen
            </v-btn>
          </div>

          <v-divider class="my-5" />

          <!-- ESTADO -->
          <div
              class="d-flex align-center justify-space-between ga-4"
          >
            <div>
              <div
                  class="text-subtitle-2 font-weight-bold"
              >
                Visible en la página web
              </div>

              <div
                  class="text-caption text-medium-emphasis mt-1"
              >
                {{
                  visibleWeb
                      ? 'Esta categoría se mostrará a los clientes.'
                      : 'Esta categoría permanecerá oculta en la página web.'
                }}
              </div>
            </div>

            <v-switch
                v-model="visibleWeb"
                color="success"
                hide-details
                inset
            />
          </div>

          <v-alert
              v-if="
                            seleccionado.tipo ===
                            'subfamilia' &&
                            visibleWeb
                        "
              type="info"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            Para que esta subfamilia aparezca
            públicamente, su familia también
            debe estar activa.
          </v-alert>

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="guardando"
              @click="cerrarModal"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-content-save-outline"
              :loading="guardando"
              @click="guardar"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<style scoped>
.familia-block {
  border-bottom: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
}

.familia-block:last-child {
  border-bottom: none;
}

.familia-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
  cursor: pointer;
  transition: background-color .15s ease;
}

.familia-header:hover {
  background: rgba(
      var(--v-theme-primary),
      .035
  );
}

.categoria-image {
  width: 78px;
  height: 65px;
  flex: 0 0 78px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 9px;
  background: #f4f5f6;
  color: #9ca3af;
}

.categoria-image img {
  width: 100%;
  height: 100%;
  padding: 5px;
  object-fit: contain;
}

.subfamilias {
  display: grid;
  grid-template-columns:
        repeat(4, minmax(0, 1fr));
  gap: 10px;
  padding: 0 18px 18px 112px;
}

.subfamilia-card {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 9px;
  cursor: pointer;
  transition:
      border-color .15s ease,
      background-color .15s ease,
      transform .15s ease;
}

.subfamilia-card:hover {
  border-color:
      rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      .025
  );
  transform: translateY(-1px);
}

.subfamilia-off {
  opacity: .62;
}

.sub-image {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 7px;
  background: #f4f5f6;
  color: #9ca3af;
}

.sub-image img {
  width: 100%;
  height: 100%;
  padding: 3px;
  object-fit: contain;
}

.sub-info {
  min-width: 0;
  flex: 1;
}

.sub-name {
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-preview {
  width: 100%;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 10px;
  background: #f7f7f7;
}

.modal-preview img {
  width: 100%;
  height: 100%;
  padding: 12px;
  object-fit: contain;
}

.modal-no-image {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #9ca3af;
  font-size: 12px;
}

@media (max-width: 1250px) {
  .subfamilias {
    grid-template-columns:
            repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .subfamilias {
    grid-template-columns:
            repeat(2, minmax(0, 1fr));
    padding-left: 18px;
  }
}

@media (max-width: 600px) {
  .subfamilias {
    grid-template-columns: 1fr;
  }

  .categoria-image {
    width: 60px;
    flex-basis: 60px;
  }
}
</style>
