
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QRCode from 'qrcode'
import { useInventarioDetalle } from '~/composables/useInventarioDetalle'
import {
  prepararEtiquetaArticulo,
  formatoPrecioEtiqueta,
  type TamanoEtiqueta
} from '~/composables/inventario/useEtiquetaArticulo'

definePageMeta({
  layout: false
})

const route = useRoute()
const router = useRouter()

const {
  detalle,
  cargando,
  error,
  cargarDetalle
} = useInventarioDetalle()

const slug = computed(() => String(route.params.slug || ''))

function validarTamano(valor: unknown): TamanoEtiqueta {
  return valor === '4x6' || valor === 'carta' || valor === 'media'
      ? valor
      : 'media'
}

const tamano = ref<TamanoEtiqueta>(validarTamano(route.query.tamano))
const qr = ref('')
const errorQR = ref('')
const imprimiendo = ref(false)

const etiqueta = computed(() => {
  if (!detalle.value) return null

  return prepararEtiquetaArticulo(
      detalle.value as Record<string, any>,
      slug.value
  )
})

const medidas = {
  media: {
    nombre: 'Media carta horizontal',
    width: '8.5in',
    height: '5.5in',
    css: '8.5in 5.5in'
  },
  '4x6': {
    nombre: 'Etiqueta 4 × 6',
    width: '4in',
    height: '6in',
    css: '4in 6in'
  },
  carta: {
    nombre: 'Carta completa',
    width: '8.5in',
    height: '11in',
    css: '8.5in 11in'
  }
}

const medidaActual = computed(() => medidas[tamano.value])

const estilosHoja = computed(() => ({
  '--sheet-width': medidaActual.value.width,
  '--sheet-height': medidaActual.value.height
}))

const tienePromocion = computed(() =>
    etiqueta.value?.precioPromocional !== null &&
    etiqueta.value?.precioPromocional !== undefined
)

async function generarQR() {
  if (!etiqueta.value) {
    qr.value = ''
    return
  }

  try {
    errorQR.value = ''

    qr.value = await QRCode.toDataURL(
        etiqueta.value.urlCotizacion,
        {
          width: 400,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#102F50',
            light: '#FFFFFF'
          }
        }
    )
  } catch (e) {
    qr.value = ''
    errorQR.value = 'No se pudo generar el código QR.'
    console.error(e)
  }
}

function cambiarTamano(valor: TamanoEtiqueta) {
  tamano.value = valor

  router.replace({
    path: route.path,
    query: {
      ...route.query,
      tamano: valor
    }
  })
}

function configurarPapel() {
  if (typeof document === 'undefined') return

  const id = 'estilo-papel-etiqueta'
  let style = document.getElementById(id) as HTMLStyleElement | null

  if (!style) {
    style = document.createElement('style')
    style.id = id
    document.head.appendChild(style)
  }

  style.textContent = `
    @page {
      size: ${medidaActual.value.css};
      margin: 0;
    }
  `
}

function esperarImagen(img: HTMLImageElement): Promise<void> {
  if (img.complete) return Promise.resolve()

  return new Promise(resolve => {
    img.addEventListener('load', () => resolve(), { once: true })
    img.addEventListener('error', () => resolve(), { once: true })
  })
}

async function imprimir() {
  if (!etiqueta.value || cargando.value) return

  imprimiendo.value = true

  try {
    configurarPapel()
    await nextTick()

    if (document.fonts?.ready) {
      await document.fonts.ready
    }

    const imagenes = Array.from(
        document.querySelectorAll<HTMLImageElement>(
            '.hoja-etiqueta img'
        )
    )

    await Promise.all(imagenes.map(esperarImagen))

    window.print()
  } finally {
    imprimiendo.value = false
  }
}

watch(
    () => route.query.tamano,
    value => {
      const nuevo = validarTamano(value)
      if (nuevo !== tamano.value) tamano.value = nuevo
    }
)

