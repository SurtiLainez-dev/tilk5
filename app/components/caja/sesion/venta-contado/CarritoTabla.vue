<script setup lang="ts">
import { ref, watch } from 'vue'

import type {
  VentaContadoLinea,
} from '@apptypes/response/caja/venta-contado.types'

type MotoLinea = VentaContadoLinea & {
  esMotocicleta?: boolean | number
  es_motocicleta?: boolean | number
  is_vehiculo?: boolean | number
  es_vehiculo?: boolean | number
  articulo?: { es_motocicleta?: boolean | number; is_vehiculo?: boolean | number } | null
  requiereVinculacion?: boolean
  remision_articulo?: MotoLinea["remisionArticulo"]
  remisionArticulo?: {
    serie_fabricante?: string | null
    motocicleta?: {
      chasis?: string | null
      motor?: string | null
      cilindraje?: string | null
      anio?: string | number | null
      color?: string | null
      marca?: string | null
      modelo?: string | null
    } | null
  } | null
  tipo_linea?: string | null
  tipoLinea?: string | null
  es_regalia?: boolean | number | string | null
  esRegalia?: boolean | number | string | null
  regalias?: Array<{
    linea_regalia_id?: number
    nombre_articulo?: string
    cantidad?: number
    total?: number
  }>
}

const esRegalia = (articulo: VentaContadoLinea): boolean => {
  const linea = articulo as MotoLinea
  return String(linea.tipo_linea ?? linea.tipoLinea ?? '').toUpperCase() === 'REGALIA' ||
      linea.es_regalia === true || linea.es_regalia === 1 || linea.es_regalia === '1' ||
      linea.esRegalia === true || linea.esRegalia === 1 || linea.esRegalia === '1'
}

const esMoto = (articulo: VentaContadoLinea): boolean => {
  const linea = articulo as MotoLinea
  const indicador = linea.esMotocicleta ?? linea.es_motocicleta ?? linea.is_vehiculo ?? linea.es_vehiculo ?? linea.articulo?.es_motocicleta ?? linea.articulo?.is_vehiculo
  return indicador === true || indicador === 1
}

const remision = (articulo: VentaContadoLinea) =>
    ((articulo as MotoLinea).remisionArticulo ?? (articulo as MotoLinea).remision_articulo) ?? null

const moto = (articulo: VentaContadoLinea) =>
    remision(articulo)?.motocicleta ?? null

const necesitaVincular = (articulo: VentaContadoLinea) =>
    esMoto(articulo) && (!remision(articulo) || !moto(articulo))

const regalias = (articulo: VentaContadoLinea) =>
    (articulo as MotoLinea).regalias ?? []

const props = defineProps<{
  articulos: VentaContadoLinea[]
}>()

export interface ArticuloSeriesCarrito {
  clave: string
  tieneSerie: boolean
  series: string[]
}

const emit = defineEmits<{
  quitar: [clave: string]
  aumentar: [clave: string]
  disminuir: [clave: string]
  'agregar-articulo': []
  precio: [clave: string]
  'update:series': [datos: ArticuloSeriesCarrito]
  'vincular-motocicleta': [clave: string]
}>()

interface EstadoSerie {
  tieneSerie: boolean
  series: string[]
}

const estadoSeries = ref<Record<string, EstadoSerie>>({})

const dinero = (valor: number): string =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
      minimumFractionDigits: 2,
    }).format(Number(valor) || 0)

const subtotal = (articulo: VentaContadoLinea): number =>
    (Number(articulo.precio) || 0) *
    (Number(articulo.cantidad) || 0) -
    (Number(articulo.descuento) || 0)

const cantidadUnidades = (articulo: VentaContadoLinea): number =>
    esMoto(articulo) ? 1 : Math.max(1, Math.trunc(Number(articulo.cantidad) || 1))

