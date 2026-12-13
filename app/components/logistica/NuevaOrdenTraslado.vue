<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useTabsStore } from "~/store/tabs.store";
import type { AxiosInstance } from "axios";
type Unidad = {
  articulo: string;
  estado: number;
  remision: string;
  serie_sistema?: string;
  serie_fabricante?: string;
  motocicleta?: string;
  motor?: string;
  chasis?: string;
  placa?: string;
  anio?: string;
  color?: string;
  cilindraje?: string;
};
type Producto = {
  articulo: string;
  nombre: string;
  codigo: string;
  moto: number;
  stock_actual: number;
  stock_consignado: number;
  stock_reingreso: number;
};
type Grupo = Producto & {
  estado: number;
  stock: number;
  libres: number;
  unidades: Unidad[];
  busqueda: string;
  clave: string;
};
type Linea = {
  articulo: string;
  nombre: string;
  estado: number;
  cantidad: number;
  remision?: string;
  detalle: string;
  clave: string;
};
type Borrador = {
  origen: string;
  destino: string;
  motivo_traslado_id: string | null;
  lineas: Linea[];
  guardando?: boolean;
  error?: string;
};
const props = defineProps<{
  tabId: string;
  params: { borrador: Borrador; numero: number };
}>();
const tabs = useTabsStore();
const d = props.params.borrador;
const api = useNuxtApp().$api2 as AxiosInstance;
const base = "logistica/traslados";
const estados = ["Todos", "Nuevo", "Consignado", "Reingreso"];
const sucursales = ref<{ id: string; nombre: string }[]>([]);
const motivos = ref<{ title: string; value: string }[]>([]);
const cargandoCatalogos = ref(false);
const errorCatalogos = ref("");
const catalogo = ref<Grupo[]>([]);
const filtro = ref(""),
  estado = ref(0),
  serie = ref(""),
  pagina = ref(1),
  activo = ref<Grupo>(),
  cargando = ref(false);
const normal = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const detalle = (u: Unidad) =>
  [u.serie_sistema, u.serie_fabricante, u.chasis, u.motor, u.placa]
    .filter(Boolean)
    .join(" · ") || "Remisión #" + u.remision;
const mensaje = (e: any) =>
  e.response?.data?.message ||
  "No se pudo completar la operación. Vuelve a intentarlo.";
let solicitud = 0;
async function cargar() {
  const token = ++solicitud;
  catalogo.value = [];
  activo.value = undefined;
  pagina.value = 1;
  d.error = "";
  cargando.value = !!d.origen;
  if (!d.origen) return;
  try {
    const { data } = await api.get<{ stock: Producto[]; unidades: Unidad[] }>(
      base + "/inventario",
      { params: { origen: d.origen } },
    );
    if (token !== solicitud) return;
    const mapa = new Map<string, Unidad[]>();
    for (const u of data.unidades) {
      const key = u.articulo + "-" + u.estado;
      if (!mapa.has(key)) mapa.set(key, []);
      mapa.get(key)!.push(u);
    }
    const grupos: Grupo[] = [];
    for (const p of data.stock) {
      for (const [i, n] of [
        p.stock_actual,
        p.stock_consignado,
        p.stock_reingreso,
      ].entries()) {
        const stock = Number(n);
        if (!(stock > 0)) continue;
        const estado = i + 1,
          clave = p.articulo + "-" + estado;
        const todas = mapa.get(clave) || [];
        const unidades = Number(p.moto)
          ? todas.filter((u) => u.motocicleta)
          : todas;
        const libres =
          Number(p.moto) || estado === 3
            ? 0
            : Math.max(0, stock - todas.length);
        grupos.push({
          ...p,
          estado,
          stock,
          clave,
          unidades,
          libres,
          busqueda: normal(
            [p.codigo, p.nombre, ...unidades.map(detalle)].join(" "),
          ),
        });
      }
    }
    catalogo.value = grupos;
  } catch (e) {
    if (token === solicitud) d.error = mensaje(e);
  } finally {
    if (token === solicitud) cargando.value = false;
  }
}
async function iniciar() {
  cargandoCatalogos.value = true;
  errorCatalogos.value = "";
  try {
    const { data } = await api.get(base + "/catalogos");
    sucursales.value = data.sucursales;
    motivos.value = data.motivos.map((m: { id: string; motivo: string }) => ({
      value: String(m.id),
      title: m.motivo,
    }));
    if (!motivos.value.length)
      errorCatalogos.value = "No hay motivos de traslado registrados.";
    if (!motivos.value.some((m) => m.value === d.motivo_traslado_id))
      d.motivo_traslado_id = null;
  } catch (e) {
    errorCatalogos.value = mensaje(e);
  } finally {
    cargandoCatalogos.value = false;
  }
}
onMounted(() => {
  iniciar();
  if (d.origen) cargar();
});
const opcionesSucursal = computed(() =>
  sucursales.value.map((s) => ({ title: s.nombre, value: String(s.id) })),
);
const destinos = computed(() =>
  opcionesSucursal.value.filter((s) => s.value !== d.origen),
);
const buscarSucursal = (nombre: string, consulta: string) =>
  normal(nombre).includes(normal(consulta));
