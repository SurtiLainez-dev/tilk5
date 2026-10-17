
<template>
  <div class="garantias-board">
    <header class="board-header">
      <div class="header-heading">
        <div class="header-icon">
          <v-icon icon="mdi-shield-check-outline" size="27" />
        </div>
        <div>
          <h1>Garantías</h1>
          <p>Seguimiento de las garantías de tu sucursal</p>
        </div>
      </div>

      <div class="header-actions">
        <v-btn
            icon="mdi-refresh"
            variant="tonal"
            color="primary"
            :loading="cargando"
            title="Actualizar garantías"
            @click="cargarFichas"
        />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-plus"
            class="new-btn"
            @click="nuevaFicha"
        >
          Nueva ficha
        </v-btn>
      </div>
    </header>

    <div class="toolbar">
      <v-text-field
          v-model="busqueda"
          label="Buscar en todas las garantías"
          placeholder="Código, artículo, serie, cliente o colaborador..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          hide-details
          clearable
          class="search-field"
      />

      <div class="total-count">
        <v-icon icon="mdi-view-column-outline" size="19" />
        {{ totalFiltradas }} garantías
      </div>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-4"
    >
      {{ error }}
      <template #append>
        <v-btn size="small" variant="text" @click="cargarFichas">
          Reintentar
        </v-btn>
      </template>
    </v-alert>

    <div v-if="cargando && !cargaInicialTerminada" class="loading-state">
      <v-progress-circular indeterminate color="primary" />
      <span>Cargando garantías de la sucursal...</span>
    </div>

    <div v-else class="kanban-board">
      <section
          v-for="columna in columnas"
          :key="columna.estado"
          class="kanban-column"
      >
        <div class="column-header" :class="`header-${columna.color}`">
          <div class="column-heading">
            <div class="column-symbol" :class="`symbol-${columna.color}`">
              <v-icon :icon="columna.icono" size="20" />
            </div>
            <div>
              <h2>{{ columna.titulo }}</h2>
              <p>{{ columna.descripcion }}</p>
            </div>
          </div>

          <v-chip
              size="small"
              variant="flat"
              :color="columna.color"
              class="count-chip"
          >
            {{ columna.items.length }}
          </v-chip>
        </div>

        <div class="column-body">
          <div
              v-if="!columna.items.length"
              class="empty-column"
          >
            <v-icon icon="mdi-inbox-outline" size="33" />
            <span>
              {{ busqueda ? 'Sin coincidencias' : 'No hay garantías' }}
            </span>
          </div>

          <button
              v-for="ficha in columna.items"
              :key="ficha.id"
              type="button"
              class="warranty-card"
              @click="abrirFicha(ficha)"
          >
            <div class="card-top">
              <span class="card-code">
                <v-icon icon="mdi-pound" size="15" />
                {{ ficha.cod }}
              </span>

              <v-icon
                  icon="mdi-chevron-right"
                  size="20"
                  class="card-arrow"
              />
            </div>

            <div class="card-product">
              <div class="product-icon">
                <v-icon icon="mdi-package-variant-closed" size="21" />
              </div>

              <div class="product-info">
                <strong>
                  {{ ficha.articulo?.nombre_articulo || 'Artículo no especificado' }}
                </strong>
                <span v-if="ficha.articulo?.modelo">
                  {{ ficha.articulo.modelo }}
                </span>
              </div>
            </div>

            <div class="card-details">
              <div v-if="ficha.serie" class="card-detail">
                <v-icon icon="mdi-barcode" size="16" />
                <span class="detail-value">{{ ficha.serie }}</span>
              </div>

              <div v-if="ficha.cliente" class="card-detail">
                <v-icon icon="mdi-account-outline" size="16" />
                <span class="detail-value">
                  {{ nombreCompleto(ficha.cliente) }}
                </span>
              </div>

              <div class="card-detail">
                <v-icon icon="mdi-account-check-outline" size="16" />
                <span class="detail-value">
                  {{ nombreCompleto(ficha.creado_por) || 'Sin colaborador registrado' }}
                </span>
              </div>
            </div>

            <div class="card-footer">
              <span>
                <v-icon icon="mdi-calendar-outline" size="15" />
                {{ formatearFecha(ficha.created_at) }}
              </span>

              <span class="view-label">
                Ver ficha
                <v-icon icon="mdi-arrow-right" size="15" />
              </span>
            </div>
          </button>
        </div>
      </section>
    </div>

    <v-alert
        v-if="estadosNoContemplados > 0"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-4"
    >
      Hay {{ estadosNoContemplados }} garantía(s) con estados diferentes
      de Pendiente, Recibida y Procesando. No se muestran en estas columnas.
    </v-alert>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGoInOrNew } from '@/composables/useGoInOrNew'

