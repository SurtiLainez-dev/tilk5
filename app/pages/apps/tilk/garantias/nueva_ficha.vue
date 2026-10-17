<template>
  <div class="garantia-page">
    <div class="page-header">
      <div class="header-icon">
        <v-icon size="29">mdi-shield-plus-outline</v-icon>
      </div>
      <div>
        <h2>Nueva ficha de garantía</h2>
        <p>Registro interno de garantías de artículos de inventario</p>
      </div>
    </div>

    <v-alert
        type="info"
        variant="tonal"
        density="comfortable"
        icon="mdi-information-outline"
        class="mb-4"
    >
      <strong>Importante:</strong> este formulario es únicamente para artículos que no han sido vendidos. Para artículos vendidos, el cliente debe utilizar el formulario de garantías de la página web.
    </v-alert>

    <v-card class="form-card" elevation="0" rounded="lg">
      <v-card-text class="form-content">
        <div class="section-heading">
          <v-icon color="primary">mdi-package-variant-closed</v-icon>
          <div>
            <h3>Artículo</h3>
            <p>Selecciona el producto que presenta el problema.</p>
          </div>
        </div>

        <v-btn
            color="primary"
            variant="tonal"
            prepend-icon="mdi-magnify"
            :block="mobile"
            :disabled="guardando || !!resultado"
            @click="abrirInventario"
        >
          Seleccionar artículo
        </v-btn>

        <v-card
            v-if="articuloSeleccionado"
            variant="outlined"
            rounded="lg"
            class="producto-card mt-4"
        >
          <div class="producto-top">
            <div class="producto-icon">
              <v-icon size="30">mdi-package-variant</v-icon>
            </div>
            <div class="producto-info">
              <div class="producto-name">
                {{ articuloSeleccionado.nombre }}
              </div>
              <div class="producto-code">
                Código: {{ articuloSeleccionado.codigo || articuloSeleccionado.id }}
              </div>
            </div>
            <v-btn
                icon="mdi-close"
                size="small"
                variant="text"
                :disabled="guardando || !!resultado"
                @click="quitarArticulo"
            />
          </div>

          <v-divider class="my-3" />

          <v-row dense>
            <v-col cols="12" sm="6">
              <div class="detail-label">Marca</div>
              <div class="detail-value">
                {{ articuloSeleccionado.marca || 'No especificada' }}
              </div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="detail-label">Modelo</div>
              <div class="detail-value">
                {{ articuloSeleccionado.modelo || 'No especificado' }}
              </div>
            </v-col>
          </v-row>
        </v-card>

        <div v-else class="empty-product mt-4">
          <v-icon size="34" color="grey">mdi-package-variant</v-icon>
          <span>No has seleccionado ningún artículo.</span>
        </div>

        <v-divider class="my-6" />

        <div class="section-heading">
          <v-icon color="primary">mdi-barcode-scan</v-icon>
          <div>
            <h3>Serie del artículo</h3>
            <p>Introduce la serie del fabricante o solicita una serie interna.</p>
          </div>
        </div>

        <v-text-field
            v-model="serie"
            label="Serie del artículo"
            placeholder="Escribe o escanea la serie"
            variant="outlined"
            density="comfortable"
            maxlength="100"
            prepend-inner-icon="mdi-barcode"
            :disabled="guardando || !articuloSeleccionado || generandoSerie || !!resultado"
            hide-details="auto"
            class="mb-3"
        />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-barcode"
            :loading="generandoSerie"
            :disabled="!articuloSeleccionado || guardando || !!resultado || generandoSerie"
            @click="abrirModalSerie"
        >
          Generar serie
        </v-btn>

        <v-divider class="my-6" />

        <div class="section-heading">
          <v-icon color="primary">mdi-text-box-edit-outline</v-icon>
          <div>
            <h3>Descripción del problema</h3>
            <p>Explica qué falla presenta el artículo.</p>
          </div>
        </div>

        <v-textarea
            v-model="comentario"
            label="Comentario del problema"
            placeholder="Describe detalladamente la falla, cuándo ocurre y qué comportamiento presenta el artículo..."
            variant="outlined"
            rows="5"
            auto-grow
            maxlength="400"
            counter="400"
            :disabled="guardando || !!resultado"
            :rules="[v => !!String(v || '').trim() || 'El comentario es obligatorio']"
        />

        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-4"
        >
          {{ error }}
        </v-alert>

        <v-alert
            v-if="resultado"
            type="success"
            variant="tonal"
            class="mt-4"
        >
          <strong>Ficha creada correctamente.</strong>
          <div>Código: {{ resultado.cod }}</div>
          <div>Serie: {{ resultado.serie_fabricante }}</div>
          <div>Estado: {{ resultado.estado }}</div>
        </v-alert>

        <div class="form-actions mt-6">
          <v-btn
              variant="outlined"
              prepend-icon="mdi-refresh"
              :disabled="guardando"
              @click="limpiarFormulario"
          >
            {{ resultado ? 'Crear otra ficha' : 'Limpiar' }}
          </v-btn>
          <v-btn
              color="primary"
              prepend-icon="mdi-content-save-outline"
              :loading="guardando"
              :disabled="!puedeGuardar"
              @click="guardarFicha"
          >
            Guardar ficha de garantía
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <!-- MODAL INVENTARIO -->
    <v-dialog
        v-model="modalInventario"
        :fullscreen="mobile"
        max-width="1000"
        scrollable
    >
      <v-card rounded="lg" class="inventario-dialog">
        <v-card-title class="dialog-header">
          <div class="d-flex align-center ga-2">
            <v-icon color="primary">mdi-warehouse</v-icon>
            <span>Seleccionar artículo</span>
          </div>
          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="modalInventario = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="inventory-content">
          <v-text-field
              v-model="busqueda"
              label="Buscar artículo"
              placeholder="Nombre, código, marca, modelo o familia"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              clearable
              hide-details
              class="mb-3"
          />

          <div class="inventory-count mb-3">
            {{ articulosFiltrados.length }} artículos encontrados
          </div>

          <v-alert
              v-if="errorInventario"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-3"
          >
            {{ errorInventario }}
            <div class="mt-2">
              <v-btn
                  size="small"
                  variant="outlined"
                  @click="cargarInventario"
              >
                Reintentar
              </v-btn>
            </div>
          </v-alert>

          <div v-if="cargandoInventario" class="loading-area">
            <v-progress-circular indeterminate color="primary" />
            <span>Cargando inventario...</span>
          </div>

          <template v-else>
            <!-- DESKTOP -->
            <div class="d-none d-md-block">
              <v-data-table
                  :headers="headers"
                  :items="articulosFiltrados"
                  :items-per-page="15"
                  density="comfortable"
                  hover
                  fixed-header
                  height="480"
                  class="inventory-table"
              >
                <template #item="{ item }">
                  <tr class="inventory-tr" @click="seleccionarArticulo(item)">
                    <td>
                      <div class="font-weight-bold">
                        {{ item.nombre }}
                      </div>
                      <div class="text-caption text-medium-emphasis">
                        {{ item.descripcion || '' }}
                      </div>
                    </td>
                    <td>{{ item.modelo || '—' }}</td>
                    <td>{{ item.codigo || '—' }}</td>
                    <td>{{ item.marca || '—' }}</td>
                    <td>{{ item.familia || '—' }}</td>
                    <td>
                      <v-btn
                          icon="mdi-check-circle-outline"
                          color="primary"
                          variant="text"
                          size="small"
                          @click.stop="seleccionarArticulo(item)"
                      />
                    </td>
                  </tr>
                </template>
              </v-data-table>
            </div>

            <!-- MOBILE -->
            <div
                ref="mobileListRef"
                class="d-md-none inventory-mobile"
                @scroll.passive="onMobileScroll"
            >
              <v-card
                  v-for="item in articulosMobile"
                  :key="item.id"
                  class="inventory-item"
                  elevation="0"
                  @click="seleccionarArticulo(item)"
              >
                <div class="d-flex align-start ga-3">
                  <div class="inventory-icon">
                    <v-icon>mdi-package-variant</v-icon>
                  </div>
                  <div class="inventory-info">
                    <strong>{{ item.nombre }}</strong>
                    <span>{{ item.descripcion || 'Sin descripción' }}</span>
                    <small>Código: {{ item.codigo || item.id }}</small>
                  </div>
                  <v-icon color="primary">mdi-chevron-right</v-icon>
                </div>

                <div class="d-flex flex-wrap ga-1 mt-3">
                  <v-chip v-if="item.marca" size="small" variant="tonal">
                    {{ item.marca }}
                  </v-chip>
                  <v-chip v-if="item.modelo" size="small" variant="tonal">
                    {{ item.modelo }}
                  </v-chip>
                  <v-chip v-if="item.familia" size="small" variant="tonal">
                    {{ item.familia }}
                  </v-chip>
                </div>
              </v-card>

              <div
                  v-if="articulosMobile.length < articulosFiltrados.length"
                  class="text-center text-caption text-medium-emphasis pa-3"
              >
                Desliza para ver más artículos
              </div>
            </div>

            <div
                v-if="!articulosFiltrados.length && !errorInventario"
                class="empty-inventory mt-3"
            >
              <v-icon size="40" color="grey">mdi-package-search-outline</v-icon>
              <p>No se encontraron artículos.</p>
            </div>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- CONFIRMACIÓN DE SERIE -->
    <v-dialog v-model="modalSerie" max-width="470">
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center ga-2">
          <v-icon color="warning">mdi-alert-circle-outline</v-icon>
          Generar serie interna
        </v-card-title>
        <v-card-text>
          Esta opción está destinada principalmente a
          <strong>artículos de madera, camas y salas</strong>
          que no tienen una serie de fabricante.
          <p class="mt-3">
            Para electrodomésticos debes utilizar la serie original del fabricante.
            No es necesario generar una serie interna.
          </p>
          <p class="mt-3">
            ¿Confirmas que este artículo no tiene serie y deseas que el sistema le genere una?
          </p>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" :disabled="generandoSerie" @click="modalSerie = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="generandoSerie" @click="confirmarSerie">Generar serie</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- CONFIRMACIÓN DE GUARDADO -->
    <v-dialog v-model="modalConfirmacion" max-width="470">
      <v-card rounded="lg">
        <v-card-title>
          <v-icon color="primary" class="mr-2">mdi-shield-check-outline</v-icon>
          Confirmar registro
        </v-card-title>
        <v-card-text>
          Se creará una ficha de garantía interna para
          <strong>{{ articuloSeleccionado?.nombre }}</strong>.
          <p class="mt-3">
            Confirma que el artículo no ha sido vendido y que la información ingresada es correcta.
          </p>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn
              variant="text"
              :disabled="guardando"
              @click="modalConfirmacion = false"
          >
            Cancelar
          </v-btn>
          <v-btn
              color="primary"
              :loading="guardando"
              @click="confirmarGuardado"
          >
            Crear ficha
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useDisplay } from "vuetify";
import { useInventarioStore } from "@/store/inventario.store";
import { SdcV2Service } from '@/services/ventas/sdc.service'
import { useTabsStore } from "@/store/tabs.store";