const revisionOrigen = ref(0);
function cambiarOrigen(valor: string | null) {
  const origen = valor ?? "";
  if (origen === d.origen) return;
  if (
    d.lineas.length &&
    !window.confirm(
      "Al cambiar el origen se quitarán los artículos seleccionados. ¿Continuar?",
    )
  ) {
    revisionOrigen.value++;
    return;
  }
  d.origen = origen;
  d.lineas = [];
  filtro.value = "";
  estado.value = 0;
  if (d.origen === d.destino) d.destino = "";
  cargar();
}
const filtrados = computed(() => {
  const q = normal(filtro.value);
  return catalogo.value.filter(
    (g) =>
      (!estado.value || estado.value === g.estado) && g.busqueda.includes(q),
  );
});
watch([filtro, estado], () => (pagina.value = 1));
const paginas = computed(() => Math.ceil(filtrados.value.length / 20));
const visibles = computed(() =>
  filtrados.value.slice((pagina.value - 1) * 20, pagina.value * 20),
);
const cantidad = computed(() => d.lineas.reduce((s, l) => s + l.cantidad, 0));
const usadas = computed(
  () => new Set(d.lineas.map((l) => l.remision).filter(Boolean)),
);
const manual = (g: Grupo) =>
  d.lineas.find((l) => l.clave === g.clave && !l.remision);
