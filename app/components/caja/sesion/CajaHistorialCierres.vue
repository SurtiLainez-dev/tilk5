<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { CajaHistorialCierresService } from '~/services/caja/caja-historial-cierres.service';
import type { CajaHistorialCierre} from "@apptypes/response/caja/caja-historial-cierres.types";
import CajaHistorialCierreDrawer from './CajaHistorialCierreDrawer.vue';

const servicio = CajaHistorialCierresService();

const cierres = ref<CajaHistorialCierre[]>([]);
const cargando = ref(false);
const busqueda = ref('');
const filtro = ref('TODOS');

const desde = ref('');
const hasta = ref('');

const drawerAbierto = ref(false);
const cierreSeleccionado = ref<CajaHistorialCierre | null>(null);

const mensajeError = ref('');
const mensajeExito = ref('');

const procesando = ref('');

const filtros = [
  { title: 'Todos los cierres', value: 'TODOS' },
  { title: 'Pendientes de liquidar', value: 'PENDIENTES' },
  { title: 'Liquidados', value: 'LIQUIDADOS' },
  { title: 'Pendientes de revisión', value: 'SIN_REVISAR' },
  { title: 'Revisados', value: 'REVISADOS' },
  { title: 'Sin documento firmado', value: 'SIN_DOCUMENTO' },
];

