<template>
  <div class="pv-shell">
    <!-- TOP BAR -->
    <div class="pv-topbar">
      <div class="pv-left">
        <v-btn
            icon
            variant="text"
            class="pv-iconbtn"
            :disabled="loading"
            @click="toggleThumbs"
        >
          <v-icon class="pv-ic">
            {{ showThumbs ? "mdi-view-agenda-outline" : "mdi-view-grid-outline" }}
          </v-icon>
          <v-tooltip activator="parent" location="bottom">
            {{ showThumbs ? "Ocultar miniaturas" : "Mostrar miniaturas" }}
          </v-tooltip>
        </v-btn>

        <div class="pv-title">
          <div class="pv-title-main text-truncate">{{ title || "Documento" }}</div>
          <div class="pv-title-sub text-truncate">
            {{ loading ? "Cargando…" : (totalPages ? `${totalPages} página(s)` : "—") }}
          </div>
        </div>
      </div>

      <div class="pv-right">
        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="scrollPrev">
          <v-icon class="pv-ic">mdi-chevron-left</v-icon>
          <v-tooltip activator="parent" location="bottom">Anterior</v-tooltip>
        </v-btn>

        <div class="pv-pill">
          <span class="pv-pill-txt">{{ currentPage }}</span>
          <span class="pv-pill-sep">/</span>
          <span class="pv-pill-txt">{{ totalPages || "—" }}</span>
        </div>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="scrollNext">
          <v-icon class="pv-ic">mdi-chevron-right</v-icon>
          <v-tooltip activator="parent" location="bottom">Siguiente</v-tooltip>
        </v-btn>

        <div class="pv-divider"></div>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="zoomOut">
          <v-icon class="pv-ic">mdi-magnify-minus-outline</v-icon>
          <v-tooltip activator="parent" location="bottom">Zoom -</v-tooltip>
        </v-btn>

        <div class="pv-pill pv-pill--w">
          <span class="pv-pill-txt">{{ Math.round(scale * 100) }}%</span>
        </div>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="zoomIn">
          <v-icon class="pv-ic">mdi-magnify-plus-outline</v-icon>
          <v-tooltip activator="parent" location="bottom">Zoom +</v-tooltip>
        </v-btn>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="fitWidth">
          <v-icon class="pv-ic">mdi-arrow-expand-horizontal</v-icon>
          <v-tooltip activator="parent" location="bottom">Ajustar ancho</v-tooltip>
        </v-btn>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="fitPage">
          <v-icon class="pv-ic">mdi-fit-to-page-outline</v-icon>
          <v-tooltip activator="parent" location="bottom">Ajustar página</v-tooltip>
        </v-btn>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="rotate">
          <v-icon class="pv-ic">mdi-rotate-right</v-icon>
          <v-tooltip activator="parent" location="bottom">Rotar</v-tooltip>
        </v-btn>

        <v-btn icon variant="text" class="pv-iconbtn" :disabled="!safeUrl" @click="download">
          <v-icon class="pv-ic">mdi-download</v-icon>
          <v-tooltip activator="parent" location="bottom">Descargar</v-tooltip>
        </v-btn>

        <v-btn icon variant="text" class="pv-iconbtn" @click="toggleFullscreen">
          <v-icon class="pv-ic">{{ isFullscreen ? "mdi-fullscreen-exit" : "mdi-fullscreen" }}</v-icon>
          <v-tooltip activator="parent" location="bottom">
            {{ isFullscreen ? "Salir de pantalla completa" : "Pantalla completa" }}
          </v-tooltip>
        </v-btn>
      </div>
    </div>

    <!-- BODY -->
    <div class="pv-body" ref="rootRef">
      <!-- LEFT THUMBS -->
      <div v-if="showThumbs" class="pv-thumbs">
        <div class="pv-thumbs-inner">
          <div v-if="loading" class="pv-thumbs-loading">
            <v-progress-circular indeterminate size="22" />
            <div class="text-caption text-medium-emphasis mt-2">Generando miniaturas…</div>
          </div>

          <div
              v-for="p in totalPages"
              :key="p"
              class="pv-thumb"
              :class="p === currentPage ? 'pv-thumb--active' : ''"
              @click="scrollToPage(p)"
          >
            <canvas :ref="(el) => setThumbCanvas(p, el as HTMLCanvasElement | null)" class="pv-thumb-canvas"></canvas>
            <div class="pv-thumb-meta">
              <div class="pv-thumb-num">{{ p }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- MAIN VIEW -->
      <div class="pv-view">
        <div v-if="error" class="pv-empty">
          <v-icon size="44" class="mb-2">mdi-file-alert-outline</v-icon>
          <div class="text-subtitle-2 font-weight-bold">No se pudo cargar el PDF</div>
          <div class="text-caption text-medium-emphasis">{{ error }}</div>
          <div class="mt-4">
            <v-btn color="primary" variant="tonal" rounded="lg" class="text-none" @click="loadPdf">
              Reintentar
            </v-btn>
          </div>
        </div>

        <div v-else class="pv-stage" ref="stageRef">
          <div v-if="loading" class="pv-loading">
            <v-progress-circular indeterminate size="34" />
            <div class="text-caption text-medium-emphasis mt-2">Cargando PDF…</div>
          </div>

          <!-- ✅ CONTINUO: TODAS LAS PÁGINAS EN SCROLL -->
          <div class="pv-scroll" ref="scrollRef">
            <div class="pv-pages">
              <div
                  v-for="p in totalPages"
                  :key="p"
                  class="pv-pagewrap"
                  :data-page="p"
                  :ref="(el) => setPageWrap(p, el as HTMLElement | null)"
              >
                <div class="pv-paper">
                  <canvas
                      class="pv-canvas"
                      :ref="(el) => setMainCanvas(p, el as HTMLCanvasElement | null)"
                  ></canvas>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- BOTTOM BAR -->
        <div class="pv-bottombar">
          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="scrollPrev">
            <v-icon class="pv-ic">mdi-chevron-left</v-icon>
          </v-btn>

          <div class="pv-bottom-page">
            <span class="pv-bottom-txt">Página</span>
            <input
                class="pv-page-input"
                type="number"
                :min="1"
                :max="totalPages || 1"
                :value="currentPage"
                :disabled="loading || !totalPages"
                @change="onPageInput"
            />
            <span class="pv-bottom-txt">de {{ totalPages || "—" }}</span>
          </div>

          <div class="pv-bottom-spacer"></div>

          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="zoomOut">
            <v-icon class="pv-ic">mdi-magnify-minus-outline</v-icon>
          </v-btn>

          <div class="pv-pill pv-pill--w">
            <span class="pv-pill-txt">{{ Math.round(scale * 100) }}%</span>
          </div>

          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="zoomIn">
            <v-icon class="pv-ic">mdi-magnify-plus-outline</v-icon>
          </v-btn>

          <div class="pv-divider"></div>

          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="fitWidth">
            <v-icon class="pv-ic">mdi-arrow-expand-horizontal</v-icon>
          </v-btn>
          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="fitPage">
            <v-icon class="pv-ic">mdi-fit-to-page-outline</v-icon>
          </v-btn>
          <v-btn icon variant="text" class="pv-iconbtn" :disabled="loading" @click="rotate">
            <v-icon class="pv-ic">mdi-rotate-right</v-icon>
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = pdfWorker;

const props = defineProps<{
  url: string;
  title?: string;
  initialPage?: number;
  initialScale?: number;
  thumbs?: boolean;
}>();

const safeUrl = computed(() => (props.url || "").trim());
const title = computed(() => (props.title || "").trim());

const rootRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const scrollRef = ref<HTMLElement | null>(null);

const loading = ref(false);
const error = ref<string | null>(null);

const totalPages = ref<number>(0);
const scale = ref<number>(props.initialScale ?? 1.1);
const rotation = ref<number>(0);

const showThumbs = ref<boolean>(props.thumbs ?? true);
const isFullscreen = ref(false);

const currentPage = ref<number>(props.initialPage ?? 1);

// refs por página
const mainCanvases = new Map<number, HTMLCanvasElement>();
const pageWraps = new Map<number, HTMLElement>();
const thumbCanvases = new Map<number, HTMLCanvasElement>();

// cache de render para no re-renderizar si ya está pintado con el mismo zoom/rot
const renderedKey = new Map<number, string>();

let pdfDoc: any = null;
let loadingTask: any = null;
let io: IntersectionObserver | null = null;

// cola simple para no renderizar 20 a la vez
let rendering = false;
const renderQueue: number[] = [];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function setMainCanvas(p: number, el: HTMLCanvasElement | null) {
  if (!el) return mainCanvases.delete(p);
  mainCanvases.set(p, el);
}

function setPageWrap(p: number, el: HTMLElement | null) {
  if (!el) return pageWraps.delete(p);
  pageWraps.set(p, el);
}

function setThumbCanvas(p: number, el: HTMLCanvasElement | null) {
  if (!el) return thumbCanvases.delete(p);
  thumbCanvases.set(p, el);
}

async function cancelTasks() {
  try { if (loadingTask?.destroy) await loadingTask.destroy(); } catch {}
  loadingTask = null;
  pdfDoc = null;

  io?.disconnect();
  io = null;

  renderQueue.length = 0;
  renderedKey.clear();
}

async function loadPdf() {
  error.value = null;

  if (!safeUrl.value) {
    error.value = "URL vacía.";
    return;
  }

  loading.value = true;
  await cancelTasks();

  try {
    loadingTask = (pdfjsLib as any).getDocument({
      url: safeUrl.value,
      withCredentials: false,
    });

    pdfDoc = await loadingTask.promise;

    totalPages.value = pdfDoc?.numPages || 0;
    currentPage.value = clamp(currentPage.value || 1, 1, totalPages.value || 1);

    await nextTick();
    setupIntersection();
    // pinta la página inicial (y un par alrededor)
    enqueueRender(currentPage.value);
    enqueueRender(currentPage.value + 1);
    enqueueRender(currentPage.value - 1);
    pumpQueue();

    // thumbs (si están visibles) de forma ligera
    await renderThumbsLight();
    await nextTick();
    scrollToPage(currentPage.value, false);
  } catch (e: any) {
    error.value = e?.message ? String(e.message) : "Error desconocido cargando el PDF.";
  } finally {
    loading.value = false;
  }
}

function setupIntersection() {
  if (!scrollRef.value) return;

  io?.disconnect();

  io = new IntersectionObserver(
      (entries) => {
        // actualizar currentPage según la página más visible
        let bestPage = currentPage.value;
        let bestRatio = 0;

        for (const e of entries) {
          const el = e.target as HTMLElement;
          const p = Number(el.dataset.page || 0);

          if (e.isIntersecting) {
            enqueueRender(p);
            // ratio para detectar página actual
            if (e.intersectionRatio > bestRatio) {
              bestRatio = e.intersectionRatio;
              bestPage = p;
            }
          }
        }

        if (bestRatio > 0) currentPage.value = bestPage;
        pumpQueue();
      },
      {
        root: scrollRef.value,
        threshold: [0.15, 0.35, 0.55, 0.75],
        rootMargin: "600px 0px 900px 0px", // pre-render antes de llegar
      }
  );

  for (let p = 1; p <= totalPages.value; p++) {
    const el = pageWraps.get(p);
    if (el) io.observe(el);
  }
}

function enqueueRender(p: number) {
  if (!pdfDoc) return;
  if (p < 1 || p > totalPages.value) return;
  if (renderQueue.includes(p)) return;

  // si ya está renderizado con el mismo zoom/rot, no lo metas
  const key = `${scale.value.toFixed(2)}|${rotation.value}`;
  if (renderedKey.get(p) === key) return;

  renderQueue.push(p);
}

async function pumpQueue() {
  if (rendering) return;
  if (!pdfDoc) return;

  rendering = true;
  try {
    while (renderQueue.length) {
      const pNum = renderQueue.shift()!;
      await renderPageToCanvas(pNum);
    }
  } finally {
    rendering = false;
  }
}

async function renderPageToCanvas(pNum: number) {
  if (!pdfDoc) return;

  const canvas = mainCanvases.get(pNum);
  if (!canvas) return;

  const key = `${scale.value.toFixed(2)}|${rotation.value}`;
  if (renderedKey.get(pNum) === key) return;

  const page = await pdfDoc.getPage(pNum);
  const viewport = page.getViewport({ scale: scale.value, rotation: rotation.value });

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // calidad (retina)
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewport.width, viewport.height);

  const task = page.render({ canvasContext: ctx, viewport });
  await task.promise;

  renderedKey.set(pNum, key);
}

