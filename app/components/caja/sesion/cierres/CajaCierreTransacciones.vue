<template>
  <section class="transacciones-panel">
    <header class="panel-header">
      <div>
        <h3>
          <v-icon icon="mdi-history" color="primary" size="21" />
          Transacciones de caja
        </h3>

        <p>{{ movimientos.length }} movimientos registrados</p>
      </div>

      <v-chip color="primary" variant="tonal" size="small">
        {{ movimientosFiltrados.length }} resultados
      </v-chip>
    </header>

    <div v-if="disponible" class="filtros">
      <v-text-field
          v-model="busqueda"
          placeholder="Buscar referencia, documento o forma de pago"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
      />

      <v-select
          v-model="filtro"
          :items="opcionesFiltro"
          item-title="nombre"
          item-value="valor"
          variant="outlined"
          density="compact"
          hide-details
          class="filtro-tipo"
      />
    </div>

    <v-alert v-if="errorPdf" type="error" variant="tonal" density="compact" class="ma-3">
      {{ errorPdf }}
    </v-alert>

    <div v-if="disponible && movimientosFiltrados.length" class="tabla-contenedor">
      <table class="tabla">
        <thead>
        <tr>
          <th>Movimiento</th>
          <th>Referencia</th>
          <th>Forma de pago</th>
          <th>Hora</th>
          <th class="text-right">Importe</th>
          <th class="text-center">Documento</th>
        </tr>
        </thead>

        <tbody>
        <tr v-for="(movimiento, index) in movimientosFiltrados" :key="movimiento.id ?? index">
          <td>
            <div class="movimiento-tipo">
              <div class="movimiento-icono" :class="claseMovimiento(movimiento)">
                <v-icon :icon="iconoMovimiento(movimiento)" size="18" />
              </div>

              <div>
                <strong>{{ descripcion(movimiento) }}</strong>
                <small>{{ efectoMovimiento(movimiento) }}</small>
              </div>
            </div>
          </td>

          <td>{{ referencia(movimiento) }}</td>

          <td>{{ movimiento.forma_pago?.nombre || 'Sin forma de pago' }}</td>

          <td>{{ horaMovimiento(movimiento.created_at) }}</td>

          <td class="text-right">
            <strong class="importe" :class="claseMovimiento(movimiento)">
              {{ signoMovimiento(movimiento) }}{{ monedaCierre(movimiento.total) }}
            </strong>
          </td>

          <td class="text-center">
            <v-btn
                v-if="codigoDocumento(movimiento)"
                icon="mdi-printer-outline"
                color="primary"
                variant="tonal"
                size="small"
                :loading="imprimiendo === movimiento"
                :disabled="generandoPdf || !!imprimiendo"
                title="Imprimir documento"
                @click="imprimir(movimiento)"
            />

            <span v-else class="sin-documento">—</span>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="sin-datos">
      <v-icon icon="mdi-clipboard-text-outline" size="35" />

      <strong>{{ disponible ? 'No hay movimientos para mostrar' : 'Historial no disponible' }}</strong>

      <small>{{ disponible ? 'Verifica los filtros seleccionados.' : 'No se ha recibido el historial de esta fecha.' }}</small>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { useDocumentosPdf } from '@app/composables/documentos/useDocumentosPdf'
import { monedaCierre, type MovimientoCierre } from '@app/services/caja/caja-cierres.service'

const props = withDefaults(defineProps<{
  movimientos: MovimientoCierre[]
  disponible?: boolean
}>(), {
  disponible: true,
})

const { generandoPdf, errorPdf, abrirDocumento } = useDocumentosPdf()

const busqueda = ref('')
const filtro = ref('TODOS')
const imprimiendo = shallowRef<MovimientoCierre | null>(null)

const opcionesFiltro = [
  { nombre: 'Todos', valor: 'TODOS' },
  { nombre: 'Ingresos', valor: 'INGRESO' },
  { nombre: 'Egresos', valor: 'EGRESO' },
  { nombre: 'Neutros', valor: 'NEUTRO' },
  { nombre: 'Sin clasificar', valor: 'PENDIENTE' },
]

const documentos: Record<number, string> = {
  1: 'Factura de venta de contado',
  2: 'Recibo de abono a cuenta',
  4: 'Egreso de caja',
  5: 'Anticipo de cliente',
  6: 'Cierre de caja chica',
  7: 'Cierre de caja',
}

const descripcion = (movimiento: MovimientoCierre): string => {
  const documento = Number(movimiento.tipo_documento)
  if (documento === 6 && movimiento.descripcion_tipo) return movimiento.descripcion_tipo
  return documentos[documento] || movimiento.descripcion_tipo || 'Movimiento de caja'
}

const efectoMovimiento = (movimiento: MovimientoCierre): string => {
  if (Number(movimiento.tipo_documento) === 7) return 'NEUTRO'

  if (movimiento.efecto) return movimiento.efecto

  if (Number(movimiento.tipo_documento) === 6 && Number(movimiento.tipo) === 0) return 'NEUTRO'

  if (movimiento.tipo !== undefined && Number(movimiento.tipo) === 0) return 'INGRESO'

  if (movimiento.tipo !== undefined && Number(movimiento.tipo) === 1) return 'EGRESO'

  return 'PENDIENTE'
}