const formatoMonto = (valor: string | number) => {
  return Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatoFecha = (fecha: string) => {
  if (!fecha) return '—';

  const [anio, mes, dia] = fecha.split('-');

  return `${dia}/${mes}/${anio}`;
};

const pendientes = computed(() => cierres.value.filter(cierre => !cierre.liquidado).length);
const liquidados = computed(() => cierres.value.filter(cierre => cierre.liquidado).length);
const sinRevisar = computed(() => cierres.value.filter(cierre => !cierre.revisado).length);
const sinDocumento = computed(() => cierres.value.filter(cierre => !cierre.tiene_documento).length);

const cierresFiltrados = computed(() => {
  const texto = busqueda.value.trim().toLowerCase();

  return cierres.value.filter(cierre => {
    if (filtro.value === 'PENDIENTES' && cierre.liquidado) return false;
    if (filtro.value === 'LIQUIDADOS' && !cierre.liquidado) return false;
    if (filtro.value === 'SIN_REVISAR' && cierre.revisado) return false;
    if (filtro.value === 'REVISADOS' && !cierre.revisado) return false;
    if (filtro.value === 'SIN_DOCUMENTO' && cierre.tiene_documento) return false;

    if (!texto) return true;

    const contenido = [
      cierre.caja.codigo,
      cierre.sucursal,
      cierre.usuario,
      cierre.fecha,
      formatoFecha(cierre.fecha),
    ].join(' ').toLowerCase();

    return contenido.includes(texto);
  });
});

const cargarCierres = async () => {
  if (cargando.value) return;

  cargando.value = true;
  mensajeError.value = '';

  try {
    const respuesta = await servicio.listar();

    cierres.value = respuesta.cierres;
    desde.value = respuesta.desde;
    hasta.value = respuesta.hasta;
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    cargando.value = false;
  }
};

const abrirDetalle = (cierre: CajaHistorialCierre) => {
  cierreSeleccionado.value = cierre;
  drawerAbierto.value = true;
};

const imprimir = async (cierre: CajaHistorialCierre) => {
  if (procesando.value) return;

  procesando.value = `imprimir-${cierre.fecha}`;
  mensajeError.value = '';

  try {
    await servicio.imprimir(cierre.fecha);
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    procesando.value = '';
  }
};

const verDocumento = async (cierre: CajaHistorialCierre) => {
  if (procesando.value) return;

  procesando.value = `documento-${cierre.fecha}`;
  mensajeError.value = '';

  try {
    await servicio.verDocumento(cierre.fecha);
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    procesando.value = '';
  }
};

const documentoCargado = async (fecha: string) => {
  const registro = cierres.value.find(cierre => cierre.fecha === fecha);

  if (registro) registro.tiene_documento = true;

  mensajeExito.value = 'El documento firmado se cargó correctamente.';

  await cargarCierres();
};

onMounted(cargarCierres);
</script>

<template>
  <section class="historial-cierres">

    <header class="encabezado">
      <div class="d-flex align-center ga-3">
        <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
          <v-icon icon="mdi-history" size="25" />
        </v-avatar>

        <div>
          <h2>Historial de cierres</h2>
          <div class="text-caption text-medium-emphasis">
            Últimos 90 días
            <template v-if="desde && hasta">
              · {{ formatoFecha(desde) }} al {{ formatoFecha(hasta) }}
            </template>
          </div>
        </div>
      </div>

      <v-btn
          icon="mdi-refresh"
          variant="tonal"
          color="primary"
          :loading="cargando"
          @click="cargarCierres"
      />
    </header>

    <v-alert
        v-if="mensajeError"
        v-model="mensajeError"
        type="error"
        variant="tonal"
        density="compact"
        closable
        class="mb-3"
    >
      {{ mensajeError }}
    </v-alert>

    <div class="resumen">

      <button class="resumen-item" @click="filtro = 'TODOS'">
        <v-icon icon="mdi-archive-outline" color="primary" />
        <div>
          <span>Total cierres</span>
          <strong>{{ cierres.length }}</strong>
        </div>
      </button>

      <button class="resumen-item" @click="filtro = 'PENDIENTES'">
        <v-icon icon="mdi-alert-circle-outline" color="warning" />
        <div>
          <span>Por liquidar</span>
          <strong>{{ pendientes }}</strong>
        </div>
      </button>

      <button class="resumen-item" @click="filtro = 'LIQUIDADOS'">
        <v-icon icon="mdi-check-circle-outline" color="success" />
        <div>
          <span>Liquidados</span>
          <strong>{{ liquidados }}</strong>
        </div>
      </button>

      <button class="resumen-item" @click="filtro = 'SIN_REVISAR'">
        <v-icon icon="mdi-clipboard-clock-outline" color="info" />
        <div>
          <span>Sin revisar</span>
          <strong>{{ sinRevisar }}</strong>
        </div>
      </button>

      <button class="resumen-item" @click="filtro = 'SIN_DOCUMENTO'">
        <v-icon icon="mdi-file-document-alert-outline" color="error" />
        <div>
          <span>Sin documento</span>
          <strong>{{ sinDocumento }}</strong>
        </div>
      </button>

    </div>

    <div class="filtros">
      <v-text-field
          v-model="busqueda"
          placeholder="Buscar por fecha, usuario o caja"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
      />

      <v-select
          v-model="filtro"
          :items="filtros"
          variant="outlined"
          density="compact"
          hide-details
      />
    </div>

    <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-caption text-medium-emphasis">
                {{ cierresFiltrados.length }} registros encontrados
            </span>
    </div>

    <template v-if="cargando && !cierres.length">
      <v-skeleton-loader
          v-for="numero in 5"
          :key="numero"
          type="list-item-two-line"
          class="mb-2 border rounded-lg"
      />
    </template>

    <v-card
        v-else-if="!cierresFiltrados.length"
        variant="outlined"
        class="pa-8 text-center"
    >
      <v-icon icon="mdi-archive-search-outline" size="48" color="grey" />

      <div class="text-subtitle-1 font-weight-medium mt-3">
        No se encontraron cierres
      </div>

      <div class="text-caption text-medium-emphasis">
        No existen registros que coincidan con la consulta.
      </div>
    </v-card>

    <v-list v-else class="lista-cierres" bg-color="transparent">

      <v-list-item
          v-for="cierre in cierresFiltrados"
          :key="`${cierre.caja.slug}-${cierre.fecha}`"
          :class="['registro-cierre', { 'registro-pendiente': !cierre.liquidado }]"
          lines="three"
          rounded="lg"
          @click="abrirDetalle(cierre)"
      >

        <template #prepend>
          <v-avatar
              :color="cierre.liquidado ? 'success' : 'warning'"
              variant="tonal"
              rounded="lg"
              size="42"
          >
            <v-icon
                :icon="cierre.liquidado ? 'mdi-check-circle-outline' : 'mdi-cash-clock'"
                size="24"
            />
          </v-avatar>
        </template>

        <v-list-item-title>
          <div class="titulo-registro">
            <strong>{{ cierre.caja.codigo }}</strong>
            <span class="text-medium-emphasis">·</span>
            <span>{{ formatoFecha(cierre.fecha) }}</span>
          </div>
        </v-list-item-title>

        <div class="datos-registro">
                    <span>
                        <v-icon icon="mdi-store-outline" size="13" />
                        {{ cierre.sucursal }}
                    </span>

          <span>
                        <v-icon icon="mdi-account-outline" size="13" />
                        {{ cierre.usuario }}
                    </span>
        </div>

        <div class="estados-registro">

          <v-chip
              :color="cierre.liquidado ? 'success' : 'warning'"
              :prepend-icon="cierre.liquidado ? 'mdi-check' : 'mdi-clock-outline'"
              size="x-small"
              variant="tonal"
          >
            {{ cierre.liquidado ? 'Cierre liquidado' : 'Pendiente de liquidar' }}
          </v-chip>

          <v-chip
              :color="cierre.revisado ? 'success' : 'grey'"
              :prepend-icon="cierre.revisado ? 'mdi-clipboard-check-outline' : 'mdi-clipboard-clock-outline'"
              size="x-small"
              variant="tonal"
          >
            {{ cierre.revisado ? 'Revisado' : 'Sin revisar' }}
          </v-chip>

          <v-chip
              :color="cierre.tiene_documento ? 'primary' : 'error'"
              size="x-small"
              variant="tonal"
          >
            {{ cierre.tiene_documento ? 'Documento firmado' : 'Sin documento' }}
          </v-chip>

        </div>

        <div v-if="!cierre.liquidado" class="monto-pendiente">
          Pendiente: {{ formatoMonto(cierre.total_acumulado) }}
        </div>

        <div class="acciones-registro">

          <v-btn
              size="small"
              variant="text"
              color="primary"
              prepend-icon="mdi-printer-outline"
              :loading="procesando === `imprimir-${cierre.fecha}`"
              :disabled="!!procesando"
              @click.stop="imprimir(cierre)"
          >
            Imprimir
          </v-btn>

          <v-btn
              v-if="cierre.tiene_documento"
              size="small"
              variant="text"
              color="primary"
              prepend-icon="mdi-file-pdf-box"
              :loading="procesando === `documento-${cierre.fecha}`"
              :disabled="!!procesando"
              @click.stop="verDocumento(cierre)"
          >
            Ver firmado
          </v-btn>

          <v-btn
              v-else
              size="small"
              variant="text"
              color="primary"
              prepend-icon="mdi-cloud-upload-outline"
              @click.stop="abrirDetalle(cierre)"
          >
            Cargar firmado
          </v-btn>

        </div>

        <template #append>
          <v-icon icon="mdi-chevron-right" color="medium-emphasis" />
        </template>

      </v-list-item>

    </v-list>

    <CajaHistorialCierreDrawer
        v-model="drawerAbierto"
        :cierre="cierreSeleccionado"
        @documento-cargado="documentoCargado"
    />

    <v-snackbar
        :model-value="!!mensajeExito"
        color="success"
        :timeout="4000"
        @update:model-value="valor => { if (!valor) mensajeExito = '' }"
    >
      {{ mensajeExito }}
    </v-snackbar>

  </section>
</template>

<style scoped>
.historial-cierres {
  width: 100%;
  min-width: 0;
  padding: 16px;
}

.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.encabezado h2 {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.resumen {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.resumen-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  background: rgb(var(--v-theme-surface));
  text-align: left;
  cursor: pointer;
}

.resumen-item:hover {
  border-color: rgb(var(--v-theme-primary));
}

.resumen-item span {
  display: block;
  font-size: 11px;
  opacity: .7;
}

.resumen-item strong {
  display: block;
  font-size: 20px;
  line-height: 1.2;
}

.filtros {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(200px, 280px);
  gap: 10px;
  margin-bottom: 12px;
}

.lista-cierres {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0;
}

.registro-cierre {
  padding: 10px 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface));
  cursor: pointer;
}

.registro-pendiente {
  background: rgba(var(--v-theme-warning), .12);
  border-color: rgba(var(--v-theme-warning), .45);
}

.titulo-registro {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 14px;
}

.datos-registro {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 14px;
  margin-top: 4px;
  font-size: 12px;
  opacity: .8;
}

.datos-registro span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.estados-registro {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
}

.monto-pendiente {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 600;
}

.acciones-registro {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 5px;
}

@media (max-width: 900px) {
  .resumen {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .historial-cierres {
    padding: 10px;
  }

  .encabezado h2 {
    font-size: 17px;
  }

  .resumen {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filtros {
    grid-template-columns: 1fr;
  }

  .registro-cierre {
    padding: 8px;
  }

  .titulo-registro {
    font-size: 13px;
  }
}
</style>