async function renderThumbsLight() {
  if (!pdfDoc) return;
  if (!showThumbs.value) return;

  // pinta solo algunas thumbs cerca de la página actual para no morir
  const around = [currentPage.value - 2, currentPage.value - 1, currentPage.value, currentPage.value + 1, currentPage.value + 2]
      .filter((x) => x >= 1 && x <= totalPages.value);

  for (const pNum of around) {
    const c = thumbCanvases.get(pNum);
    if (!c) continue;

    try {
      const p = await pdfDoc.getPage(pNum);
      const viewport = p.getViewport({ scale: 0.18, rotation: rotation.value });
      const ctx = c.getContext("2d");
      if (!ctx) continue;

      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      c.width = Math.floor(viewport.width * dpr);
      c.height = Math.floor(viewport.height * dpr);
      c.style.width = `${Math.floor(viewport.width)}px`;
      c.style.height = `${Math.floor(viewport.height)}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewport.width, viewport.height);

      const t = p.render({ canvasContext: ctx, viewport });
      await t.promise;
    } catch {}
  }
}

function scrollToPage(pNum: number, smooth = true) {
  const el = pageWraps.get(pNum);
  const sc = scrollRef.value;
  if (!el || !sc) return;

  // scroll dentro del contenedor
  const top = el.offsetTop - 12;
  sc.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
}

function scrollNext() {
  const n = clamp(currentPage.value + 1, 1, totalPages.value || 1);
  scrollToPage(n);
}
function scrollPrev() {
  const n = clamp(currentPage.value - 1, 1, totalPages.value || 1);
  scrollToPage(n);
}

function zoomIn() {
  scale.value = clamp(scale.value + 0.1, 0.5, 3);
}
function zoomOut() {
  scale.value = clamp(scale.value - 0.1, 0.5, 3);
}
function rotate() {
  rotation.value = (rotation.value + 90) % 360;
}

async function fitWidth() {
  if (!pdfDoc || !scrollRef.value) return;

  const p = await pdfDoc.getPage(currentPage.value);
  const base = p.getViewport({ scale: 1, rotation: rotation.value });

  const wrapW = scrollRef.value.clientWidth || 0;
  if (!wrapW) return;

  const padding = 64; // scroll padding + margen
  const target = (wrapW - padding) / base.width;
  scale.value = clamp(target, 0.5, 3);
}

async function fitPage() {
  if (!pdfDoc || !scrollRef.value) return;

  const p = await pdfDoc.getPage(currentPage.value);
  const base = p.getViewport({ scale: 1, rotation: rotation.value });

  const wrapW = scrollRef.value.clientWidth || 0;
  const wrapH = scrollRef.value.clientHeight || 0;
  if (!wrapW || !wrapH) return;

  const padding = 90;
  const byW = (wrapW - padding) / base.width;
  const byH = (wrapH - padding) / base.height;
  scale.value = clamp(Math.min(byW, byH), 0.5, 3);
}

function toggleThumbs() {
  showThumbs.value = !showThumbs.value;
  nextTick(() => fitWidth());
}

function download() {
  if (!safeUrl.value) return;
  window.open(safeUrl.value, "_blank");
}

function onPageInput(e: Event) {
  const v = Number((e.target as HTMLInputElement).value);
  if (!totalPages.value) return;
  const p = clamp(isNaN(v) ? 1 : v, 1, totalPages.value);
  scrollToPage(p);
}

async function toggleFullscreen() {
  const el = rootRef.value;
  if (!el) return;

  try {
    if (!document.fullscreenElement) {
      await el.requestFullscreen();
      isFullscreen.value = true;
    } else {
      await document.exitFullscreen();
      isFullscreen.value = false;
    }
  } catch {}
}

// cuando cambia zoom/rot: marca “no renderizado” y re-render lazy
watch([scale, rotation], async () => {
  if (!pdfDoc) return;
  renderedKey.clear();
  // renderiza lo visible pronto
  enqueueRender(currentPage.value);
  enqueueRender(currentPage.value + 1);
  enqueueRender(currentPage.value - 1);
  pumpQueue();

  await renderThumbsLight();
});

watch(
    () => showThumbs.value,
    async () => {
      if (!pdfDoc) return;
      await nextTick();
      await renderThumbsLight();
    }
);

watch(
    () => safeUrl.value,
    async () => {
      currentPage.value = props.initialPage ?? 1;
      scale.value = props.initialScale ?? 1.1;
      rotation.value = 0;
      await loadPdf();
    }
);

onMounted(loadPdf);

onBeforeUnmount(async () => {
  await cancelTasks();
});
</script>

<style scoped>
/* Fondo general */
.pv-shell{
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,.10);
  background: #e6ebf2;
}

/* TOP BAR */
.pv-topbar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding: 10px 12px;
  background: #1f2937;
  border-bottom: 1px solid rgba(255,255,255,.08);
  color: #fff;
}

.pv-left{ display:flex; align-items:center; gap:10px; min-width: 0; }
.pv-right{ display:flex; align-items:center; gap:6px; flex-wrap: wrap; justify-content: flex-end; }

.pv-title{ min-width: 0; }
.pv-title-main{ font-weight: 900; font-size: 13px; color: #fff; }
.pv-title-sub{ font-size: 11px; color: rgba(255,255,255,.72); }

.pv-iconbtn{ border-radius: 10px; color: #fff !important; }
.pv-iconbtn:hover{ background: rgba(255,255,255,.10); }
.pv-ic{ color: #fff !important; }

.pv-pill{
  display:flex;
  align-items:center;
  gap:6px;
  padding: 6px 10px;
  border-radius: 10px;
  background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.12);
  font-weight: 900;
  font-size: 12px;
  color: #fff;
}
.pv-pill--w{ min-width: 72px; justify-content:center; }
.pv-pill-sep{ opacity: .6; }
.pv-pill-txt{ color: #fff; }

.pv-divider{
  width: 1px;
  height: 22px;
  background: rgba(255,255,255,.18);
  margin: 0 6px;
}

/* BODY */
.pv-body{
  display:flex;
  min-height: 72vh;
  background: #e6ebf2;
}

/* thumbs */
.pv-thumbs{
  width: 210px;
  border-right: 1px solid rgba(0,0,0,.08);
  background: #f4f7fb;
}
.pv-thumbs-inner{
  height: 100%;
  overflow: auto;
  padding: 12px;
  display:flex;
  flex-direction: column;
  gap: 10px;
}
.pv-thumbs-loading{
  padding: 16px;
  border-radius: 12px;
  background: rgba(0,0,0,.04);
  display:flex;
  flex-direction: column;
  align-items:center;
  justify-content:center;
}
.pv-thumb{
  cursor:pointer;
  border-radius: 12px;
  padding: 10px;
  background: #fff;
  border: 1px solid rgba(0,0,0,.10);
  box-shadow: 0 8px 20px rgba(0,0,0,.06);
  transition: .12s ease;
}
.pv-thumb:hover{ transform: translateY(-1px); }
.pv-thumb--active{
  border-color: rgba(25,118,210,.65);
  box-shadow: 0 10px 24px rgba(25,118,210,.10);
}
.pv-thumb-canvas{
  display:block;
  margin: 0 auto;
  border-radius: 10px;
  background:#fff;
}
.pv-thumb-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-top: 8px;
}
.pv-thumb-num{ font-weight: 900; font-size: 12px; opacity: .75; }

/* ✅ clave flex overflow */
.pv-view{
  flex: 1;
  display:flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.pv-stage{
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 14px;
  background: #e6ebf2;
  overflow: hidden;
}

/* ✅ scroll continuo */
.pv-scroll{
  width: 100%;
  height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 18px;
}

/* contenedor de páginas */
.pv-pages{
  display:flex;
  flex-direction: column;
  gap: 18px;                 /* espacio entre páginas */
  align-items: center;        /* centra horizontal */
}

/* wrapper por página (para observar / scrollTo) */
.pv-pagewrap{
  width: fit-content;
}

/* “papel” */
.pv-paper{
  display:inline-flex;
  align-items:flex-start;
  justify-content:center;
}

/* canvas */
.pv-canvas{
  display:block;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 14px 34px rgba(0,0,0,.16);
  border: 1px solid rgba(0,0,0,.10);
}

/* loading overlay */
.pv-loading{
  position:absolute;
  inset: 0;
  display:flex;
  flex-direction: column;
  align-items:center;
  justify-content:center;
  gap: 6px;
  background: rgba(230,235,242,.72);
  z-index: 2;
}

.pv-empty{
  flex:1;
  display:flex;
  flex-direction: column;
  align-items:center;
  justify-content:center;
  padding: 28px;
  text-align:center;
}

/* bottom bar */
.pv-bottombar{
  display:flex;
  align-items:center;
  gap: 8px;
  padding: 10px 12px;
  background: #111827;
  border-top: 1px solid rgba(255,255,255,.08);
  color: #fff;
}

.pv-bottom-page{
  display:flex;
  align-items:center;
  gap: 8px;
  font-size: 12px;
}
.pv-bottom-txt{ color: rgba(255,255,255,.82); }

.pv-page-input{
  width: 76px;
  padding: 6px 8px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,.16);
  background: rgba(255,255,255,.10);
  color: #fff;
  font-weight: 900;
  outline: none;
}
.pv-page-input::placeholder{ color: rgba(255,255,255,.55); }
.pv-page-input:disabled{ opacity: .6; }
.pv-bottom-spacer{ flex:1; }

/* scrollbar */
.pv-scroll::-webkit-scrollbar{ width: 10px; height: 10px; }
.pv-scroll::-webkit-scrollbar-thumb{ background: rgba(17,24,39,.35); border-radius: 10px; }
.pv-scroll::-webkit-scrollbar-track{ background: rgba(17,24,39,.08); border-radius: 10px; }
</style>