watch(tamano, () => {
  configurarPapel()
})

watch(
    () => etiqueta.value?.urlCotizacion,
    () => {
      void generarQR()
    },
    { immediate: true }
)

watch(slug, nuevo => {
  if (nuevo) cargarDetalle(nuevo)
})

onMounted(() => {
  configurarPapel()

  if (slug.value) {
    cargarDetalle(slug.value)
  }
})

onUnmounted(() => {
  document.getElementById('estilo-papel-etiqueta')?.remove()
})
</script>

<template>
  <div class="pagina-impresion">
    <!-- BARRA DE HERRAMIENTAS -->
    <header class="barra-herramientas">
      <div class="barra-titulo">
        <div class="icono-impresion">
          <v-icon icon="mdi-printer-outline" size="23" />
        </div>

        <div>
          <div class="titulo-barra">
            Etiqueta de compra
          </div>
          <div class="subtitulo-barra">
            {{ etiqueta?.codigo || 'Preparando artículo...' }}
          </div>
        </div>
      </div>

      <div class="barra-acciones">
        <v-select
            :model-value="tamano"
            :items="[
            { title: 'Media carta horizontal', value: 'media' },
            { title: '4 × 6 con fotografía', value: '4x6' },
            { title: 'Carta completa', value: 'carta' }
          ]"
            label="Tamaño"
            density="compact"
            variant="outlined"
            hide-details
            style="min-width: 225px"
            @update:model-value="cambiarTamano"
        />

        <v-btn
            color="primary"
            prepend-icon="mdi-printer"
            :loading="imprimiendo"
            :disabled="!etiqueta || cargando || !qr"
            @click="imprimir"
        >
          Imprimir
        </v-btn>

        <v-btn
            icon="mdi-close"
            variant="text"
            title="Cerrar"
            @click="window.close()"
        />
      </div>
    </header>

    <div v-if="cargando" class="estado-pagina">
      <v-progress-circular indeterminate color="primary" />
      <span>Cargando información del artículo...</span>
    </div>

    <div v-else-if="error" class="estado-pagina">
      <v-alert type="error" variant="tonal">
        {{ error }}
      </v-alert>
    </div>

    <div v-else-if="!etiqueta" class="estado-pagina">
      No se encontró el artículo.
    </div>

    <main
        v-else
        class="area-vista-previa"
    >
      <div
          class="hoja-etiqueta"
          :class="`etiqueta-${tamano}`"
          :style="estilosHoja"
      >
        <!-- ENCABEZADO -->
        <header class="etiqueta-encabezado">
          <div>
            <div class="empresa">
              SURTIDORA LAÍNEZ
            </div>
            <div class="empresa-subtitulo">
              PRECIOS Y PLANES DE COMPRA
            </div>
          </div>

          <div class="sistema">
            TILK
          </div>
        </header>

        <div class="linea" />

        <!-- ARTÍCULO -->
        <section class="etiqueta-articulo">
          <div class="marca">
            {{ etiqueta.marca }}
          </div>

          <h1 class="nombre-articulo">
            {{ etiqueta.nombre }}
          </h1>

          <div v-if="etiqueta.modelo" class="modelo">
            Modelo: {{ etiqueta.modelo }}
          </div>

          <div class="codigo">
            Código: {{ etiqueta.codigo }}
          </div>
        </section>

        <!-- SOLO 4X6: FOTO PRINCIPAL -->
        <section
            v-if="tamano === '4x6'"
            class="contenedor-foto"
        >
          <img
              v-if="etiqueta.foto"
              :src="etiqueta.foto"
              alt="Fotografía principal del artículo"
              class="foto-articulo"
          />

          <div v-else class="sin-foto">
            Sin fotografía
          </div>
        </section>

        <!-- PRECIO -->
        <section class="bloque-precio">
          <template v-if="tienePromocion">
            <div class="precio-regular">
              <span>PRECIO REGULAR:</span>
              <del>
                {{ formatoPrecioEtiqueta(etiqueta.precioRegular) }}
              </del>
            </div>

            <div class="precio-titulo promocional">
              PRECIO PROMOCIONAL DE CONTADO
            </div>
          </template>

          <div v-else class="precio-titulo">
            PRECIO DE CONTADO
          </div>

          <div
              class="precio-grande"
              :class="{ 'precio-verde': tienePromocion }"
          >
            {{ formatoPrecioEtiqueta(etiqueta.precioMostrar) }}
          </div>
        </section>

        <!-- PLANES + QR -->
        <section class="etiqueta-inferior">
          <div class="planes">
            <div class="planes-titulo">
              {{ etiqueta.planes.length }}
              {{
                etiqueta.planes.length === 1
                    ? 'PLAN DISPONIBLE'
                    : 'PLANES DISPONIBLES'
              }}
            </div>

            <div
                v-for="(plan, index) in etiqueta.planes"
                :key="index"
                class="plan-item"
            >
              <span class="plan-check">✓</span>
              <span>{{ plan }}</span>
            </div>

            <div
                v-if="!etiqueta.planes.length"
                class="sin-planes"
            >
              Consulta las opciones de compra disponibles.
            </div>
          </div>

          <div class="seccion-qr">
            <img
                v-if="qr"
                :src="qr"
                alt="Código QR de cotización"
                class="imagen-qr"
            />

            <div v-else class="qr-pendiente">
              {{ errorQR || 'Generando QR...' }}
            </div>

            <div class="qr-texto">
              ESCANEA Y COTIZA
            </div>
            <div class="qr-web">
              surtilainez.com
            </div>
          </div>
        </section>

        <!-- PIE -->
        <footer class="etiqueta-pie">
          <span>Precios sujetos a vigencia y condiciones</span>
          <strong>surtilainez.com</strong>
        </footer>
      </div>
    </main>
  </div>
