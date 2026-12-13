<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  enviarLote,
  type Progreso,
} from "~/services/logistica/evidenciasTraslado";
import { useDisplay } from "vuetify";
const { smAndDown } = useDisplay();
const progreso = ref<Progreso>();
const aviso = ref("");
const filtro = ref("");
const etapa = ref("");
import type { AxiosInstance } from "axios";
const props = defineProps<{
  panel: "logistica_admin" | "logistica_driver" | "logistica";
}>();
const api = useNuxtApp().$api2 as AxiosInstance;
const base = "logistica/traslados";
const admin = props.panel === "logistica_admin",
  driver = props.panel === "logistica_driver";
const columnas = [
  [
    "espera",
    "Órdenes en espera",
    "#64748b",
    "mdi-package-variant-closed",
    "Por programar",
    "Sin órdenes en espera",
  ],
  [
    "guias",
    "Guías de remisión",
    "#2563eb",
    "mdi-file-document-outline",
    "Salidas programadas",
    "Sin salidas programadas",
  ],
  [
    "pendientes",
    "Guías pendientes",
    "#c56b10",
    "mdi-clock-alert-outline",
    "Vencidas o en carga",
    "Sin guías pendientes",
  ],
  [
    "camino",
    "En camino",
    "#7853bd",
    "mdi-truck-outline",
    "Traslados en tránsito",
    "Sin traslados en camino",
  ],
  [
    "destino",
    "Llegada al destino",
    "#087e88",
    "mdi-store-outline",
    "Entrega y recepción",
    "Sin entregas en destino",
  ],
  [
    "cerrada",
    "Cerradas",
    "#298455",
    "mdi-check-circle-outline",
    "Recepciones confirmadas",
    "Sin órdenes cerradas",
  ],
] as const;
const estados = ["", "Nuevo", "Consignado", "Reingreso"];
const fases: Record<string, string> = {
  espera: "Sin guía",
  guia: "Programada",
  cargando: "Cargando vehículo",
  camino: "En camino",
  destino: "En entrega",
  finalizada: "Finalizado por el conductor",
  cerrada: "Cerrada",
};
type Fila = Record<string, any>;
const datos = ref<Fila>({ ordenes: [], sucursales: [], personal: [] }),
  orden = ref<Fila>(),
  nueva = ref(false),
  error = ref(""),
  ocupado = ref(false);
const origen = ref(""),
  destino = ref(""),
  q = ref(""),
  resultados = ref<Fila[]>([]),
  items = ref<Fila[]>([]),
  guia = ref<Fila>({}),
  confirmado = ref(false);
const suc = (id: string) =>
  datos.value.sucursales.find((s: Fila) => String(s.id) === String(id))?.nombre;
const personal = (s?: string) =>
  datos.value.personal.filter((p: Fila) =>
    s
      ? p.modulo === "logistica" && String(p.sucursal_id) === String(s)
      : p.modulo === "logistica_driver",
  );
const receptor = computed(
  () =>
    props.panel === "logistica" &&
    orden.value?.recibe === datos.value.autor &&
    orden.value?.fase === "finalizada",
);
const visibles = computed(() =>
  columnas.filter((c) => !driver || c[0] !== "espera"),
);
const filtros = ref<Record<string, string>>({});
const conductor = (o: Fila) =>
  datos.value.personal?.find((p: Fila) => String(p.id) === String(o.conductor))
    ?.usuario;
const normalizar = (texto: string) =>
  texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const estadoTarjeta = (o: Fila) =>
  o.columna === "pendientes" && o.fase === "guia" ? "Vencida" : fases[o.fase];
const grupos = computed(() => {
  const general = normalizar(filtro.value);
  const listas: Record<string, Fila[]> = {};
  for (const [key] of visibles.value) {
    const local = smAndDown.value ? "" : normalizar(filtros.value[key] || "");
    listas[key] = datos.value.ordenes.filter((o: Fila) => {
      if (o.columna !== key) return false;
      if (!general && !local) return true;
      const texto = normalizar(
        [
          "TI-" + o.id,
          o.fecha ? "GR-" + o.id : "",
          suc(o.origen),
          suc(o.destino),
          estadoTarjeta(o),
          conductor(o),
        ].join(" "),
      );
      return texto.includes(general) && texto.includes(local);
    });
  }
  return listas;
});
const formatoFecha = new Intl.DateTimeFormat("es-HN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
function fechaTarjeta(o: Fila) {
  const valor = o.fecha || o.creado;
  if (!valor) return "Sin fecha de salida";
  const fecha = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor + "T12:00:00" : valor,
  );
  if (Number.isNaN(fecha.getTime())) return "Sin fecha de salida";
  return (
    (o.fecha ? (o.fecha === datos.value.hoy ? "Hoy · " : "") : "Creada el ") +
    formatoFecha.format(fecha)
  );
}
const tablero = ref<HTMLElement>();
const anterior = ref(false),
  siguiente = ref(false);