const serieExistente = (articulo: VentaContadoLinea): string =>
    String(
        remision(articulo)?.serie_fabricante ||
        articulo.serieFabricante ||
        articulo.serieSistema ||
        '',
    ).trim()

const sincronizarSeries = () => {
  const siguiente: Record<string, EstadoSerie> = {}

  for (const articulo of props.articulos) {
    const anterior = estadoSeries.value[articulo.clave]
    const serieInicial = serieExistente(articulo)
    const cantidad = cantidadUnidades(articulo)

    if (anterior) {
      siguiente[articulo.clave] = {
        tieneSerie: esMoto(articulo) || !!remision(articulo) ? true : anterior.tieneSerie,
        series: Array.from(
            { length: cantidad },
            (_, index) => remision(articulo) ? (index === 0 ? serieInicial : '') : anterior.series[index] ?? '',
        ),
      }
    } else {
      siguiente[articulo.clave] = {
        tieneSerie: esMoto(articulo) || !!remision(articulo) || Boolean(serieInicial),
        series: Array.from(
            { length: cantidad },
            (_, index) => index === 0 ? serieInicial : '',
        ),
      }
    }
  }

  const anterior = estadoSeries.value
  estadoSeries.value = siguiente
  for (const articulo of props.articulos) {
    if (esMoto(articulo) || remision(articulo) || esRegalia(articulo)) continue
    const previo = anterior[articulo.clave]
    const actual = siguiente[articulo.clave]
    if (previo && actual && previo.series.length !== actual.series.length) {
      emit('update:series', { clave: articulo.clave, tieneSerie: actual.tieneSerie, series: actual.tieneSerie ? actual.series.map(serie => serie.trim()) : [] })
    }
  }
}

watch(
    () => props.articulos.map(articulo => ({
      clave: articulo.clave,
      cantidad: articulo.cantidad,
      serieFabricante: articulo.serieFabricante,
      serieSistema: articulo.serieSistema,
      esMotocicleta: esMoto(articulo),
      remisionArticulo: remision(articulo),
    })),
    sincronizarSeries,
    { immediate: true, deep: true },
)

const obtenerEstado = (clave: string): EstadoSerie =>
    estadoSeries.value[clave] ?? {
      tieneSerie: false,
      series: [],
    }

const emitirSeries = (clave: string) => {
  const estado = obtenerEstado(clave)

  emit('update:series', {
    clave,
    tieneSerie: estado.tieneSerie,
    series: estado.tieneSerie
        ? estado.series.map(serie => serie.trim())
        : [],
  })
}

const cambiarTieneSerie = (
    articulo: VentaContadoLinea,
    valor: boolean | null,
) => {
  const estado = estadoSeries.value[articulo.clave]
  if (!estado) return

  if (esMoto(articulo) || remision(articulo) || esRegalia(articulo)) return

  estado.tieneSerie = valor === true

  if (estado.tieneSerie) {
    const cantidad = cantidadUnidades(articulo)

    estado.series = Array.from(
        { length: cantidad },
        (_, index) => estado.series[index] ?? '',
    )
  }

  // Al desactivar no borramos los valores escritos.
  // Se conservan si el usuario vuelve a activar la casilla.
  emitirSeries(articulo.clave)
}

const cambiarSerie = (
    clave: string,
    index: number,
    valor: string,
) => {
  const estado = estadoSeries.value[clave]
  if (!estado || props.articulos.some(a => a.clave === clave && (esMoto(a) || remision(a) || esRegalia(a)))) return

  estado.series[index] = String(valor ?? '')
  emitirSeries(clave)
}
</script>