const router = useRouter();
const tabs = useTabsStore();

interface Articulo {
  id: number;
  nombre: string;
  modelo: string;
  marca: string;
  codigo: string;
  familia: string;
  descripcion: string;
}

interface ResultadoGarantia {
  id: number;
  cod: string;
  estado: string;
  serie_fabricante: string;
  articulo_id: number;
}

const { $api } = useNuxtApp();
const { mobile } = useDisplay();
const inventarioStore = useInventarioStore();

const articuloSeleccionado = ref<Articulo | null>(null);
const busqueda = ref("");
const serie = ref("");
const comentario = ref("");

const modalSerie = ref(false);
const modalInventario = ref(false);
const modalConfirmacion = ref(false);

const cargandoInventario = ref(false);
const guardando = ref(false);
const error = ref("");
const errorInventario = ref("");
const resultado = ref<ResultadoGarantia | null>(null);

const mobileListRef = ref<HTMLElement | null>(null);
const mobileLimit = ref(50);
const MOBILE_CHUNK = 50;
const sdcService = SdcV2Service()
const generandoSerie = ref(false)

/*
 * Se reutiliza el mismo store que utiliza
 * el componente de inventario de ventas.
 */
const inventarioOriginal = computed<any[]>(() => {
  const datos = inventarioStore.INVENTARIO as any;

  if (Array.isArray(datos)) {
    return datos;
  }

  if (Array.isArray(datos?.inventario)) {
    return datos.inventario;
  }

  if (Array.isArray(datos?.data?.inventario)) {
    return datos.data.inventario;
  }

  return [];
});