interface Persona {
  nombres?: string | null
  apellidos?: string | null
}

interface Articulo {
  nombre_articulo?: string | null
  modelo?: string | null
}

interface FichaTablero {
  id: number
  cod: string
  created_at: string | null
  estado: string | null
  sucursal_id?: number | null
  cliente: Persona | null
  creado_por: Persona | null
  articulo: Articulo | null
  serie: string | null
}

const router = useRouter()
const { $api } = useNuxtApp()
const { goInOrNew } = useGoInOrNew()

const fichas = ref<FichaTablero[]>([])
const busqueda = ref('')
const cargando = ref(false)
const cargaInicialTerminada = ref(false)
const error = ref('')

const estados = [
  {
    estado: 'PENDIENTE',
    titulo: 'Pendientes',
    descripcion: 'Por recibir o revisar',
    icono: 'mdi-clock-outline',
    color: 'warning'
  },
  {
    estado: 'RECIBIDA',
    titulo: 'Recibidas',
    descripcion: 'Artículos recibidos',
    icono: 'mdi-package-check',
    color: 'info'
  },
  {
    estado: 'PROCESANDO',
    titulo: 'Procesando',
    descripcion: 'En seguimiento',
    icono: 'mdi-cog-outline',
    color: 'primary'
  }
]

function normalizar(valor: unknown): string {
  return String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
}

function estadoNormalizado(valor: string | null): string {
  return normalizar(valor).toUpperCase()
}

function nombreCompleto(persona: Persona | null | undefined): string {
  if (!persona) return ''

  return [
    persona.nombres,
    persona.apellidos
  ].filter(Boolean).join(' ').trim()
}

const fichasFiltradas = computed(() => {
  const termino = normalizar(busqueda.value)

  if (!termino) return fichas.value

  return fichas.value.filter(ficha => {
    const contenido = [
      ficha.cod,
      ficha.estado,
      ficha.articulo?.nombre_articulo,
      ficha.articulo?.modelo,
      ficha.serie,
      nombreCompleto(ficha.cliente),
      nombreCompleto(ficha.creado_por),
      ficha.created_at,
      formatearFecha(ficha.created_at)
    ].join(' ')

    return normalizar(contenido).includes(termino)
  })
})

const columnas = computed(() => {
  return estados.map(columna => ({
    ...columna,
    items: fichasFiltradas.value.filter(
        ficha => estadoNormalizado(ficha.estado) === columna.estado
    )
  }))
})

const totalFiltradas = computed(() =>
    columnas.value.reduce((total, columna) => total + columna.items.length, 0)
)

const estadosNoContemplados = computed(() => {
  return fichas.value.filter(ficha =>
      !estados.some(
          estado => estado.estado === estadoNormalizado(ficha.estado)
      )
  ).length
})

async function cargarFichas() {
  if (cargando.value) return

  cargando.value = true
  error.value = ''

  try {
    const { data } = await $api.get(
        'sac/garantias/tablero/sucursal'
    )

    if (!data?.ok) {
      throw new Error(data?.message || 'No se pudieron cargar las garantías.')
    }

    fichas.value = Array.isArray(data.data) ? data.data : []
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'Ocurrió un error al consultar las garantías.'
  } finally {
    cargando.value = false
    cargaInicialTerminada.value = true
  }
}

function formatearFecha(valor: string | null): string {
  if (!valor) return 'Sin fecha'

  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) return 'Sin fecha'

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function abrirFicha(ficha: FichaTablero) {
  void goInOrNew(null, {
    appKey: 'tilk',
    path: `/apps/tilk/garantias/${encodeURIComponent(ficha.cod)}`,
    title: `Garantía ${ficha.cod}`,
    icon: 'mdi-shield-check-outline',
    params: { cod: ficha.cod },
    forceNew: true,
    focus: true
  })
}