</template>

<style>
/* Estilos globales para la página de impresión */
html,
body {
  margin: 0;
}

.pagina-impresion {
  min-height: 100vh;
  background: #edf0f4;
  font-family: Arial, Helvetica, sans-serif;
  color: #1d3348;
}

.barra-herramientas {
  min-height: 74px;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}

.barra-titulo,
.barra-acciones {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icono-impresion {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #e9f0fb;
  color: #194d78;
}

.titulo-barra {
  font-size: 16px;
  font-weight: 800;
}

.subtitulo-barra {
  font-size: 12px;
  color: #718096;
}

.estado-pagina {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 24px;
}

.area-vista-previa {
  display: flex;
  justify-content: center;
  padding: 35px 24px 60px;
  overflow: auto;
}

.hoja-etiqueta {
  box-sizing: border-box;
  flex: 0 0 auto;
  width: var(--sheet-width);
  height: var(--sheet-height);
  padding: .28in;
  background: #fff !important;
  color: #1d3348;
  border: 1px solid #d9e2ec;
  box-shadow: 0 10px 35px rgba(20, 40, 70, .12);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.etiqueta-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.empresa {
  color: #194d78;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -.3px;
}

.empresa-subtitulo {
  margin-top: 4px;
  font-size: 11px;
  color: #718096;
}

.sistema {
  color: #194d78;
  font-size: 13px;
  font-weight: 800;
}

.linea {
  height: 1px;
  flex-shrink: 0;
  background: #d9e2ec;
  margin: 15px 0 16px;
}

.etiqueta-articulo {
  min-width: 0;
}

.marca {
  color: #196ca4;
  font-size: 16px;
  font-weight: 800;
  text-transform: uppercase;
}

.nombre-articulo {
  margin: 10px 0 7px;
  font-size: 23px;
  line-height: 1.17;
  font-weight: 800;
  overflow-wrap: anywhere;
  text-transform: uppercase;
}

.modelo,
.codigo {
  font-size: 12px;
  color: #718096;
  margin-top: 5px;
}

.bloque-precio {
  margin-top: 14px;
  padding: 15px 18px;
  border: 1px solid #e5eaf0;
  border-radius: 12px;
  background: #fff !important;
}

.precio-regular {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: #718096;
}

.precio-regular del {
  color: #475569;
}

.precio-titulo {
  color: #194d78;
  font-size: 13px;
  font-weight: 800;
  margin-top: 5px;
}

.precio-titulo.promocional {
  color: #138052;
}

.precio-grande {
  margin-top: 6px;
  font-size: 39px;
  font-weight: 800;
  letter-spacing: -1.3px;
  line-height: 1.1;
  color: #194d78;
  white-space: nowrap;
}

.precio-grande.precio-verde {
  color: #138052;
}

.etiqueta-inferior {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 135px;
  gap: 14px;
  margin-top: 16px;
  min-height: 0;
  flex: 1;
}

.planes {
  min-width: 0;
}

.planes-titulo {
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 10px;
}

.plan-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 9px 0;
  color: #475569;
  font-size: 12px;
  line-height: 1.3;
}

.plan-check {
  color: #196ca4;
  font-weight: 800;
}

.sin-planes {
  font-size: 11px;
  color: #718096;
}

.seccion-qr {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  text-align: center;
  min-width: 0;
}

.imagen-qr {
  display: block;
  width: 110px;
  height: 110px;
  object-fit: contain;
}

.qr-pendiente {
  width: 110px;
  height: 110px;
  display: grid;
  place-items: center;
  color: #718096;
  font-size: 10px;
}

.qr-texto {
  margin-top: 3px;
  font-size: 10px;
  font-weight: 800;
  color: #194d78;
}

.qr-web {
  font-size: 9px;
  color: #718096;
  margin-top: 3px;
}

.etiqueta-pie {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid #d9e2ec;
  font-size: 9px;
  color: #718096;
}

.etiqueta-pie strong {
  color: #194d78;
}

/* MEDIA CARTA HORIZONTAL */
.etiqueta-media {
  padding: .28in .32in;
}

.etiqueta-media .nombre-articulo {
  font-size: 24px;
}

.etiqueta-media .precio-grande {
  font-size: 43px;
}

.etiqueta-media .etiqueta-inferior {
  grid-template-columns: minmax(0, 1fr) 145px;
}

.etiqueta-media .imagen-qr {
  width: 115px;
  height: 115px;
}

/* 4 X 6 VERTICAL */
.etiqueta-4x6 {
  padding: .17in;
}

.etiqueta-4x6 .empresa {
  font-size: 14px;
}

.etiqueta-4x6 .empresa-subtitulo {
  font-size: 8px;
}

.etiqueta-4x6 .sistema {
  font-size: 10px;
}

.etiqueta-4x6 .linea {
  margin: 9px 0;
}

.etiqueta-4x6 .marca {
  font-size: 12px;
}

.etiqueta-4x6 .nombre-articulo {
  font-size: 16px;
  line-height: 1.12;
  margin: 5px 0;
}

.etiqueta-4x6 .modelo,
.etiqueta-4x6 .codigo {
  font-size: 9px;
  margin-top: 3px;
}

.contenedor-foto {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 0;
  height: 1.15in;
  margin-top: 8px;
}

.foto-articulo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.sin-foto {
  font-size: 10px;
  color: #718096;
}

.etiqueta-4x6 .bloque-precio {
  margin-top: 8px;
  padding: 9px 10px;
  border-radius: 8px;
}

.etiqueta-4x6 .precio-regular {
  font-size: 9px;
}

.etiqueta-4x6 .precio-titulo {
  font-size: 10px;
  margin-top: 3px;
}

.etiqueta-4x6 .precio-grande {
  font-size: 29px;
  letter-spacing: -.8px;
  margin-top: 4px;
}

.etiqueta-4x6 .etiqueta-inferior {
  margin-top: 10px;
  grid-template-columns: minmax(0, 1fr) 88px;
  gap: 6px;
}

.etiqueta-4x6 .planes-titulo {
  font-size: 10px;
  margin-bottom: 6px;
}

.etiqueta-4x6 .plan-item {
  font-size: 9px;
  gap: 4px;
  margin: 6px 0;
}

.etiqueta-4x6 .imagen-qr,
.etiqueta-4x6 .qr-pendiente {
  width: 79px;
  height: 79px;
}

.etiqueta-4x6 .qr-texto {
  font-size: 8px;
}

.etiqueta-4x6 .qr-web {
  font-size: 7px;
}

.etiqueta-4x6 .etiqueta-pie {
  font-size: 7px;
  padding-top: 6px;
}

/* CARTA COMPLETA */
.etiqueta-carta {
  padding: .48in;
}

.etiqueta-carta .empresa {
  font-size: 27px;
}

.etiqueta-carta .empresa-subtitulo {
  font-size: 14px;
}

.etiqueta-carta .sistema {
  font-size: 18px;
}

.etiqueta-carta .linea {
  margin: 28px 0 30px;
}

.etiqueta-carta .marca {
  font-size: 24px;
}

.etiqueta-carta .nombre-articulo {
  font-size: 39px;
  line-height: 1.15;
  margin: 16px 0;
}

.etiqueta-carta .modelo,
.etiqueta-carta .codigo {
  font-size: 17px;
  margin-top: 10px;
}

.etiqueta-carta .bloque-precio {
  margin-top: 35px;
  padding: 28px;
}

.etiqueta-carta .precio-regular {
  font-size: 20px;
}

.etiqueta-carta .precio-titulo {
  font-size: 21px;
  margin-top: 15px;
}

.etiqueta-carta .precio-grande {
  font-size: 75px;
  margin-top: 14px;
}

.etiqueta-carta .etiqueta-inferior {
  margin-top: 40px;
  grid-template-columns: minmax(0, 1fr) 215px;
  gap: 30px;
}

.etiqueta-carta .planes-titulo {
  font-size: 21px;
  margin-bottom: 25px;
}

.etiqueta-carta .plan-item {
  font-size: 19px;
  margin: 20px 0;
}

.etiqueta-carta .imagen-qr,
.etiqueta-carta .qr-pendiente {
  width: 190px;
  height: 190px;
}

.etiqueta-carta .qr-texto {
  font-size: 16px;
}

.etiqueta-carta .qr-web {
  font-size: 13px;
}

.etiqueta-carta .etiqueta-pie {
  font-size: 13px;
  padding-top: 20px;
}

/* IMPRESIÓN */
@media print {
  html,
  body,
  #__nuxt {
    margin: 0 !important;
    padding: 0 !important;
    width: auto !important;
    height: auto !important;
    background: #fff !important;
  }

  .pagina-impresion {
    min-height: 0 !important;
    background: #fff !important;
  }

  .barra-herramientas {
    display: none !important;
  }

  .area-vista-previa {
    display: block !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    background: #fff !important;
  }

  .hoja-etiqueta {
    margin: 0 !important;
    padding: inherit;
    width: var(--sheet-width) !important;
    height: var(--sheet-height) !important;
    box-shadow: none !important;
    border: none !important;
    border-radius: 0 !important;
    break-inside: avoid;
    page-break-inside: avoid;
    overflow: hidden !important;
  }

  .etiqueta-media {
    padding: .28in .32in !important;
  }

  .etiqueta-4x6 {
    padding: .17in !important;
  }

  .etiqueta-carta {
    padding: .48in !important;
  }
}

@media screen and (max-width: 650px) {
  .barra-herramientas {
    flex-direction: column;
    align-items: stretch;
    padding: 12px;
  }

  .barra-acciones {
    flex-wrap: wrap;
  }

  .area-vista-previa {
    justify-content: flex-start;
    padding: 16px;
  }
}
</style>