function medir() {
  const el = tablero.value;
  if (!el) return;
  anterior.value = el.scrollLeft > 1;
  siguiente.value = el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
}
function desplazar(sentido: number) {
  const el = tablero.value;
  if (!el || el.children.length < 2) return;
  const paso =
    el.children[1].getBoundingClientRect().left -
    el.children[0].getBoundingClientRect().left;
  el.scrollBy({
    left: sentido * paso,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
let observador: ResizeObserver;
onMounted(() => {
  observador = new ResizeObserver(medir);
  if (tablero.value) observador.observe(tablero.value);
});
onUnmounted(() => observador?.disconnect());
const activas = computed(
  () => datos.value.ordenes.filter((o: Fila) => o.fase !== "cerrada").length,
);
const viajan = computed(
  () => orden.value?.lineas.filter((l: Fila) => l.llevar === 1) || [],
);
const completos = computed(
  () =>
    viajan.value.length > 0 &&
    orden.value?.lineas.every((l: Fila) => l.llevar != null),
);
const fotos = (l?: Fila) =>
  orden.value?.fotos.filter(
    (f: Fila) => String(f.linea ?? "") === String(l?.id ?? ""),
  );
const tiene = (tipo: string, l?: Fila) =>
  fotos(l)?.some((f: Fila) => f.tipo === tipo && !f.video);
const guardados = computed(() =>
  viajan.value.every((l: Fila) =>
    receptor.value ? l.devolver != null : l.detalle != null,
  ),
);
async function ejecutar(fn: () => Promise<void>) {
  if (ocupado.value) return;
  ocupado.value = true;
  error.value = "";
  try {
    await fn();
  } catch (e: any) {
    error.value =
      e.response?.data?.message ||
      "No se pudo completar la operación. Actualiza y verifica el estado.";
  } finally {
    ocupado.value = false;
  }
}
async function cargar() {
  datos.value = (await api.get(base, { params: { panel: props.panel } })).data;
}
async function abrir(id: string, conservar = false) {
  const { data } = await api.get(base, { params: { panel: props.panel, id } });
  for (const l of data.lineas) {
    const previo =
      conservar && orden.value?.lineas.find((p: Fila) => p.id === l.id);
    l.incidencia = previo
      ? previo.incidencia
      : !!(driver ? l.detalle : l.devolver);
    l.nota = previo
      ? previo.nota
      : driver
        ? data.fase === "guia"
          ? l.motivo
          : l.comentario
        : l.revision;
    l.check = previo ? previo.check : false;
  }
  orden.value = data;
  if (!conservar) confirmado.value = false;
  guia.value = { fecha: datos.value.hoy };
}
let timer: ReturnType<typeof setInterval>;
onMounted(() => {
  ejecutar(cargar);
  timer = setInterval(() => {
    if (!document.hidden && !nueva.value && !orden.value) ejecutar(cargar);
  }, 30000);
});
onUnmounted(() => clearInterval(timer));
function buscar() {
  ejecutar(async () => {
    const { data } = await api.get(base + "/articulos", {
      params: { origen: origen.value, q: q.value },
    });
    resultados.value = data.map((x: Fila) => ({
      ...x,
      estado: Number(x.estado || 1),
      cantidad: 1,
    }));
    if (!data.length) error.value = "Sin coincidencias disponibles en origen.";
  });
}
function agregar(x: Fila) {
  if (x.remision && items.value.some((l) => l.remision === x.remision)) {
    error.value = "Serie ya agregada";
    return;
  }
  items.value.push({ ...x });
  error.value = "";
}
function crear() {
  ejecutar(async () => {
    const { data } = await api.post(base, {
      origen: origen.value,
      destino: destino.value,
      lineas: items.value,
    });
    nueva.value = false;
    items.value = [];
    resultados.value = [];
    q.value = "";
    await cargar();
    await abrir(data.id);
  });
}
function accion(a: string, d: Fila = {}) {
  ejecutar(async () => {
    const id = orden.value!.id;
    await api.post(
      base + "/" + id + "/" + a,
      d,
      d instanceof FormData
        ? {
            headers: { "Content-Type": "multipart/form-data" },
            timeout: 120000,
          }
        : {},
    );
    await abrir(id, a === "foto");
    await cargar();
  });
}
function subir(e: Event, tipo: string, l?: Fila) {
  const input = e.target as HTMLInputElement,
    files = Array.from(input.files || []);
  input.value = "";
  if (!files.length || ocupado.value) return;
  ejecutar(async () => {
    const id = orden.value!.id;
    aviso.value = "";
    try {
      const errores = await enviarLote(
        api,
        base + "/" + id,
        files,
        tipo,
        l?.id,
        (p) => (progreso.value = p),
      );
      aviso.value =
        files.length -
        errores.length +
        " de " +
        files.length +
        " archivos guardados";
      if (errores.length) error.value = errores.join(" · ");
      await abrir(id, true);
      await cargar();
    } finally {
      progreso.value = undefined;
    }
  });
}
const evidencias = computed(() =>
  driver
    ? orden.value?.fase === "cargando"
      ? ["carga", "tablero", "extra"]
      : orden.value?.fase === "camino"
        ? ["llegada"]
        : []
    : [],
);
function imprimir() {
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.title = "Traslado TI-" + orden.value?.id;
  const el = document
    .getElementById("impresion-traslado")!
    .cloneNode(true) as HTMLElement;
  el.querySelectorAll(".acciones,video,a").forEach((x) => x.remove());
  const style = w.document.createElement("style");
  style.textContent =
    "body{font:14px Arial}article{border-top:1px solid #bbb;padding:12px;break-inside:avoid}footer{margin-top:70px}";
  w.document.head.append(style);
  w.document.body.append(el);
  w.print();
}
</script>
<template>
  <section class="traslados">
    <div class="herramientas">
      <label class="buscador general">
        <v-icon icon="mdi-magnify" size="21" />
        <input
          v-model="filtro"
          type="search"
          placeholder="Buscar orden, guía o sucursal..."
          aria-label="Buscar en todos los traslados"
        />
      </label>
      <span class="total"
        >{{ activas }} {{ activas === 1 ? "activo" : "activos" }}</span
      >
      <div v-if="!smAndDown" class="flechas">
        <button
          type="button"
          aria-label="Columnas anteriores"
          :disabled="!anterior"
          @click="desplazar(-1)"
        >
          <v-icon icon="mdi-chevron-left" />
        </button>
        <button
          type="button"
          aria-label="Columnas siguientes"
          :disabled="!siguiente"
          @click="desplazar(1)"
        >
          <v-icon icon="mdi-chevron-right" />
        </button>
      </div>
      <v-btn
        variant="outlined"
        prepend-icon="mdi-refresh"
        :loading="ocupado"
        @click="ejecutar(cargar)"
        >Actualizar</v-btn
      >
      <v-btn
        v-if="admin"
        color="#145b98"
        variant="flat"
        prepend-icon="mdi-plus"
        @click="
          nueva = true;
          error = '';
        "
        >Crear orden</v-btn
      >
    </div>
    <v-alert v-if="error && !orden && !nueva" type="error">{{ error }}</v-alert>
    <nav v-if="smAndDown" class="etapas" aria-label="Filtrar por etapa">
      <button :aria-pressed="!etapa" @click="etapa = ''">Todas</button>
      <button
        v-for="[k, n, color] in visibles"
        :key="k"
        :style="{ '--tono': color }"
        :aria-pressed="etapa === k"
        @click="etapa = k"
      >
        {{ n }} · {{ grupos[k].length }}
      </button>
    </nav>
    <div
      v-if="smAndDown && !etapa && visibles.every(([k]) => !grupos[k].length)"
      class="vacio"
    >
      <v-icon size="34" icon="mdi-truck-check-outline" />
      {{ filtro ? "Sin coincidencias" : "No hay traslados para mostrar" }}
    </div>
    <div ref="tablero" class="tablero" @scroll.passive="medir">
      <section
        v-for="[key, titulo, color, icono, subtitulo, vacia] in visibles"
        :key="key"
        v-show="!smAndDown || (etapa ? etapa === key : grupos[key].length)"
        class="columna"
        :style="{ '--tono': color }"
        :aria-label="titulo"
      >
        <header>
          <span class="simbolo"><v-icon :icon="icono" size="21" /></span>
          <div>
            <h3>{{ titulo }}</h3>
            <p>{{ subtitulo }}</p>
          </div>
          <span class="contador">{{ grupos[key].length }}</span>
        </header>
        <div class="filtro-columna" v-if="!smAndDown">
          <label class="buscador">
            <v-icon icon="mdi-magnify" size="20" />
            <input
              type="search"
              v-model="filtros[key]"
              :aria-label="'Buscar en ' + titulo"
              placeholder="Filtrar esta columna..."
            />
          </label>
        </div>
        <div class="lista">
          <div v-if="!grupos[key].length" class="vacio">
            <v-icon
              :icon="
                filtro || (!smAndDown && filtros[key]) ? 'mdi-magnify' : icono
              "
              size="30"
            />
            {{
              filtro || (!smAndDown && filtros[key])
                ? "Sin coincidencias"
                : vacia
            }}
          </div>
          <button
            v-for="o in grupos[key]"
            :key="o.id"
            type="button"
            class="tarjeta"
            @click="ejecutar(() => abrir(o.id))"
          >
            <span class="codigo"
              >TI-{{ o.id }} <span v-if="o.fecha">· GR-{{ o.id }}</span
              ><v-icon size="18" icon="mdi-chevron-right"
            /></span>
            <span class="fecha" :class="{ programada: o.fecha }">
              <v-icon
                size="15"
                :icon="
                  o.fecha ? 'mdi-calendar-clock-outline' : 'mdi-clock-outline'
                "
              />
              {{ fechaTarjeta(o) }}
            </span>
            <span class="ruta">
              <span class="punto"
                ><v-icon icon="mdi-store-outline" size="16" /><span
                  ><small>Origen</small>{{ suc(o.origen) }}</span
                ></span
              >
              <span class="punto"
                ><v-icon icon="mdi-map-marker-outline" size="17" /><span
                  ><small>Destino</small>{{ suc(o.destino) }}</span
                ></span
              >
            </span>
            <span v-if="o.retorno_de" class="retorno"
              ><v-icon icon="mdi-undo" size="15" />Devolución de TI-{{
                o.retorno_de
              }}</span
            >
            <span class="pie">
              <span v-if="conductor(o)" class="persona"
                ><v-icon icon="mdi-account-outline" size="16" />{{
                  conductor(o)
                }}</span
              >
              <span class="estado"
                ><v-icon :icon="icono" size="14" />{{ estadoTarjeta(o) }}</span
              >
            </span>
          </button>
        </div>
      </section>
    </div>
    <v-dialog
      v-model="nueva"
      :fullscreen="smAndDown"
      max-width="850"
      persistent
      scrollable
    >
      <v-card title="Nueva orden de traslado"
        ><v-card-text>
          <div class="barra">
            <label
              >Origen<select
                v-model="origen"
                @change="
                  items = [];
                  resultados = [];
                "
              >
                <option
                  v-for="s in datos.sucursales"
                  :key="s.id"
                  :value="String(s.id)"
                >
                  {{ s.nombre }}
                </option>
              </select></label
            >
            <label
              >Destino<select v-model="destino">
                <option
                  v-for="s in datos.sucursales"
                  :key="s.id"
                  :disabled="String(s.id) === origen"
                  :value="String(s.id)"
                >
                  {{ s.nombre }}
                </option>
              </select></label
            >
          </div>
          <form class="barra" @submit.prevent="buscar">
            <input
              v-model="q"
              placeholder="Nombre, código o serie"
              required
              minlength="2"
            /><v-btn type="submit" :disabled="!origen || ocupado">Buscar</v-btn>
          </form>
          <div class="resultados">
            <article v-for="(x, i) in resultados" :key="i">
              {{ x.codigo }} · {{ x.nombre }}
              <div class="barra">
                <span v-if="x.remision"
                  >{{ x.serie_sistema }} {{ x.serie_fabricante }} ·
                  {{ estados[x.estado] }}</span
                >
                <template v-else
                  ><span>Sin serie · {{ estados[x.estado] }}</span>
                  <input type="number" min="1" v-model.number="x.cantidad"
                /></template>
                Disponible
                {{
                  [0, x.stock_actual, x.stock_consignado, x.stock_reingreso][
                    x.estado
                  ]
                }}
                <v-btn size="small" @click="agregar(x)">Agregar</v-btn>
              </div>
            </article>
          </div>
          <h4>Artículos seleccionados ({{ items.length }})</h4>
          <div v-for="(x, i) in items" :key="i" class="barra">
            {{ x.cantidad }} × {{ x.nombre }} · {{ estados[x.estado] }}
            {{ x.serie_sistema }} {{ x.serie_fabricante
            }}<v-btn size="small" variant="text" @click="items.splice(i, 1)"
              >Quitar</v-btn
            >
          </div> </v-card-text
        ><v-alert v-if="error" type="error">{{ error }}</v-alert
        ><v-card-actions
          ><v-btn
            :disabled="ocupado"
            @click="
              nueva = false;
              error = '';
            "
            >Cancelar</v-btn
          ><v-btn
            color="primary"
            :loading="ocupado"
            :disabled="!items.length || !destino || destino === origen"
            @click="crear"
            >Guardar en espera</v-btn
          ></v-card-actions
        ></v-card
      >
    </v-dialog>

    <v-dialog
      :model-value="!!orden"
      :fullscreen="smAndDown"
      persistent
      max-width="880"
      scrollable
    >
      <v-card v-if="orden" class="ficha">
        <div v-if="progreso" class="subida" role="status" aria-live="polite">
          <strong
            >Guardando {{ progreso.actual }} de {{ progreso.total }} ·
            {{ progreso.porcentaje }}%</strong
          >
          <v-progress-linear
            :model-value="progreso.porcentaje"
            color="teal"
            height="7"
            rounded
            class="my-2"
          />
          <small
            >{{ progreso.guardados }} guardados · {{ progreso.parte }}
            {{ progreso.nombre }}</small
          >
        </div>
        <div v-else-if="aviso" class="subida" role="status">{{ aviso }}</div>
        <div class="barra pa-3">
          <v-btn
            variant="text"
            :disabled="ocupado"
            @click="
              aviso = '';
              orden = undefined;
              error = '';
            "
            >Volver</v-btn
          ><v-btn
            variant="text"
            :loading="ocupado"
            @click="ejecutar(() => abrir(orden!.id))"
            >Actualizar</v-btn
          ><v-btn variant="text" @click="imprimir">Imprimir</v-btn>
        </div>
        <v-card-text>
          <fieldset :disabled="ocupado" :inert="ocupado">
            <div id="impresion-traslado">
              <h2>
                Orden TI-{{ orden.id }}
                <span v-if="orden.fecha">
                  · Guía de remisión GR-{{ orden.id }}</span
                >
              </h2>
              <p>
                {{ suc(orden.origen) }} → {{ suc(orden.destino) }} ·
                {{ fases[orden.fase] }}
              </p>
              <p v-if="orden.retorno_de">
                Devolución de TI-{{ orden.retorno_de }}
              </p>
              <p v-if="orden.fecha">
                Salida {{ orden.fecha }} · Envía {{ orden.emisor }} · Conduce
                {{ orden.driver }} · Recibe {{ orden.receptor }}
              </p>
              <div
                class="acciones barra"
                v-if="admin && orden.fase === 'espera'"
              >
                <label
                  >Fecha<input
                    type="date"
                    v-model="guia.fecha"
                    :min="datos.hoy"
                /></label>
                <label
                  v-for="rol in ['envia', 'conductor', 'recibe']"
                  :key="rol"
                  >{{
                    rol === "envia"
                      ? "Envía"
                      : rol === "recibe"
                        ? "Recibe"
                        : "Conductor"
                  }}
                  <select v-model="guia[rol]">
                    <option
                      v-for="p in personal(
                        rol === 'envia'
                          ? orden.origen
                          : rol === 'recibe'
                            ? orden.destino
                            : undefined,
                      )"
                      :key="p.id"
                      :value="p.id"
                    >
                      {{ p.usuario }}
                    </option>
                  </select></label
                >
                <v-btn
                  color="primary"
                  :disabled="
                    !guia.envia ||
                    !guia.recibe ||
                    !guia.conductor ||
                    !guia.fecha
                  "
                  @click="accion('guia', guia)"
                  >Emitir guía</v-btn
                >
              </div>
              <article v-for="l in orden.lineas" :key="l.id">
                <strong>{{ l.cantidad }} × {{ l.nombre }}</strong> ·
                {{ l.codigo }} · {{ estados[l.estado] }}
                <div v-if="l.remision">Serie {{ l.serie }}</div>
                <p v-if="l.llevar != null">
                  {{ l.llevar ? "Se lleva" : "Se deja" }} {{ l.motivo }}
                </p>
                <p v-if="l.detalle != null">
                  {{
                    l.detalle ? "Entregado con detalles" : "Entregado conforme"
                  }}
                  {{ l.comentario }}
                </p>
                <p v-if="l.devolver != null">
                  {{ l.devolver ? "Devolución" : "Recibido" }} {{ l.revision }}
                </p>
                <div class="barra acciones">
                  <a
                    v-for="f in fotos(l)"
                    :key="f.id"
                    :href="f.url"
                    target="_blank"
                    rel="noopener"
                    ><img v-if="!f.video" :src="f.url" loading="lazy" />{{
                      f.video ? "Video" : f.tipo
                    }}</a
                  >
                </div>
                <div
                  class="acciones barra"
                  v-if="driver && orden.fase === 'guia'"
                >
                  <label
                    class="foto"
                    v-for="tipo in l.remision
                      ? ['serie', 'articulo']
                      : ['articulo']"
                    :key="tipo"
                    >{{ tiene(tipo, l) ? "✓" : "+" }} Foto {{ tipo
                    }}<input
                      hidden
                      type="file"
                      multiple
                      accept="image/*"
                      @change="subir($event, tipo, l)"
                  /></label>
                  <template
                    v-if="
                      tiene('articulo', l) && (!l.remision || tiene('serie', l))
                    "
                  >
                    <input
                      v-model="l.nota"
                      placeholder="Motivo si se deja"
                      maxlength="500"
                    />
                    <v-btn
                      @click="
                        accion('decision', {
                          linea: l.id,
                          llevar: true,
                          comentario: l.nota,
                        })
                      "
                      >Llevar</v-btn
                    >
                    <v-btn
                      :disabled="!l.nota?.trim()"
                      @click="
                        accion('decision', {
                          linea: l.id,
                          llevar: false,
                          comentario: l.nota,
                        })
                      "
                      >Dejar</v-btn
                    ></template
                  >
                </div>
                <div
                  class="acciones barra"
                  v-if="
                    l.llevar &&
                    ((driver && orden.fase === 'destino') ||
                      (receptor && !tiene('selfie')))
                  "
                >
                  <label class="foto"
                    >{{ receptor ? "+ Foto opcional" : "+ Foto o video"
                    }}<input
                      hidden
                      type="file"
                      multiple
                      :accept="receptor ? 'image/*' : 'image/*,video/*'"
                      @change="
                        subir($event, receptor ? 'revision' : 'entrega', l)
                      "
                  /></label>
                  <label
                    ><input type="checkbox" v-model="l.check" />{{
                      receptor ? " Línea revisada" : " Confirmo entrega"
                    }}</label
                  >
                  <label
                    ><input type="checkbox" v-model="l.incidencia" />{{
                      receptor ? " Devolver" : " Con detalles"
                    }}</label
                  >
                  <input
                    v-model="l.nota"
                    placeholder="Comentarios o motivo"
                    maxlength="500"
                  />
                  <v-btn
                    :disabled="
                      !l.check ||
                      (!receptor && !tiene('entrega', l)) ||
                      (l.incidencia && !l.nota?.trim())
                    "
                    @click="
                      accion(receptor ? 'revisar' : 'entregar', {
                        linea: l.id,
                        confirmado: l.check,
                        detalle: !!l.incidencia,
                        devolver: !!l.incidencia,
                        comentario: l.nota,
                      })
                    "
                    >Guardar línea</v-btn
                  >
                </div>
              </article>
              <footer class="firma">
                Envía __________________ Conduce __________________ Recibe
                __________________
              </footer>
            </div>
            <div class="barra">
              <a
                v-for="f in fotos()"
                :key="f.id"
                :href="f.url"
                target="_blank"
                rel="noopener"
                ><img :src="f.url" />{{ f.tipo }}</a
              >
            </div>
            <div class="barra" v-if="driver">
              <v-btn
                v-if="orden.fase === 'guia'"
                :disabled="!completos || orden.fecha > datos.hoy"
                color="primary"
                @click="accion('cargar')"
                >Avanzar a cargar el vehículo</v-btn
              >
              <label class="foto" v-for="tipo in evidencias" :key="tipo"
                >{{ tiene(tipo) ? "✓" : "+" }} Foto {{ tipo
                }}<input
                  hidden
                  type="file"
                  multiple
                  accept="image/*"
                  @change="subir($event, tipo)"
              /></label>
              <v-btn
                v-if="orden.fase === 'cargando'"
                color="primary"
                :disabled="!tiene('carga') || !tiene('tablero')"
                @click="accion('salir')"
                >Salir a ruta</v-btn
              >
              <v-btn
                v-if="orden.fase === 'camino'"
                color="primary"
                :disabled="!tiene('llegada')"
                @click="accion('llegar')"
                >Confirmar llegada</v-btn
              >
            </div>
            <div
              class="barra"
              v-if="receptor || (driver && orden.fase === 'destino')"
            >
              <label
                ><input
                  type="checkbox"
                  v-model="confirmado"
                  :disabled="!guardados"
                />
                {{
                  receptor
                    ? "Confirmo lo recibido y las devoluciones"
                    : "Confirmo las entregas y los detalles registrados"
                }}</label
              >
              <label
                v-if="receptor && confirmado && !tiene('selfie')"
                class="foto"
                >Tomar selfie<input
                  hidden
                  type="file"
                  accept="image/*"
                  capture="user"
                  @change="subir($event, 'selfie')"
              /></label>
              <v-btn
                color="primary"
                :disabled="
                  !confirmado || !guardados || (receptor && !tiene('selfie'))
                "
                @click="
                  accion(receptor ? 'cerrar' : 'finalizar', { confirmado })
                "
                >{{
                  receptor ? "Cerrar recepción" : "Finalizar entrega"
                }}</v-btn
              >
            </div>
            <details>
              <summary>Historial</summary>
              <p v-for="h in orden.historial" :key="h.id">
                {{ new Date(h.creado).toLocaleString() }} · {{ h.accion }} ·
                Usuario {{ h.autor }}
              </p>
            </details>
          </fieldset>
        </v-card-text>
        <v-progress-linear v-if="ocupado" indeterminate /><v-alert
          v-if="error"
          type="error"
          >{{ error }}</v-alert
        >
      </v-card></v-dialog
    >
  </section>
</template>
<style scoped>
.traslados {
  min-width: 0;
  container-type: inline-size;
  padding: 8px 0;
  --linea: #dfe6ee;
  --papel: rgb(var(--v-theme-surface));
  --texto: #263341;
  --gris: #607387;
  --fondo: #f6f7f9;
  color: var(--texto);
}
:global(.v-theme--dark .traslados) {
  --texto: #eef3fa;
  --gris: #b3c3d6;
  --linea: #415062;
  --fondo: #17202c;
}
.herramientas,
.buscador,
.flechas,
.columna header,
.codigo,
.fecha,
.punto,
.pie,
.persona,
.estado,
.retorno {
  display: flex;
  align-items: center;
  gap: 6px;
}
.herramientas {
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.herramientas :deep(.v-btn) {
  font-size: 13px;
  font-weight: 600;
  height: 38px;
}
.buscador {
  background: var(--papel);
  color: var(--gris);
  padding: 0 10px;
  border: 1px solid #adbaca;
  border-radius: 8px;
}
.buscador:focus-within {
  border-color: #195f9d;
  box-shadow: 0 0 0 2px #195f9d20;
}
.traslados .buscador input[type="search"] {
  min-width: 0;
  width: 100%;
  height: 36px;
  font-size: 13px;
  background: transparent;
  border: 0;
  padding: 0;
  outline: none;
  color: var(--texto);
}
.buscador input::placeholder {
  color: var(--gris);
  opacity: 0.85;
}
.general {
  flex: 1 1 240px;
  max-width: 440px;
}
.total,
.contador {
  background: color-mix(in srgb, var(--gris) 12%, var(--papel));
  font-size: 12px;
  font-weight: 700;
  color: var(--gris);
  padding: 4px 9px;
  border-radius: 24px;
}
.total {
  margin-right: auto;
}
.flechas button {
  border: 1px solid var(--linea);
  border-radius: 9px;
  width: 38px;
  height: 38px;
  color: var(--gris);
}
.flechas button:disabled {
  opacity: 0.4;
}
.flechas button:enabled:hover {
  background: var(--fondo);
}
.tablero {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 100%;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: 12px;
  scrollbar-width: thin;
  scrollbar-color: #b9c6d5 transparent;
}
@container (min-width:640px) {
  .tablero {
    grid-auto-columns: calc((100% - 16px) / 2);
  }
}
@container (min-width:960px) {
  .tablero {
    grid-auto-columns: calc((100% - 32px) / 3);
  }
}
@container (min-width:1300px) {
  .tablero {
    grid-auto-columns: calc((100% - 48px) / 4);
  }
}
@container (min-width:1640px) {
  .tablero {
    grid-auto-columns: calc((100% - 64px) / 5);
  }
}
.columna {
  scroll-snap-align: start;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--linea);
  border-top: 3px solid var(--tono);
  background: var(--fondo);
  border-radius: 14px;
  --suave: color-mix(in srgb, var(--tono) 10%, var(--papel));
}
.columna header,
.filtro-columna {
  background: var(--papel);
  border-bottom: 1px solid var(--linea);
}
.columna header {
  gap: 11px;
  padding: 16px;
  min-height: 78px;
}
.simbolo {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: var(--tono);
  background: var(--suave);
  flex: none;
}
.columna h3 {
  font-size: 14px;
  line-height: 1.35;
  font-weight: 700;
}
.columna p {
  font-size: 12px;
  color: var(--gris);
  margin: 3px 0 0;
}
.contador {
  margin-left: auto;
}
.filtro-columna {
  padding: 10px;
}
.lista {
  padding: 11px;
  min-height: 290px;
  max-height: clamp(350px, 58vh, 780px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #b9c6d5 transparent;
}
.vacio {
  display: grid;
  justify-items: center;
  gap: 10px;
  color: var(--gris);
  font-size: 13px;
  padding: 82px 8px;
  font-weight: 600;
}
.vacio .v-icon {
  opacity: 0.5;
}
.tarjeta {
  display: block;
  text-align: left;
  width: 100%;
  border-radius: 10px;
  border: 1px solid var(--linea);
  background: var(--papel);
  padding: 14px;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.4;
}
.tarjeta + .tarjeta {
  margin-top: 10px;
}
.tarjeta:hover,
.tarjeta:focus-visible {
  border-color: var(--tono);
  box-shadow: 0 3px 9px #18385610;
}
.codigo {
  font-size: 14px;
  font-weight: 750;
}
.codigo span,
.codigo .v-icon {
  color: var(--gris);
}
.codigo .v-icon {
  margin-left: auto;
}
.fecha {
  margin-top: 3px;
  color: var(--gris);
  font-size: 11px;
}
.programada {
  color: #146ab4;
  font-weight: 600;
}
.ruta {
  display: grid;
  gap: 9px;
  margin: 14px 0;
}
.punto {
  gap: 9px;
  font-weight: 650;
}
.punto small {
  display: block;
  font-size: 11px;
  font-weight: 400;
  color: var(--gris);
}
.punto .v-icon,
.persona {
  color: var(--gris);
}
.retorno {
  margin-bottom: 10px;
  color: var(--gris);
  font-size: 12px;
}
.pie {
  border-top: 1px solid var(--linea);
  padding-top: 10px;
  flex-wrap: wrap;
  font-size: 12px;
}
.estado {
  margin-left: auto;
  border-radius: 20px;
  background: var(--suave);
  color: color-mix(in srgb, var(--tono) 76%, var(--texto));
  font-weight: 700;
  font-size: 11px;
  padding: 4px 9px;
}
.barra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 10px 0;
}
.barra strong,
.barra h3 {
  margin-right: auto;
}
.foto:hover {
  outline: 2px solid #4583ba;
}
select,
input:not([type="checkbox"], [hidden]),
.foto {
  padding: 8px;
  border: 1px solid #899caf;
  border-radius: 7px;
  max-width: 100%;
  background: rgb(var(--v-theme-surface));
  color: inherit;
}
select {
  display: block;
  appearance: auto;
  min-width: 120px;
}
input[type="number"] {
  width: 82px;
}
article {
  padding: 16px 0;
  border-top: 1px solid #899caf66;
}
.resultados {
  max-height: 265px;
  overflow: auto;
}
.foto,
a {
  cursor: pointer;
  color: #2476b2;
  font-weight: 600;
  font-size: 14px;
}
img {
  display: block;
  width: 82px;
  height: 70px;
  object-fit: cover;
  border-radius: 6px;
}
fieldset {
  border: none;
  min-width: 0;
}
.firma {
  display: none;
}

.subida {
  background: #e1f7f3;
  color: #09564f;
  padding: 12px 20px;
  overflow-wrap: anywhere;
}
.subida small {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ficha article {
  border: 1px solid #8193a633;
  padding: 16px;
  border-radius: 16px;
  margin: 14px 0;
  overflow-wrap: anywhere;
}
.ficha article strong {
  font-size: 16px;
}
.ficha article p {
  margin-top: 6px;
}
.foto {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  background: #e9f4fd;
  color: #11527e;
  border: 1px dashed #79a5c6;
  min-height: 46px;
}
.ficha input[type="checkbox"] {
  width: 21px;
  height: 21px;
  vertical-align: middle;
  accent-color: #076d78;
}
.ficha label {
  padding-block: 9px;
}
.ficha :deep(.v-btn),
.traslados :deep(.v-btn) {
  text-transform: none;
  letter-spacing: 0;
  border-radius: 10px;
}
@media (max-width: 959px) {
  .herramientas {
    gap: 8px;
  }
  .general {
    flex: 1 0 100%;
    max-width: none;
  }
  .traslados .general input[type="search"] {
    height: 42px;
    font-size: 16px;
  }
  .herramientas :deep(.v-btn) {
    padding-inline: 12px;
    height: 44px;
  }
  .total:has(~ .v-btn + .v-btn) {
    display: none;
  }
  .etapas {
    display: flex;
    gap: 8px;
    overflow: auto;
    margin-bottom: 14px;
    scrollbar-width: none;
  }
  .etapas button {
    flex: none;
    min-height: 44px;
    border-radius: 24px;
    padding: 6px 14px;
    font-size: 13px;
    font-weight: 600;
    background: var(--fondo);
    border: 1px solid var(--linea);
  }
  .etapas button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--tono, #145b98) 85%, black);
    color: white;
  }
  .tablero {
    display: block;
    overflow: visible;
  }
  .columna {
    margin-bottom: 14px;
  }
  .lista {
    max-height: none;
    min-height: 0;
    overflow: visible;
  }
  .vacio {
    padding: 40px 8px;
  }
  .tarjeta,
  .codigo {
    font-size: 15px;
  }
  .fecha,
  .punto small,
  .estado {
    font-size: 12px;
  }
  .ficha .barra {
    gap: 8px;
  }
  .ficha :deep(.v-card-text) {
    padding: 12px 14px calc(32px + env(safe-area-inset-bottom)) !important;
  }
  .ficha :deep(.v-btn) {
    min-height: 44px;
    font-size: 13px;
    max-width: 100%;
    height: auto;
    white-space: normal;
    padding: 8px;
  }
  .ficha :deep(.v-btn__content) {
    white-space: normal;
  }
  .ficha h2 {
    font-size: 19px;
    line-height: 1.3;
    margin-bottom: 10px;
  }
  .ficha .acciones input:not([hidden], [type="checkbox"]),
  .ficha select {
    font-size: 16px;
    width: 100%;
    min-height: 46px;
  }
  .ficha .acciones label:not(.foto) {
    width: 100%;
  }
  .ficha .acciones .foto {
    flex: 1;
    justify-content: center;
  }
  .ficha .acciones .v-btn {
    flex: 1;
  }
  .ficha .barra.pa-3 {
    justify-content: space-between;
    margin: 0;
    box-shadow: 0 2px 10px #1231;
  }
  .ficha .barra.pa-3 :deep(.v-btn) {
    min-width: 0;
  }
  .ficha {
    padding-top: env(safe-area-inset-top);
  }
}
</style>