<template>
  <v-card
      variant="outlined"
      rounded="lg"
      class="vc-card"
  >
    <div class="vc-header">
      <div class="vc-header-titulo">
        <v-icon
            icon="mdi-cart-outline"
            color="primary"
            size="19"
        />

        <span>Artículos del carrito</span>
      </div>

      <v-chip
          size="x-small"
          variant="tonal"
      >
        {{ articulos.length }} líneas
      </v-chip>
    </div>

    <v-divider />

    <div
        v-if="articulos.length"
        class="vc-lista"
    >
      <div
          v-for="(articulo, index) in articulos"
          :key="articulo.clave"
          class="vc-articulo"
      >
        <!-- PRIMERA LÍNEA -->

        <div class="vc-superior">
          <div class="vc-numero">
            {{ index + 1 }}
          </div>

          <div class="vc-identificacion">
            <div class="vc-nombre">
              {{ articulo.nombreArticulo }}
            </div>

            <div class="vc-detalles">
              <span
                  v-if="articulo.modelo"
                  class="vc-modelo"
              >
                {{ articulo.modelo }}
              </span>

              <span v-if="articulo.codSistema">
                {{ articulo.codSistema }}
              </span>

              <span
                  v-if="
                  articulo.serieFabricante ||
                  articulo.serieSistema
                "
              >
                Serie original:
                {{
                  articulo.serieFabricante ||
                  articulo.serieSistema
                }}
              </span>
            </div>
          </div>

          <v-chip v-if="esRegalia(articulo)" size="x-small" color="info" variant="tonal" prepend-icon="mdi-gift-outline">Regalía</v-chip>
          <v-btn
              v-else
              icon="mdi-delete-outline"
              color="error"
              variant="text"
              density="compact"
              size="x-small"
              class="vc-eliminar"
              title="Eliminar artículo"
              @click="emit('quitar', articulo.clave)"
          />
        </div>

        <!-- SEGUNDA LÍNEA -->
        <div class="vc-inferior">
          <!-- CANTIDAD -->
          <div class="vc-campo vc-cantidad">
            <span class="vc-etiqueta">
              Cantidad
            </span>

            <div class="vc-control-cantidad">
              <v-btn
                  icon="mdi-minus"
                  size="x-small"
                  density="compact"
                  variant="tonal"
                  color="primary"
                  :disabled="esRegalia(articulo) || esMoto(articulo) || articulo.cantidad <= 1"
                  @click="emit('disminuir', articulo.clave)"
              />

              <span class="vc-cantidad-valor">
                {{ articulo.cantidad }}
              </span>

              <v-btn
                  icon="mdi-plus"
                  size="x-small"
                  density="compact"
                  variant="tonal"
                  color="primary"
                  :disabled="esRegalia(articulo)"
                  @click="emit('aumentar', articulo.clave)"
              />
            </div>
          </div>

          <!-- PRECIO -->
          <div class="vc-campo">
            <span class="vc-etiqueta">
              Precio unitario
            </span>

            <span class="vc-valor">
              {{ dinero(articulo.precio) }}
            </span>
          </div>

          <!-- DESCUENTO -->
          <div class="vc-campo">
            <span class="vc-etiqueta">
              Descuento
            </span>

            <span class="vc-valor">
              {{ dinero(articulo.descuento) }}
            </span>
          </div>

          <!-- TIENE SERIE -->
          <div class="vc-campo vc-campo-check">
            <span class="vc-etiqueta">
              ¿Tiene serie?
            </span>

            <v-checkbox
                :model-value="
                esMoto(articulo) || obtenerEstado(articulo.clave).tieneSerie
              "
                color="primary"
                density="compact"
                hide-details
                :disabled="esRegalia(articulo) || esMoto(articulo) || !!remision(articulo)"
                class="vc-checkbox"
                @update:model-value="
                cambiarTieneSerie(articulo, $event)
              "
            />
          </div>

          <!-- SUBTOTAL -->
          <div class="vc-campo vc-subtotal">
            <span class="vc-etiqueta">
              Subtotal
            </span>

            <span class="vc-total">
              {{ dinero(subtotal(articulo)) }}
            </span>
          </div>

          <!-- MODIFICAR PRECIO -->
          <div class="vc-precio">
            <v-btn
                v-if="!esRegalia(articulo)"
                icon="mdi-currency-usd"
                size="x-small"
                density="compact"
                variant="tonal"
                color="primary"
                title="Modificar precio"
                @click="emit('precio', articulo.clave)"
            />
          </div>
        </div>

        <!-- SERIES EN FILA INDEPENDIENTE PARA ARTÍCULOS NO VEHÍCULOS -->
        <div
            v-if="!esMoto(articulo) && obtenerEstado(articulo.clave).tieneSerie"
            class="vc-series-panel"
        >
          <div class="vc-series-panel-header">
            <v-icon icon="mdi-barcode-scan" size="16" color="primary" />
            <span>Números de serie</span>
            <v-chip size="x-small" variant="tonal" color="primary">
              {{ cantidadUnidades(articulo) }} {{ cantidadUnidades(articulo) === 1 ? 'unidad' : 'unidades' }}
            </v-chip>
          </div>
          <div class="vc-series-grid">
            <div
                v-for="unidad in cantidadUnidades(articulo)"
                :key="`${articulo.clave}-serie-${unidad}`"
                class="vc-serie-tarjeta"
            >
              <label class="vc-etiqueta">{{ cantidadUnidades(articulo) > 1 ? `Unidad ${unidad} · Serie` : 'Número de serie' }}</label>
              <v-text-field
                  :model-value="obtenerEstado(articulo.clave).series[unidad - 1] ?? ''"
                  :placeholder="`Ingresa la serie de la unidad ${unidad}`"
                  variant="outlined"
                  density="compact"
                  hide-details
                  single-line
                  :readonly="!!remision(articulo) || esRegalia(articulo)"
                  class="vc-serie-input"
                  @update:model-value="cambiarSerie(articulo.clave, unidad - 1, $event)"
              />
            </div>
          </div>
        </div>

        <!-- DETALLE FÍSICO DE MOTOCICLETA -->
        <div v-if="esMoto(articulo)" class="vc-moto">
          <div class="vc-moto-top">
            <span class="vc-moto-titulo">
              <v-icon icon="mdi-motorbike" size="16" /> Unidad física
            </span>
            <v-tooltip :text="necesitaVincular(articulo) ? 'Vincular motocicleta disponible en piso de venta' : 'Cambiar motocicleta vinculada'" location="top">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                    v-bind="tooltipProps"
                    size="x-small"
                    variant="tonal"
                    :color="necesitaVincular(articulo) ? 'warning' : 'primary'"
                    :prepend-icon="necesitaVincular(articulo) ? 'mdi-link-plus' : 'mdi-swap-horizontal'"
                    @click="emit('vincular-motocicleta', articulo.clave)"
                >
                  {{ necesitaVincular(articulo) ? 'Vincular motocicleta' : 'Cambiar motocicleta' }}
                </v-btn>
              </template>
            </v-tooltip>
          </div>
          <div v-if="necesitaVincular(articulo)" class="vc-moto-pendiente">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
            Falta seleccionar una motocicleta. No se puede facturar esta línea todavía.
          </div>
          <div v-else class="vc-moto-datos">
            <div><small>Chasis</small><strong>{{ moto(articulo)?.chasis || '—' }}</strong></div>
            <div><small># Motor</small><strong>{{ moto(articulo)?.motor || '—' }}</strong></div>
            <div><small>Marca</small><strong>{{ moto(articulo)?.marca || '—' }}</strong></div>
            <div><small>Modelo</small><strong>{{ moto(articulo)?.modelo || articulo.modelo || '—' }}</strong></div>
            <div><small>CC</small><strong>{{ moto(articulo)?.cilindraje || '—' }}</strong></div>
            <div><small>Color</small><strong>{{ moto(articulo)?.color || '—' }}</strong></div>
            <div><small>Serie fabricante</small><strong>{{ remision(articulo)?.serie_fabricante || '—' }}</strong></div>
          </div>
        </div>

        <div v-if="regalias(articulo).length" class="vc-regalias">
          <div class="vc-regalias-titulo"><v-icon icon="mdi-gift-outline" size="15" /> Regalías vinculadas</div>
          <div v-for="(regalia, rIndex) in regalias(articulo)" :key="regalia.linea_regalia_id ?? rIndex" class="vc-regalia-item">
            <span>{{ regalia.nombre_articulo || 'Regalía' }} · Cant. {{ regalia.cantidad ?? 1 }}</span>
            <strong>{{ dinero(Number(regalia.total ?? 0)) }}</strong>
          </div>
        </div>
      </div>
    </div>

    <div
        v-else
        class="vc-vacio"
    >
      <v-icon
          icon="mdi-cart-outline"
          size="36"
          color="grey"
      />

      <div class="font-weight-bold mt-2">
        El carrito está vacío
      </div>

      <div class="text-caption mt-1">
        Agrega artículos para comenzar.
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          prepend-icon="mdi-plus"
          size="small"
          class="mt-3"
          @click="emit('agregar-articulo')"
      >
        Agregar artículo
      </v-btn>
    </div>
  </v-card>