function textoCampo(valor: any): string {
  if (valor === null || valor === undefined) return "";
  if (typeof valor === "object") {
    return String(valor.nombre || valor.descripcion || "");
  }
  return String(valor);
}

function normalizarArticulo(item: any): Articulo {
  return {
    id: Number(item.articulo ?? item.articulo_id ?? item.id),
    nombre: textoCampo(item.nombre_articulo || item.nombre || "Artículo sin nombre"),
    modelo: textoCampo(item.modelo),
    marca: textoCampo(item.marca),
    codigo: textoCampo(item.codigo_sistema || item.codigo),
    familia: textoCampo(item.familia || item.fam),
    descripcion: textoCampo(item.descripcion_corta)
  };
}

const articulos = computed<Articulo[]>(() => {
  return inventarioOriginal.value
      .map(normalizarArticulo)
      .filter(item => Number.isInteger(item.id) && item.id > 0);
});
function abrirModalSerie() {
  error.value = "";
  if (!articuloSeleccionado.value || guardando.value || resultado.value) {
    error.value = "Selecciona primero un artículo.";
    return;
  }
  modalSerie.value = true;
}

async function confirmarSerie() {
  if (!articuloSeleccionado.value || generandoSerie.value) return;

  generandoSerie.value = true;
  error.value = "";

  try {
    const articuloId = articuloSeleccionado.value.id;

    const respuesta = await sdcService.generarSerieGenerica(articuloId);

    // Soporta tanto la respuesta directa como AxiosResponse.
    const datos = respuesta?.data?.estado !== undefined
        ? respuesta.data
        : respuesta;

    if (datos?.estado !== true || !datos?.serie) {
      throw new Error(
          datos?.mensaje || "No se pudo generar la serie."
      );
    }

    serie.value = String(datos.serie);
    modalSerie.value = false;

  } catch (e: any) {
    console.error("Error generando serie:", e);

    error.value =
        e?.response?.data?.mensaje ||
        e?.response?.data?.message ||
        e?.message ||
        "No se pudo generar la serie.";

  } finally {
    generandoSerie.value = false;
  }
}

