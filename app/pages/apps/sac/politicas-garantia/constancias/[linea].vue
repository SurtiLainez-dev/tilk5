<script setup lang="ts">
import { etiquetasGarantia, errorPolitica, usePoliticasGarantia, type BloqueGarantia, type TipoBloque } from '~/composables/sac/usePoliticasGarantia'
interface Constancia {
  nombre: string; numero: number; cod: string; meses: number; fecha_venta: string; vence: string;
  contacto: string; email: string; telefono: string; pdf_proveedor: string | null;
  firmada_url: string | null; firmada_fecha: string | null;
  contenido: BloqueGarantia[];
  datos: { cliente: string; articulo: string; serie: string | null; venta: string; cantidad: number; proveedor: string };
}
definePageMeta({ layout: false, key: route => route.path })
useHead({ title: 'Constancia de garantía' })
const route = useRoute()
const api = usePoliticasGarantia()
const item = ref<Constancia>()
const error = ref('')
const cargando = ref(true)
const enviando = ref(false)
const errorFirma = ref('')
const archivoFirmado = ref<File>()
const fechaFirma = ref(new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Tegucigalpa' }).format(new Date()))
const tipos = Object.keys(etiquetasGarantia) as TipoBloque[]
onMounted(async () => {
  try { item.value = (await api.get<{ data: Constancia }>('/lineas/' + encodeURIComponent(String(route.params.linea)) + '/constancia')).data }
  catch (causa) { error.value = errorPolitica(causa) }
  finally { cargando.value = false }
})
function imprimir() { window.print() }
async function registrarFirma() {
  if (!archivoFirmado.value || !fechaFirma.value || enviando.value) return
  enviando.value = true
  errorFirma.value = ''
  const form = new FormData()
  form.append('archivo', archivoFirmado.value)
  form.append('fecha', fechaFirma.value)
  try {
    item.value = (await api.subir<{ data: Constancia }>('/lineas/' + encodeURIComponent(String(route.params.linea)) + '/constancia-firmada', form)).data
  } catch (causa) { errorFirma.value = errorPolitica(causa) }
  finally { enviando.value = false }
}
</script>

<template>
  <div>
    <p v-if="cargando" role="status">Cargando constancia…</p>
    <v-alert v-else-if="error" type="error">{{ error }}</v-alert>
    <template v-else-if="item">
      <div class="constancia-acciones d-flex flex-wrap align-center ga-2 mb-4">
        <v-btn prepend-icon="mdi-printer" color="primary" @click="imprimir">Imprimir</v-btn>
        <p class="text-body-2">Contacto actual · {{ item.contacto }} · {{ item.telefono }} · {{ item.email }}</p>
        <v-btn v-if="item.pdf_proveedor?.startsWith('https://')" :href="item.pdf_proveedor" target="_blank" rel="noopener" variant="outlined">PDF del proveedor</v-btn>
      </div>
      <div class="constancia-acciones mb-4">
        <v-btn v-if="item.firmada_url" :href="item.firmada_url" target="_blank" rel="noopener" variant="outlined" prepend-icon="mdi-file-pdf-box">Ver copia firmada · {{ item.firmada_fecha }}</v-btn>
        <form v-else class="d-flex flex-wrap align-center ga-3" @submit.prevent="registrarFirma">
          <label>Fecha de firma <input v-model="fechaFirma" type="date" required :min="item.fecha_venta"></label>
          <label>PDF firmado <input type="file" accept="application/pdf" @change="archivoFirmado = ($event.target as HTMLInputElement).files?.[0]"></label>
          <v-btn type="submit" variant="outlined" :disabled="!archivoFirmado || !fechaFirma" :loading="enviando">Guardar copia firmada</v-btn>
        </form>
        <v-alert v-if="errorFirma" type="error" variant="tonal" class="mt-2">{{ errorFirma }}</v-alert>
      </div>
      <article class="constancia-hoja">
        <header>
          <p class="constancia-marca">SURTIDORA LAÍNEZ</p>
          <h1>Constancia de garantía</h1>
          <p>{{ item.nombre }} · {{ item.cod }} · Versión {{ item.numero }}</p>
        </header>
        <dl class="constancia-datos">
          <div><dt>Cliente</dt><dd>{{ item.datos.cliente }}</dd></div>
          <div><dt>Venta</dt><dd>{{ item.datos.venta }}</dd></div>
          <div><dt>Artículo</dt><dd>{{ item.datos.articulo }} ({{ item.datos.cantidad }})</dd></div>
          <div v-if="item.datos.serie"><dt>Serie del fabricante</dt><dd>{{ item.datos.serie }}</dd></div>
          <div><dt>Fecha de compra</dt><dd>{{ item.fecha_venta }}</dd></div>
          <div><dt>Vigencia</dt><dd>{{ item.meses }} meses · vence {{ item.vence }}</dd></div>
        </dl>
        <template v-for="tipo in tipos" :key="tipo">
          <section v-if="item.contenido.some(b => b.tipo === tipo)" class="constancia-seccion">
            <h2>{{ etiquetasGarantia[tipo] }}</h2>
            <ol>
              <li v-for="(bloque, i) in item.contenido.filter(b => b.tipo === tipo)" :key="i">
                {{ bloque.texto }}
                <div v-if="bloque.archivos?.length" class="constancia-fotos">
                  <img v-for="imagen in bloque.archivos" :key="imagen.key" :src="imagen.url" :alt="'Ejemplo de ' + etiquetasGarantia[tipo]">
                </div>
              </li>
            </ol>
          </section>
        </template>
        <footer class="constancia-firma">
          <p>Recibí una copia de estas condiciones de garantía.</p>
          <div>Firma del cliente _____________________________</div>
          <div>Fecha __________________</div>
        </footer>
      </article>
    </template>
  </div>
</template>

<style scoped>
.constancia-hoja { max-width: 800px; margin:auto; padding: clamp(18px,5vw,36px); color:#15191e; background:white; border:1px solid #dedfe0; }
.constancia-hoja header { border-bottom:2px solid #234471; padding-bottom:12px; }
.constancia-marca { font-weight:700; color:#234471; }
.constancia-datos { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr)); gap:10px; margin:16px 0; }
.constancia-datos dt { font-weight:700; font-size:.85rem; }
.constancia-datos dd { margin:0; overflow-wrap:anywhere; }
.constancia-seccion { margin:14px 0; }
.constancia-seccion h2 { font-size:1.1rem; break-after:avoid; }
.constancia-seccion ol { padding-inline-start:20px; }
.constancia-seccion li { white-space:pre-wrap; overflow-wrap:anywhere; break-inside:avoid; }
.constancia-fotos { display:flex; flex-wrap:wrap; gap:6px; margin:6px 0; }
.constancia-fotos img { width:100px; height:75px; object-fit:contain; }
.constancia-firma { margin-top:24px; display:grid; gap:10px; break-inside:avoid; }
@media print {
  :global(body *) { visibility:hidden !important; }
  .constancia-hoja, .constancia-hoja :deep(*) { visibility:visible !important; }
  .constancia-hoja { position:absolute; inset:0 auto auto 0; width:100%; max-width:none; padding:0; margin:0; border:0; }
  .constancia-acciones { display:none !important; }
}
</style>
