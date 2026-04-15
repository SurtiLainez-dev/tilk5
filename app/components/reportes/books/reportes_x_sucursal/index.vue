<template>
  <section class="pdf-root">
    <Cover :title="titulo" />
    <Objetivos :data="comparacionesSinData"/>
    <Resumen :datasets="datasets" :comparaciones="comparaciones" />
    <Datos :datasets="datasetsPdf"/>
  </section>
</template>


<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import {useLoginAuthUser} from "@/composables/login/useLoginAuthUser";
import Cover from "@/components/reportes/books/reportes_x_sucursal/cover.vue";
import Objetivos from "@/components/reportes/books/reportes_x_sucursal/Objetivos.vue";
import Resumen from "@/components/reportes/books/reportes_x_sucursal/Resumen.vue";
import Datos from "@/components/reportes/books/reportes_x_sucursal/Datos.vue"

const { $api } = useNuxtApp()
const {saveToken} = useLoginAuthUser()
const route = useRoute();

const titulo = computed(() => {
  return String(route.query.titulo ?? "Reporte de Ventas").trim()
});
const auth = computed(() => {
  return String(route.query.auth ?? "");
});

const api_base = computed(() => {
  return String(route.query.api_base ?? $api.defaults.baseURL);
});

type Comp = {
  tabId: string;
  fi: string;
  ff: string;
  sucursal: string,
  sucursal_id: number;
  abreviatura: string
};

const comparacionesSinData = computed(() => {
  return comparaciones.value.map(c => ({
    tabId: c.tabId,
    fi: c.fi,
    ff: c.ff,
    sucursal_id: c.sucursal_id,
    sucursal: c.sucursal,
    abreviatura: c.abreviatura
  }));
});

function asStringArray(v: any): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x));
  if (v == null) return [];
  return [String(v)];
}

const comparaciones = computed<Comp[]>(() => {
  const packs = asStringArray(route.query.c)
      .map((x) => x.trim())
      .filter(Boolean);

  const out: Comp[] = [];

  for (const p of packs) {
    const [tabId, fi, ff, sucursal_id, sucursal, abreviatura] = p.split("|").map((x) => x.trim());
    if (!tabId || !fi || !ff || !sucursal_id || !sucursal || !abreviatura) continue;

    out.push({
      tabId,
      fi: fi.slice(0, 10),
      ff: ff.slice(0, 10),
      sucursal_id: Number(sucursal_id),
      sucursal: sucursal,
      abreviatura: abreviatura
    });
  }

  return out;
});

const loading = ref(false);
const loadError = ref("");

/**
 * ✅ datasets locales por tabId
 * Ej: datasets["reporte-ventas-global-..."] = [...]
 */
const datasets = ref<Record<string, any[]>>({});

async function cargarTodo() {
  if (!comparaciones.value.length) return;

  loading.value = true;
  loadError.value = "";

  try {
    for (const c of comparaciones.value) {
      // tu API: reportes/ventas/global/fecha_inicio=...&fecha_final=...&sucursal=...&colaborador=...
      const endpoint =
          `reportes/ventas/global/` +
          `fecha_inicio=${encodeURIComponent(c.fi)}` +
          `&fecha_final=${encodeURIComponent(c.ff)}` +
          `&sucursal=${encodeURIComponent(String(c.sucursal_id))}` +
          `&colaborador=${encodeURIComponent(String(null))}`;

      const res: any = await $fetch(endpoint, {
        baseURL: api_base.value,
        headers: auth.value
            ? { Authorization: `Bearer ${auth.value}` }
            : undefined,
      });

      // Ajusta el "arr" según cómo responde tu API
      // Muchos backends devuelven { data: [...] } o { data: { data: [...] } }
      const arr =
          Array.isArray(res) ? res :
              Array.isArray(res?.data) ? res.data :
                  Array.isArray(res?.data?.data) ? res.data.data :
                      [];

      // ✅ guardar en un mapa por tabId (útil para render)
      datasets.value[c.tabId] = arr;

      // ✅ guardar también directo "en la comparación" (si quieres imprimirlo)
      // OJO: comparaciones.value es computed; NO se debe mutar.
      // Mejor construimos reportes computed usando datasets (abajo)
    }
  } catch (e: any) {
    loadError.value = e?.message || "Error cargando datos del PDF";
  } finally {
    loading.value = false;
  }
}


/**
 * ✅ Esto es lo que imprimirás en <pre>
 */
const reportes = computed(() => {
  return comparaciones.value.map((c) => ({
    ...c,
    data: datasets.value[c.tabId] ?? [],
    totalRows: (datasets.value[c.tabId] ?? []).length,
  }));
});

type DataPack = {
  tabId: string
  fi: string
  ff: string
  sucursal_id: number
  sucursal: string
  abreviatura?: string
  ventas: any[]   // ← aquí va tu arr del API
}

const datasetsPdf = computed(() => {
  return comparaciones.value.map(c => ({
    ...c,
    ventas: datasets.value[c.tabId] ?? []
  }))
})


onMounted(async () => {
  await cargarTodo();
  (window as any).__PDF_READY__ = true;
});
</script>



<!--break-after: page;-->
<style >
.pdf-root {
  background: #fff;
  display:block;
}
</style>