const articulosFiltrados = computed<Articulo[]>(() => {
  const q = String(busqueda.value || "").toLowerCase().trim();

  if (!q) return articulos.value;

  return articulos.value.filter(item => {
    return [
      item.nombre,
      item.modelo,
      item.marca,
      item.codigo,
      item.familia,
      item.descripcion,
      String(item.id)
    ]
        .join(" ")
        .toLowerCase()
        .includes(q);
  });
});

const articulosMobile = computed(() => {
  return articulosFiltrados.value.slice(0, mobileLimit.value);
});

const puedeGuardar = computed(() => {
  return (
      !!articuloSeleccionado.value &&
      !!comentario.value.trim() &&
      comentario.value.trim().length <= 400 &&
      !!serie.value.trim() &&
      !guardando.value &&
      !resultado.value
  );
});

const headers = [
  { title: "Artículo", key: "nombre", width: 300 },
  { title: "Modelo", key: "modelo", width: 150 },
  { title: "Código", key: "codigo", width: 160 },
  { title: "Marca", key: "marca", width: 150 },
  { title: "Familia", key: "familia", width: 150 },
  { title: "", key: "acciones", sortable: false, width: 60 }
];

watch(busqueda, async () => {
  mobileLimit.value = 50;
  await nextTick();

  if (mobileListRef.value) {
    mobileListRef.value.scrollTop = 0;
  }
});

function onMobileScroll() {
  const el = mobileListRef.value;
  if (!el) return;

  const cercaDelFinal =
      el.scrollTop + el.clientHeight >= el.scrollHeight - 120;

  if (
      cercaDelFinal &&
      mobileLimit.value < articulosFiltrados.value.length
  ) {
    mobileLimit.value += MOBILE_CHUNK;
  }
}

async function cargarInventario() {
  cargandoInventario.value = true;
  errorInventario.value = "";

  try {
    await inventarioStore.getInventario();
  } catch (e: any) {
    errorInventario.value =
        e?.response?.data?.message ||
        e?.message ||
        "No se pudo cargar el inventario.";
  } finally {
    cargandoInventario.value = false;
  }
}

async function abrirInventario() {
  busqueda.value = "";
  mobileLimit.value = 50;
  errorInventario.value = "";
  modalInventario.value = true;

  if (!inventarioOriginal.value.length) {
    await cargarInventario();
  }
}

function seleccionarArticulo(item: Articulo) {
  articuloSeleccionado.value = item;
  serie.value = "";
  resultado.value = null;
  error.value = "";
  modalInventario.value = false;
}

function quitarArticulo() {
  articuloSeleccionado.value = null;
  serie.value = "";
  resultado.value = null;
}

function guardarFicha() {
  error.value = "";

  if (!puedeGuardar.value) {
    error.value =
        "Selecciona un artículo, indica su serie y describe el problema.";
    return;
  }

  modalConfirmacion.value = true;
}