function restante(g: Grupo) {
  const saldo =
    g.stock -
    d.lineas.reduce((s, l) => (l.clave === g.clave ? s + l.cantidad : s), 0);
  return Math.max(
    0,
    Math.min(
      saldo,
      g.libres -
        (manual(g)?.cantidad || 0) +
        g.unidades.filter((u) => !usadas.value.has(u.remision)).length,
    ),
  );
}
const opciones = computed(
  () =>
    activo.value?.unidades.filter((u) =>
      normal(detalle(u)).includes(normal(serie.value)),
    ) || [],
);
function elegir(g: Grupo) {
  if (!g.unidades.length) return agregar(g);
  serie.value = g.unidades.some((u) =>
    normal(detalle(u)).includes(normal(filtro.value)),
  )
    ? filtro.value
    : "";
  activo.value = g;
}
function agregar(g: Grupo, u?: Unidad) {
  if (!restante(g) || d.guardando) return;
  const l = manual(g);
  if (u ? usadas.value.has(u.remision) : (l?.cantidad || 0) >= g.libres) return;
  if (!u && l) l.cantidad++;
  else if (d.lineas.length < 200)
    d.lineas.push({
      articulo: g.articulo,
      nombre: g.nombre,
      estado: g.estado,
      clave: g.clave,
      cantidad: 1,
      remision: u?.remision,
      detalle: u ? detalle(u) : "Sin serie",
    });
  else {
    d.error = "Máximo de 200 líneas por orden.";
    activo.value = undefined;
    return;
  }
  d.error = "";
  if (!u || !restante(g)) activo.value = undefined;
}
const porClave = computed(
  () => new Map(catalogo.value.map((g) => [g.clave, g])),
);
function limite(l: Linea) {
  return porClave.value.get(l.clave)?.libres || 0;
}
function ajustar(l: Linea, e: Event) {
  const el = e.target as HTMLInputElement;
  l.cantidad = Math.max(
    1,
    Math.min(limite(l), Math.floor(Number(el.value) || 1)),
  );
  el.value = String(l.cantidad);
}
function valida(l: Linea) {
  const g = porClave.value.get(l.clave);
  return (
    !!g &&
    (l.remision
      ? g.unidades.some((u) => u.remision === l.remision)
      : l.cantidad <= g.libres) &&
    d.lineas.reduce((s, x) => s + (x.clave === l.clave ? x.cantidad : 0), 0) <=
      g.stock
  );
}
const pendiente = computed(() => {
  if (cargandoCatalogos.value) return "Cargando sucursales y motivos…";
  if (errorCatalogos.value) return "Revisa el catálogo de motivos.";
  if (!d.origen) return "Selecciona la sucursal de origen.";
  if (!d.destino || d.destino === d.origen)
    return "Selecciona otra sucursal como destino.";
  if (!motivos.value.some((m) => m.value === d.motivo_traslado_id))
    return "Selecciona el motivo del traslado.";
  if (cargando.value) return "Verificando inventario…";
  if (!d.lineas.length) return "Agrega al menos un artículo.";
  if (!d.lineas.every(valida))
    return "Revisa las cantidades y las remisiones seleccionadas.";
  return "";
});
const listo = computed(() => !pendiente.value && !d.guardando);
function volver() {
  const admin = tabs.tabs.find((t) => t.appKey === "logistica_admin");
  if (admin) {
    if (admin.params) admin.params.vistaTraslados = true;
    tabs.setActive(admin.id);
  } else
    tabs.openTab({
      appKey: "logistica_admin",
      title: "Logística Admin",
      params: { vistaTraslados: true, path: "/apps/logistica/admin" },
    });
  tabs.closeTab(props.tabId);
}
async function guardar() {
  if (!listo.value) return;
  d.guardando = true;
  d.error = "";
  try {
    const { data } = await api.post(base, {
      origen: d.origen,
      destino: d.destino,
      motivo_traslado_id: d.motivo_traslado_id,
      lineas: d.lineas.map(({ articulo, estado, remision, cantidad }) => ({
        articulo,
        estado,
        remision,
        cantidad,
      })),
    });
    if (tabs.activeId === props.tabId) {
      volver();
      window.alert("Orden TI-" + data.id + " guardada en espera.");
    } else tabs.closeTab(props.tabId);
  } catch (e) {
    d.error = mensaje(e);
  } finally {
    d.guardando = false;
  }
}
</script>
<template>
  <main class="alta">
    <div class="fila">
      <div>
        <small class="azul"
          >LOGÍSTICA ADMIN · BORRADOR {{ params.numero }}</small
        >
        <h1>Nueva orden de traslado</h1>
      </div>
      <v-btn
        variant="text"
        prepend-icon="mdi-arrow-left"
        :disabled="d.guardando"
        @click="volver"
        >Cancelar</v-btn
      >
    </div>
    <fieldset :disabled="d.guardando" :inert="d.guardando">
      <section class="ruta">
        <div class="sucursal">
          <label :for="'origen-' + tabId">Sucursal de origen</label>
          <v-autocomplete
            :id="'origen-' + tabId"
            :key="revisionOrigen"
            :model-value="d.origen || null"
            @update:model-value="cambiarOrigen"
            :items="opcionesSucursal"
            :custom-filter="buscarSucursal"
            placeholder="Selecciona el origen"
            no-data-text="Sin coincidencias"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
          />
        </div>
        <div class="sucursal">
          <label :for="'destino-' + tabId">Sucursal de destino</label>
          <v-autocomplete
            :id="'destino-' + tabId"
            :model-value="d.destino || null"
            @update:model-value="d.destino = $event ?? ''"
            :items="destinos"
            :custom-filter="buscarSucursal"
            placeholder="Selecciona el destino"
            no-data-text="Sin coincidencias"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
          />
        </div>
        <div class="sucursal">
          <label :for="'motivo-' + tabId">Motivo del traslado *</label>
          <v-autocomplete
            :id="'motivo-' + tabId"
            v-model="d.motivo_traslado_id"
            :items="motivos"
            :custom-filter="buscarSucursal"
            :loading="cargandoCatalogos"
            placeholder="Selecciona un motivo"
            no-data-text="Sin motivos coincidentes"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            required
          />
        </div>
      </section>
      <v-alert v-if="errorCatalogos" type="error" variant="tonal" class="mb-3">
        {{ errorCatalogos }} <button @click="iniciar">Reintentar</button>
      </v-alert>
      <v-alert v-if="d.error" type="error" variant="tonal" class="mb-3"
        >{{ d.error }}
      </v-alert>
      <div class="paneles">
        <section>
          <header class="fila">
            <h2><v-icon icon="mdi-warehouse" /> Inventario de origen</h2>
            <button
              aria-label="Actualizar inventario"
              :disabled="!d.origen || cargando"
              @click="cargar"
            >
              <v-icon icon="mdi-refresh" />
            </button>
          </header>
          <div class="filtros">
            <input
              v-model="filtro"
              type="search"
              placeholder="Buscar código, artículo, serie, motor o chasis"
              aria-label="Buscar inventario"
            /><select v-model="estado" aria-label="Estado del artículo">
              <option v-for="(e, i) in estados" :key="i" :value="i">
                {{ e }}
              </option>
            </select>
          </div>
          <v-progress-linear v-if="cargando" indeterminate color="primary" />
          <div class="lista">
            <p v-if="!visibles.length" class="vacio">
              <v-icon size="34" icon="mdi-package-variant-closed" />{{
                !d.origen
                  ? "Elige una sucursal de origen para ver sus existencias."
                  : cargando
                    ? "Cargando inventario…"
                    : d.error
                      ? "Revisa el aviso y actualiza el inventario."
                      : "No hay existencias para esta búsqueda."
              }}
            </p>
            <button
              v-for="g in visibles"
              :key="g.clave"
              class="producto fila"
              :disabled="!restante(g)"
              @click="elegir(g)"
            >
              <span
                ><small
                  >{{ g.codigo }} ·
                  <b :class="'estado' + g.estado">{{
                    estados[g.estado]
                  }}</b></small
                ><strong>{{ g.nombre }}</strong>
                <small
                  >{{ Number(g.moto) ? "Motocicleta · " : "" }}Stock
                  {{ g.stock }} · {{ g.unidades.length }} con remisión<span
                    v-if="g.libres"
                  >
                    · {{ g.libres }} sin serie</span
                  ></small
                ></span
              >
              <span class="cantidad"
                >{{
                  restante(g)
                    ? restante(g) + " disp."
                    : !g.libres && !g.unidades.length
                      ? "Sin remisión válida"
                      : "Sin cupo"
                }}
                <v-icon
                  :icon="g.unidades.length ? 'mdi-chevron-right' : 'mdi-plus'"
              /></span>
            </button>
          </div>
          <div class="fila paginacion" v-if="paginas > 1">
            <button :disabled="pagina === 1" @click="pagina--">Anterior</button
            >{{ pagina }} / {{ paginas
            }}<button :disabled="pagina === paginas" @click="pagina++">
              Siguiente
            </button>
          </div>
        </section>
        <section>
          <header class="fila">
            <h2><v-icon icon="mdi-package-variant-closed" /> Selección</h2>
            <b>{{ cantidad }} {{ cantidad === 1 ? "unidad" : "unidades" }}</b>
          </header>
          <div class="lista">
            <p v-if="!d.lineas.length" class="vacio">
              <v-icon size="34" icon="mdi-cart-outline" />Agrega artículos desde
              el inventario.
            </p>
            <article
              v-for="(l, i) in d.lineas"
              :key="l.clave + '-' + l.remision"
            >
              <small>{{ estados[l.estado] }}</small
              ><strong>{{ l.nombre }}</strong
              ><small>{{ l.detalle }}</small>
              <div class="fila">
                <span v-if="l.remision">1 unidad</span
                ><label v-else
                  >Cantidad
                  <input
                    type="number"
                    min="1"
                    :max="limite(l)"
                    :value="l.cantidad"
                    @change="ajustar(l, $event)"
                  />
                  de {{ limite(l) }}</label
                >
                <button class="quitar" @click="d.lineas.splice(i, 1)">
                  Quitar
                </button>
              </div>
              <b v-if="!cargando && !valida(l)" class="quitar"
                >Revisa la disponibilidad en origen.</b
              >
            </article>
          </div>
          <footer>
            <v-btn
              block
              color="#145b98"
              variant="flat"
              :disabled="!listo"
              :loading="d.guardando"
              @click="guardar"
              >Guardar en espera</v-btn
            ><small role="status">{{
              pendiente || "La guía y la fecha de salida se asignan después."
            }}</small>
          </footer>
        </section>
      </div>
    </fieldset>
    <v-dialog
      :model-value="!!activo"
      max-width="720"
      scrollable
      @update:model-value="activo = undefined"
    >
      <v-card v-if="activo" class="selector">
        <header>
          <small
            >{{ estados[activo.estado] }} ·
            {{ restante(activo) }} disponibles</small
          >
          <h2>{{ activo.nombre }}</h2>
          <input
            type="search"
            v-model="serie"
            placeholder="Buscar serie, chasis, placa o motor"
            aria-label="Buscar unidad"
          />
        </header>
        <v-card-text class="pa-0">
          <button
            v-for="u in opciones"
            :key="u.remision"
            class="producto fila"
            :disabled="usadas.has(u.remision)"
            @click="agregar(activo, u)"
          >
            <span
              ><small
                >Remisión #{{ u.remision }} ·
                {{ estados[activo.estado] }}</small
              ><strong>{{
                [u.serie_sistema, u.serie_fabricante]
                  .filter(Boolean)
                  .join(" / ") || "Sin serie registrada"
              }}</strong>
              <template v-if="u.motocicleta"
                ><small
                  >Motor {{ u.motor || "—" }} · Chasis
                  {{ u.chasis || "—" }}</small
                ><small>{{
                  [
                    u.color,
                    u.anio,
                    u.cilindraje && u.cilindraje + " cc",
                    u.placa,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                }}</small></template
              ></span
            >
            <b>{{ usadas.has(u.remision) ? "Agregada" : "Agregar" }}</b>
          </button>
          <p v-if="!opciones.length" class="vacio">Sin coincidencias</p>
        </v-card-text>
        <v-card-actions
          ><v-btn
            v-if="activo.libres > (manual(activo)?.cantidad || 0)"
            @click="agregar(activo)"
            >Agregar sin serie</v-btn
          ><v-spacer /><v-btn @click="activo = undefined"
            >Listo</v-btn
          ></v-card-actions
        >
      </v-card>
    </v-dialog>
  </main>
</template>
<style scoped>
.alta,
.selector {
  --borde: #dde5ee;
  --azul: #145b98;
  color: #263443;
  font-size: 14px;
  line-height: 1.45;
}
.alta {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 16px;
}
fieldset {
  border: none;
  min-width: 0;
}
.fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
h1 {
  font-size: 27px;
}
h2 {
  font-size: 16px;
}
h2 .v-icon {
  color: var(--azul);
  margin-right: 6px;
}
.azul {
  font-weight: 800;
  letter-spacing: 1px;
  color: var(--azul);
}
.ruta,
.paneles,
.filtros {
  display: grid;
  gap: 16px;
}
.ruta {
  grid-template-columns: 1fr 1fr 1.15fr;
  padding: 18px;
  margin: 18px 0;
}
label {
  font-size: 13px;
  font-weight: 650;
  min-width: 0;
}
select,
input {
  width: 100%;
  min-width: 0;
  display: block;
  border-radius: 9px;
  border: 1px solid #acbbcd;
  background: white;
  padding: 10px 12px;
  min-height: 44px;
  font-weight: 400;
  color: #253547;
}
select {
  appearance: auto;
}
.sucursal {
  min-width: 0;
}
.sucursal label {
  display: block;
  margin-bottom: 6px;
}
.sucursal :deep(.v-field) {
  border-radius: 9px;
  font-size: 14px;
  --v-input-control-height: 44px;
}
.sucursal :deep(.v-autocomplete__selection-text) {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
label input,
.selector input {
  margin-top: 6px;
}
input[type="number"] {
  width: 76px;
  display: inline-block;
}
section,
.selector {
  min-width: 0;
  border: 1px solid var(--borde);
  border-radius: 15px;
  background: #fff;
  overflow: hidden;
}
.paneles {
  grid-template-columns: 1.6fr 1fr;
  align-items: start;
}
header,
footer,
.filtros,
.paginacion {
  padding: 15px 18px;
  border-bottom: 1px solid var(--borde);
}
.filtros {
  grid-template-columns: 1fr 140px;
  gap: 8px;
  background: #f6f8fb;
}
.lista {
  max-height: 55vh;
  overflow: auto;
  scrollbar-width: thin;
}
.producto,
article {
  width: 100%;
  text-align: left;
  padding: 13px 18px;
  border-bottom: 1px solid var(--borde);
  overflow-wrap: anywhere;
}
.producto:hover:enabled {
  background: #f1f7ff;
}
strong,
small {
  display: block;
}
strong {
  margin: 3px 0;
}
small {
  font-size: 12px;
  color: #586f86;
}
button {
  font-weight: 600;
  color: var(--azul);
  min-height: 40px;
}
button strong {
  color: #27384b;
}
button:disabled {
  opacity: 0.55;
}
.cantidad {
  flex: none;
  font-size: 12px;
}
.estado2 {
  color: #7650a8;
}
.estado3,
.quitar {
  color: #ab4b19;
}
.vacio {
  display: grid;
  justify-items: center;
  gap: 12px;
  text-align: center;
  padding: 58px 14px;
  color: #607387;
}
footer {
  text-align: center;
}
footer small {
  margin-top: 10px;
}
@media (max-width: 850px) {
  .ruta,
  .paneles {
    grid-template-columns: 1fr;
  }
  .alta {
    padding: 16px 8px;
  }
  .filtros {
    grid-template-columns: 1fr;
  }
  .lista {
    max-height: 46vh;
  }
  input,
  select {
    font-size: 16px;
  }
  h1 {
    font-size: 21px;
  }
  .producto,
  article,
  header {
    padding: 12px;
  }
  .cantidad {
    max-width: 88px;
  }
  .selector :deep(.v-card-actions) {
    flex-wrap: wrap;
  }
}
</style>