</template>

<style scoped>
.vc-card {
  overflow: hidden;
  width: 100%;
}

.vc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
}

.vc-header-titulo {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 800;
}

.vc-lista {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.vc-articulo {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px 12px;
  border-bottom: 1px solid
  rgba(var(--v-border-color), 0.15);
}

.vc-articulo:last-child {
  border-bottom: none;
}

.vc-articulo:nth-child(even) {
  background: rgba(var(--v-theme-primary), 0.025);
}

/* PRIMERA LÍNEA */

.vc-superior {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.vc-numero {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 21px;
  height: 21px;
  border-radius: 5px;
  background: rgba(var(--v-theme-primary), 0.09);
  color: rgb(var(--v-theme-primary));
  font-size: 10px;
  font-weight: 800;
}

.vc-identificacion {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 10px;
  row-gap: 1px;
  min-width: 0;
}

.vc-nombre {
  font-size: 12px;
  font-weight: 800;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.vc-detalles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  color: rgba(var(--v-theme-on-surface), 0.65);
  font-size: 10px;
  line-height: 1.3;
}

.vc-modelo {
  font-weight: 700;
  color: rgba(var(--v-theme-on-surface), 0.85);
}

.vc-eliminar {
  flex-shrink: 0;
  margin-left: auto;
}

/* SEGUNDA LÍNEA */

.vc-inferior {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 8px 18px;
  padding-left: 28px;
  min-width: 0;
}

.vc-campo {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.vc-etiqueta {
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 9px;
  font-weight: 700;
  line-height: 1.1;
  text-transform: uppercase;
}

.vc-valor {
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.vc-control-cantidad {
  display: flex;
  align-items: center;
  gap: 7px;
}

.vc-cantidad-valor {
  min-width: 17px;
  text-align: center;
  font-size: 12px;
  font-weight: 800;
}

/* CHECKBOX */

.vc-campo-check {
  min-width: 65px;
}

.vc-checkbox {
  flex: 0 0 auto;
  margin: 0;
  padding: 0;
}

.vc-checkbox :deep(.v-selection-control) {
  min-height: 23px;
}

.vc-checkbox :deep(.v-selection-control__wrapper) {
  height: 23px;
  width: 23px;
}

/* CAMPO SERIE */

.vc-campo-series {
  flex: 0 1 185px;
  min-width: 115px;
  max-width: 220px;
}

.vc-series-lista {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.vc-serie-unidad {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.vc-serie-numero {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 17px;
  height: 17px;
  border-radius: 4px;
  background: rgba(var(--v-theme-primary), 0.08);
  color: rgb(var(--v-theme-primary));
  font-size: 9px;
  font-weight: 800;
}

.vc-serie-input {
  min-width: 0;
  width: 100%;
}

.vc-serie-input :deep(.v-field) {
  min-height: 27px;
  height: 27px;
  border-radius: 5px;
  font-size: 11px;
}

.vc-serie-input :deep(.v-field__input) {
  min-height: 27px;
  height: 27px;
  padding: 3px 7px;
  font-size: 11px;
}

.vc-serie-input :deep(input) {
  font-size: 11px;
}

.vc-serie-inactiva {
  display: flex;
  align-items: center;
  height: 23px;
  color: rgba(var(--v-theme-on-surface), 0.45);
  font-size: 10px;
}

/* SUBTOTAL Y PRECIO */

.vc-subtotal {
  margin-left: auto;
}

.vc-total {
  color: rgb(var(--v-theme-primary));
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
}

.vc-precio {
  display: flex;
  align-items: flex-end;
  align-self: flex-end;
  padding-bottom: 1px;
}

.vc-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 15px;
  text-align: center;
}

/* TABLETS */

@media (max-width: 960px) {
  .vc-articulo {
    padding: 8px 10px;
  }

  .vc-inferior {
    gap: 9px 15px;
  }

  .vc-campo-series {
    flex-basis: 160px;
  }
}

/* CELULARES */

@media (max-width: 600px) {
  .vc-header {
    padding: 9px 10px;
  }

  .vc-articulo {
    padding: 9px 10px;
    gap: 8px;
  }

  .vc-identificacion {
    display: block;
  }

  .vc-nombre {
    font-size: 12px;
  }

  .vc-detalles {
    margin-top: 3px;
    font-size: 10px;
  }

  .vc-inferior {
    display: grid;
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
    padding-left: 0;
  }

  .vc-cantidad {
    grid-column: 1;
  }

  .vc-campo-check {
    grid-column: 1;
  }

  .vc-campo-series {
    grid-column: 2;
    width: 100%;
    min-width: 0;
    max-width: none;
  }

  .vc-subtotal {
    grid-column: 1;
    margin-left: 0;
  }

  .vc-precio {
    grid-column: 2;
    justify-content: flex-end;
    align-self: end;
  }

  .vc-total {
    font-size: 13px;
  }
}

.vc-moto, .vc-regalias { margin: 5px 0 2px 28px; padding: 8px 10px; border-radius: 7px; background: rgba(var(--v-theme-primary), .035); border: 1px solid rgba(var(--v-border-color), .16); min-width: 0; }
.vc-moto-top { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; }
.vc-moto-titulo, .vc-regalias-titulo { display:flex; align-items:center; gap:5px; font-size:11px; font-weight:800; }
.vc-moto-pendiente { display:flex; gap:6px; align-items:center; font-size:11px; color: rgb(var(--v-theme-warning)); margin-top:8px; }
.vc-moto-datos { display:grid; grid-template-columns: repeat(auto-fit,minmax(105px,1fr)); gap:8px 12px; margin-top:9px; }
.vc-moto-datos > div { display:flex; flex-direction:column; min-width:0; gap:2px; }
.vc-moto-datos small { font-size:9px; color:rgba(var(--v-theme-on-surface),.58); text-transform:uppercase; }
.vc-moto-datos strong { font-size:11px; overflow-wrap:anywhere; }
.vc-regalia-item { display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:11px; padding-top:5px; }
@media (max-width:600px) { .vc-moto,.vc-regalias { margin-left:0; } }

/* SERIES EN FILA COMPLETA */
.vc-series-panel {
  margin: 5px 0 3px 28px;
  padding: 10px 12px;
  border: 1px solid rgba(var(--v-theme-primary), .18);
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), .035);
  min-width: 0;
}
.vc-series-panel-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 9px;
  font-size: 11px;
  font-weight: 800;
}
.vc-series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
}
.vc-serie-tarjeta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
@media (max-width: 600px) {
  .vc-series-panel { margin-left: 0; }
  .vc-series-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