function nuevaFicha() {
  router.push('/apps/tilk/garantias/nueva_ficha')
}

// Recarga cuando se vuelve a esta página,
// incluso si Nuxt conserva el componente montado.
watch(
    () => router.currentRoute.value.fullPath,
    (ruta) => {
      if (ruta === '/apps/tilk/garantias') {
        cargarFichas()
      }
    }
)

onMounted(() => {
  cargarFichas()
})
</script>

<style scoped>
.garantias-board {
  width: 100%;
  max-width: 1800px;
  margin: 0 auto;
  padding: 20px;
  min-width: 0;
  color: #334155;
}

.board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.header-heading,
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.header-icon {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: #eaf3ff;
  color: #1976d2;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.header-heading h1 {
  margin: 0;
  font-size: 25px;
  font-weight: 800;
  line-height: 1.25;
}

.header-heading p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #64748b;
}

.header-actions {
  flex-shrink: 0;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 20px;
}

.search-field {
  max-width: 620px;
  min-width: 0;
}

.total-count {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.kanban-column {
  min-width: 0;
  background: #f7f9fc;
  border: 1px solid #e4eaf2;
  border-radius: 15px;
  overflow: hidden;
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 15px;
  border-bottom: 1px solid #e4eaf2;
}

.header-warning { background: #fff9e9; }
.header-info { background: #eaf7ff; }
.header-primary { background: #edf1ff; }

.column-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.column-symbol {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.symbol-warning { background: #fff0c3; color: #b7791f; }
.symbol-info { background: #d4efff; color: #0284c7; }
.symbol-primary { background: #dfe6ff; color: #4f46e5; }

.column-heading h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #334155;
}

.column-heading p {
  margin: 3px 0 0;
  font-size: 11px;
  color: #64748b;
}

.count-chip {
  font-weight: 800;
  flex-shrink: 0;
}

.column-body {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 220px;
  max-height: calc(100dvh - 300px);
  overflow-y: auto;
}

.warranty-card {
  width: 100%;
  display: block;
  padding: 15px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s, transform .15s;
  min-width: 0;
}

.warranty-card:hover {
  border-color: #90b9ed;
  box-shadow: 0 5px 18px rgba(25, 118, 210, .09);
  transform: translateY(-2px);
}

.warranty-card:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.card-code {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: #1976d2;
  font-size: 12px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.card-arrow {
  color: #94a3b8;
  flex-shrink: 0;
}

.card-product {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 15px;
  min-width: 0;
}

.product-icon {
  width: 39px;
  height: 39px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #f0f6ff;
  color: #1976d2;
  flex-shrink: 0;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.product-info strong {
  font-size: 13px;
  font-weight: 800;
  line-height: 1.45;
  color: #263849;
  overflow-wrap: anywhere;
}

.product-info span {
  font-size: 12px;
  color: #64748b;
  overflow-wrap: anywhere;
}

.card-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 14px;
}

.card-detail {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  color: #64748b;
  font-size: 12px;
}

.card-detail .v-icon {
  flex-shrink: 0;
  margin-top: 1px;
  color: #94a3b8;
}

.detail-value {
  overflow-wrap: anywhere;
  line-height: 1.4;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #edf1f5;
  font-size: 11px;
  color: #94a3b8;
}

.card-footer > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.view-label {
  color: #1976d2;
  font-weight: 800;
  white-space: nowrap;
}

.empty-column {
  min-height: 170px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #94a3b8;
  font-size: 12px;
}

.loading-state {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #64748b;
  font-size: 13px;
}

@media (max-width: 1100px) {
  .kanban-board {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .column-body {
    max-height: none;
  }
}

@media (max-width: 700px) {
  .garantias-board {
    padding: 12px;
  }

  .board-header {
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 14px;
  }

  .header-icon {
    width: 43px;
    height: 43px;
  }

  .header-heading h1 {
    font-size: 21px;
  }

  .header-heading p {
    font-size: 11px;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .new-btn {
    flex: 1;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .search-field {
    max-width: none;
  }

  .total-count {
    justify-content: flex-end;
  }

  .kanban-board {
    grid-template-columns: minmax(0, 1fr);
    gap: 15px;
  }

  .column-body {
    max-height: none;
    min-height: 100px;
  }

  .warranty-card {
    padding: 14px;
  }
}
</style>

```