const referencia = (movimiento: MovimientoCierre): string => {
  return movimiento.documento?.recibo?.codigo || movimiento.documento?.factura?.contador || movimiento.referencia || 'Sin referencia'
}

const claseMovimiento = (movimiento: MovimientoCierre): string => {
  const efecto = efectoMovimiento(movimiento)

  return efecto === 'INGRESO' ? 'ingreso' : efecto === 'EGRESO' ? 'egreso' : 'neutral'
}

const iconoMovimiento = (movimiento: MovimientoCierre): string => {
  const efecto = efectoMovimiento(movimiento)

  return efecto === 'INGRESO' ? 'mdi-arrow-down-left' : efecto === 'EGRESO' ? 'mdi-arrow-up-right' : 'mdi-minus-circle-outline'
}

const signoMovimiento = (movimiento: MovimientoCierre): string => {
  const efecto = efectoMovimiento(movimiento)

  return efecto === 'INGRESO' ? '+' : efecto === 'EGRESO' ? '-' : ''
}

const horaMovimiento = (valor?: string): string => {
  if (!valor) return '—'

  // SOLO CONVERTIMOS FECHAS QUE INCLUYAN ZONA HORARIA.

  if (!/(Z|[+-]\d{2}:\d{2})$/.test(valor)) {
    return valor.length >= 16 ? valor.slice(11, 16) : '—'
  }

  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) return '—'

  return new Intl.DateTimeFormat('es-HN', {
    timeZone: 'America/Tegucigalpa',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(fecha)
}

const codigoDocumento = (movimiento: MovimientoCierre): string => {
  return String(movimiento.documento?.recibo?.codigo || movimiento.documento?.factura?.contador || '').trim()
}

const movimientosFiltrados = computed(() => {
  const texto = String(busqueda.value || '').trim().toLowerCase()

  return [...props.movimientos]
      .filter(m => {
        if (filtro.value !== 'TODOS' && efectoMovimiento(m) !== filtro.value) return false

        if (!texto) return true

        return [
          descripcion(m),
          referencia(m),
          m.forma_pago?.nombre,
          m.total,
        ].some(valor => String(valor ?? '').toLowerCase().includes(texto))
      })
      .sort((a, b) => {
        const diferencia = String(b.created_at || b.fecha || '').localeCompare(String(a.created_at || a.fecha || ''))

        return diferencia || Number(b.id || 0) - Number(a.id || 0)
      })
})

const imprimir = async (movimiento: MovimientoCierre) => {
  if (generandoPdf.value || imprimiendo.value) return

  const codigo = codigoDocumento(movimiento)

  if (!codigo) return

  imprimiendo.value = movimiento

  try {
    await abrirDocumento(movimiento.documento?.recibo ? 'recibo' : 'factura', codigo)

  } catch (error) {
    console.error('[CIERRE CAJA PDF]', error)

  } finally {
    imprimiendo.value = null
  }
}
</script>

<style scoped>
.transacciones-panel { min-width: 0; background: #fff; border: 1px solid #e3eaf3; border-radius: 12px; overflow: hidden; }
.panel-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px; border-bottom: 1px solid #edf0f5; }
.panel-header h3 { display: flex; align-items: center; gap: 8px; margin: 0; color: #1e344f; font-size: 14px; }
.panel-header p { margin: 4px 0 0; color: #8793a4; font-size: 11px; }
.filtros { display: flex; gap: 12px; padding: 13px; }
.filtro-tipo { max-width: 170px; min-width: 140px; }
.tabla-contenedor { width: 100%; max-height: 440px; overflow: auto; }
.tabla { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 760px; font-size: 11px; }
.tabla th { position: sticky; top: 0; z-index: 1; padding: 12px; background: #f1f5f9; color: #64748b; text-align: left; white-space: nowrap; }
.tabla td { padding: 10px 12px; border-bottom: 1px solid #edf0f5; color: #334155; }
.tabla tbody tr:hover { background: #f8fafc; }
.movimiento-tipo { display: flex; align-items: center; gap: 9px; }
.movimiento-tipo strong { display: block; font-size: 11px; }
.movimiento-tipo small { display: block; font-size: 9px; color: #97a1af; margin-top: 3px; }
.movimiento-icono { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 8px; }
.movimiento-icono.ingreso { background: #eaf8ef; color: #24965a; }
.movimiento-icono.egreso { background: #fff0ee; color: #d15b4e; }
.movimiento-icono.neutral { background: #edf3fc; color: #60738e; }
.importe { white-space: nowrap; font-size: 12px; }
.importe.ingreso { color: #25945b; }
.importe.egreso { color: #d65c50; }
.importe.neutral { color: #64748b; }
.sin-documento { color: #94a3b8; }
.sin-datos { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 30px; color: #8793a4; font-size: 12px; }

@media (max-width: 600px) {
  .filtros { flex-direction: column; gap: 8px; }
  .filtro-tipo { max-width: none; }
}
</style>