async function confirmarGuardado() {
  if (!puedeGuardar.value || !articuloSeleccionado.value) return;

  guardando.value = true;
  error.value = "";

  try {
    const payload = {
      articulo_id: articuloSeleccionado.value.id,
      serie_fabricante: serie.value.trim(),
      comentario_cliente: comentario.value.trim()
    };

    const response = await $api.post(
        "sac/garantias/internas",
        payload
    );

    const data = response.data;

    if (!data?.ok || !data?.data?.cod) {
      throw new Error(data?.message || "No se pudo crear la ficha.");
    }

    resultado.value = data.data;
    modalConfirmacion.value = false;

    // Reutilizar la pestaña interna actual, sin crear otra instancia.
    const destino = `/apps/tilk/garantias/${encodeURIComponent(String(data.data.cod))}`;
    const activeId = tabs.activeId;
    if (activeId) {
      tabs.setTabPath(activeId, destino);
    }
    await router.replace(destino);
  } catch (e: any) {
    const responseData = e?.response?.data;
    const validationErrors = responseData?.errors;

    const primerError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

    error.value = String(
        primerError ||
        responseData?.message ||
        e?.message ||
        "Ocurrió un error al guardar la ficha."
    );

    modalConfirmacion.value = false;
  } finally {
    guardando.value = false;
  }
}

function limpiarFormulario() {
  articuloSeleccionado.value = null;
  serie.value = "";
  comentario.value = "";
  error.value = "";
  resultado.value = null;
  busqueda.value = "";
  modalConfirmacion.value = false;
}
</script>

<style scoped>
.garantia-page {
  width: 100%;
  max-width: 920px;
  margin: 0 auto;
  padding: 20px;
  box-sizing: border-box;
}
.page-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}
.header-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 15px;
  background: #e8f2ff;
  color: #1565c0;
}
.page-header h2 {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.25;
}
.page-header p {
  margin-top: 4px;
  font-size: 13px;
  opacity: .7;
}
.form-card {
  border: 1px solid #e3e8ef;
  background: #fff;
}
.form-content {
  padding: 25px;
}
.section-heading {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-bottom: 17px;
}
.section-heading h3 {
  font-size: 17px;
  font-weight: 800;
}
.section-heading p {
  font-size: 13px;
  margin-top: 3px;
  color: #697586;
}
.producto-card {
  padding: 16px;
}
.producto-top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.producto-icon,
.inventory-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 45px;
  height: 45px;
  border-radius: 12px;
  background: #eaf3ff;
  color: #1565c0;
}
.producto-info,
.inventory-info {
  min-width: 0;
  flex: 1;
}
.producto-name {
  font-size: 15px;
  font-weight: 800;
}
.producto-code {
  font-size: 12px;
  opacity: .65;
}
.detail-label {
  font-size: 12px;
  color: #697586;
}
.detail-value {
  font-size: 14px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.empty-product,
.empty-inventory {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 25px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;
  font-size: 13px;
  text-align: center;
}
.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
}
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 17px;
  font-weight: 750;
  white-space: normal;
}
.inventory-content {
  min-height: 280px;
  max-height: 65vh;
  overflow-y: auto;
}
.inventory-count {
  font-size: 12px;
  color: #64748b;
}
.loading-area {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.inventory-tr {
  cursor: pointer;
}
.inventory-tr:hover {
  background: #eef5ff;
}
.inventory-mobile {
  max-height: 65vh;
  overflow-y: auto;
}
.inventory-item {
  padding: 14px;
  margin-bottom: 10px;
  border: 1px solid #e3e8ef;
  border-radius: 14px;
  cursor: pointer;
}
.inventory-item:hover {
  background: #eef5ff;
}
.inventory-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.inventory-info strong {
  font-size: 14px;
  overflow-wrap: anywhere;
}
.inventory-info span {
  font-size: 12px;
  color: #64748b;
}
.inventory-info small {
  font-size: 11px;
  color: #64748b;
}
@media (max-width: 600px) {
  .garantia-page {
    padding: 12px;
  }
  .page-header {
    gap: 11px;
  }
  .header-icon {
    width: 45px;
    height: 45px;
  }
  .page-header h2 {
    font-size: 19px;
  }
  .page-header p {
    font-size: 12px;
  }
  .form-content {
    padding: 16px 13px;
  }
  .form-actions {
    flex-direction: column-reverse;
  }
  .form-actions .v-btn {
    width: 100%;
  }
  .inventario-dialog {
    height: 100%;
  }
  .inventory-content {
    max-height: none;
  }
  .inventory-mobile {
    max-height: calc(100dvh - 210px);
  }
  .dialog-header {
    font-size: 15px;
  }
}
</style>
