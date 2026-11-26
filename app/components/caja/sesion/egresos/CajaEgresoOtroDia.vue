<template>
  <section class="egreso-historico">
    <div class="pasos">
      <div v-for="item in pasos" :key="item.numero" class="paso"
           :class="{ activo: paso === item.numero, completado: paso > item.numero }">
        <div class="paso-numero">
          <v-icon v-if="paso > item.numero" icon="mdi-check" size="18" />
          <span v-else>{{ item.numero }}</span>
        </div>
        <span>{{ item.nombre }}</span>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" density="compact"
             closable class="mb-4" @click:close="error = ''">
      {{ error }}
    </v-alert>

    <v-alert v-if="mensaje" type="success" variant="tonal" density="compact"
             closable class="mb-4" @click:close="mensaje = ''">
      {{ mensaje }}
    </v-alert>

    <!-- PASO 1: SELECCIONAR FECHA -->
    <div v-if="paso === 1" class="panel-fecha">
      <v-icon icon="mdi-calendar-search" size="48" color="primary" />

      <h3>Seleccionar cierre de caja</h3>
      <p>Selecciona la fecha del cierre que deseas liquidar.</p>

      <v-text-field
          v-model="fechaCierre"
          label="Fecha del cierre"
          type="date"
          :max="fechaMaxima"
          variant="outlined"
          density="comfortable"
          hide-details
          :disabled="consultando"
          class="campo-fecha"
          @keyup.enter="consultarCierre"
      />

      <v-btn color="primary" prepend-icon="mdi-magnify"
             :loading="consultando" :disabled="!fechaCierre"
             @click="consultarCierre">
        Consultar cierre
      </v-btn>
    </div>

    <!-- PASOS 2 Y 3: INFORMACIÓN DEL CIERRE -->
    <div v-if="paso >= 2 && cierre">
      <div class="encabezado-cierre">
        <div>
          <h3>Cierre del {{ formatearFecha(cierre.fecha) }}</h3>
          <p>{{ cierre.sucursal }} · {{ cierre.caja?.codigo }}</p>
        </div>

        <v-chip :color="saldoPendiente === 0 ? 'success' : 'warning'"
                variant="tonal" size="small">
          {{ saldoPendiente === 0 ? 'Liquidado' : 'Pendiente de liquidar' }}
        </v-chip>
      </div>

      <!-- SALDOS -->
      <div class="resumen-saldos">
        <div class="saldo-card">
          <span>Saldo inicial</span>
          <strong>{{ moneda(saldoInicial) }}</strong>
        </div>

        <div class="saldo-card liquidado">
          <span>Total liquidado</span>
          <strong>{{ moneda(saldoLiquidado) }}</strong>
        </div>

        <div class="saldo-card pendiente">
          <span>Saldo pendiente</span>
          <strong>{{ moneda(saldoPendiente) }}</strong>
        </div>
      </div>

      <div class="progreso-panel">
        <div class="progreso-texto">
          <span>Liquidación del cierre</span>
          <strong>{{ porcentajeLiquidado.toFixed(1) }}%</strong>
        </div>

        <v-progress-linear
            :model-value="porcentajeLiquidado"
            color="success"
            bg-color="grey-lighten-3"
            height="10"
            rounded
        />
      </div>

      <!-- PASO 2: DETALLES -->
      <div v-if="paso === 2" class="detalle-panel">
        <h4>Información del cierre</h4>

        <div class="detalle-grid">
          <div class="detalle-item">
            <span>Usuario responsable</span>
            <strong>{{ cierre.usuario || 'No registrado' }}</strong>
          </div>

          <div class="detalle-item">
            <span>Total de ingresos</span>
            <strong>{{ moneda(cierre.total) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Ingresos en efectivo</span>
            <strong>{{ moneda(cierre.ingreso) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Total egresos</span>
            <strong>{{ moneda(cierre.egreso) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Efectivo esperado</span>
            <strong>{{ moneda(cierre.efectivo) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Efectivo declarado</span>
            <strong>{{ moneda(cierre.efectivo_declarado) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Descuadre</span>
            <strong>{{ moneda(cierre.descuadre) }}</strong>
          </div>

          <div class="detalle-item">
            <span>Revisión de auditoría</span>
            <strong>{{ cierre.revisado ? 'Revisado' : 'Pendiente' }}</strong>
          </div>
        </div>

        <div v-if="cierre.observacion" class="observacion-cierre">
          <span>Observación del cierre</span>
          <p>{{ cierre.observacion }}</p>
        </div>

        <v-alert v-if="saldoPendiente === 0"
                 type="success" variant="tonal" density="compact" class="mt-4">
          Este cierre ya fue liquidado completamente.
        </v-alert>

        <div class="acciones">
          <v-btn variant="outlined" prepend-icon="mdi-arrow-left"
                 @click="reiniciar">
            Cambiar fecha
          </v-btn>

          <v-btn v-if="saldoPendiente > 0"
                 color="primary" append-icon="mdi-arrow-right"
                 @click="prepararDeposito">
            Registrar depósito
          </v-btn>
        </div>
      </div>

      <!-- PASO 3: FORMULARIO COMPARTIDO -->
      <div v-if="paso === 3" class="formulario-panel">
        <v-alert type="info" variant="tonal" density="compact" class="mb-4">
          Este depósito corresponde a un cierre anterior y no descontará
          nuevamente efectivo de la caja actual.
        </v-alert>

        <CajaEgresoFormulario
            :key="`${fechaCierre}-${versionFormulario}`"
            :slug="slug"
            tipo-egreso="OTRO_DIA"
            :fecha="fechaCierre"
            :saldo-disponible="saldoPendiente"
            endpoint="/caja/egresos/otro-dia"
            :nombre-archivo="`deposito-${fechaCierre}`"
            @registrado="egresoRegistrado"
            @ir-inicio="regresarDetalles"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { CajaService } from '@app/services/caja/caja.service'
import CajaEgresoFormulario from './CajaEgresoFormulario.vue'

interface Props {
  slug?: string
}

interface DetalleCierre {
  fecha: string
  caja?: {
    slug?: string
    codigo?: string
    numero?: string | number
  }
  sucursal?: string
  usuario?: string
  total?: string | number
  ingreso?: string | number
  egreso?: string | number
  efectivo?: string | number
  efectivo_declarado?: string | number
  descuadre?: string | number
  total_acumulado_h: string | number
  total_acumulado: string | number
  observacion?: string | null
  revisado?: boolean
  liquidado?: boolean
}

interface RespuestaDeposito {
  success: boolean
  message?: string
  data?: {
    fecha_cierre: string
    fecha_deposito: string
    referencia: string
    monto: number
    total_acumulado_h: string
    saldo_anterior: string
    total_acumulado: string
    liquidado: boolean
  }
}

const props = withDefaults(defineProps<Props>(), {
  slug: '',
})

const emit = defineEmits<{
  registrado: [respuesta: unknown]
}>()

const { $api2 } = useNuxtApp()
const cajaService = CajaService()

const pasos = [
  { numero: 1, nombre: 'Seleccionar fecha' },
  { numero: 2, nombre: 'Detalles del cierre' },
  { numero: 3, nombre: 'Registrar depósito' },
]

const paso = ref(1)
const consultando = ref(false)
const error = ref('')
const mensaje = ref('')
const cierre = ref<DetalleCierre | null>(null)
const fechaCierre = ref('')
const versionFormulario = ref(0)

let componenteActivo = true
let ultimaConsulta = 0

// ==========================================
// FECHAS DE HONDURAS
// ==========================================

const obtenerFechaHonduras = (): string => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const valor = (tipo: string) => partes.find(p => p.type === tipo)?.value ?? ''

  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

const hoy = ref(obtenerFechaHonduras())

const fechaMaxima = computed(() => {
  const fecha = new Date(`${hoy.value}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() - 1)
  return fecha.toISOString().slice(0, 10)
})

const fechaValida = (valor: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false

  const fecha = new Date(`${valor}T00:00:00Z`)

  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor
}

const formatearFecha = (fecha?: string): string => {
  if (!fecha) return '—'

  const [anio, mes, dia] = fecha.slice(0, 10).split('-')

  return `${dia}/${mes}/${anio}`
}

// ==========================================
// MONTOS Y SALDOS
// ==========================================

const numero = (valor: unknown): number => {
  const resultado = Number(valor ?? 0)
  return Number.isFinite(resultado) ? resultado : 0
}

const centavos = (valor: unknown): number => Math.round(numero(valor) * 100)

const moneda = (valor: unknown): string => {
  return `L. ${numero(valor).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

const saldoInicial = computed(() => numero(cierre.value?.total_acumulado_h))
const saldoPendiente = computed(() => numero(cierre.value?.total_acumulado))

const saldoLiquidado = computed(() => {
  return (centavos(saldoInicial.value) - centavos(saldoPendiente.value)) / 100
})

const porcentajeLiquidado = computed(() => {
  if (saldoInicial.value <= 0) return saldoPendiente.value === 0 ? 100 : 0

  return Math.min(100, Math.max(0, saldoLiquidado.value / saldoInicial.value * 100))
})

// ==========================================
// MANEJO DE ERRORES
// ==========================================

const obtenerMensajeError = (excepcion: unknown): string => {
  const respuesta = excepcion as {
    response?: {
      data?: {
        message?: string | string[]
        msg?: string
      }
    }
    message?: string
  }

  const contenido = respuesta.response?.data

  if (Array.isArray(contenido?.message)) return contenido.message.join(', ')

  return contenido?.message || contenido?.msg || respuesta.message || 'No fue posible completar la operación.'
}

// ==========================================
// CONSULTAR CIERRE HISTÓRICO
// ==========================================

const consultarCierre = async (conservarMensaje = false) => {
  if (consultando.value) return

  error.value = ''

  if (!conservarMensaje) mensaje.value = ''

  hoy.value = obtenerFechaHonduras()

  if (!fechaValida(fechaCierre.value) || fechaCierre.value >= hoy.value) {
    error.value = 'Selecciona una fecha anterior al día de hoy.'
    return
  }

  const consulta = ++ultimaConsulta
  const fecha = fechaCierre.value

  consultando.value = true

  try {
    const { data } = await $api2.get<{
      success: boolean
      message?: string
      data: DetalleCierre
    }>(`/caja/historial-cierres/${encodeURIComponent(fecha)}`, {
      headers: cajaService.headersSesionCaja(),
    })

    if (!componenteActivo || consulta !== ultimaConsulta) return

    if (!data?.success || !data.data) {
      throw new Error(data?.message || 'No se encontró el cierre seleccionado.')
    }

    const detalle = data.data

    if (detalle.fecha !== fecha) {
      throw new Error('La fecha del cierre recibido no coincide con la seleccionada.')
    }

    if (detalle.caja?.slug && detalle.caja.slug !== props.slug) {
      throw new Error('El cierre no pertenece a la caja activa.')
    }

    if (
        detalle.total_acumulado_h == null
        || detalle.total_acumulado == null
        || !Number.isFinite(Number(detalle.total_acumulado_h))
        || !Number.isFinite(Number(detalle.total_acumulado))
        || Number(detalle.total_acumulado_h) < 0
        || Number(detalle.total_acumulado) < 0
    ) {
      throw new Error('El cierre contiene saldos inválidos.')
    }

    cierre.value = detalle
    paso.value = 2

  } catch (excepcion) {
    if (componenteActivo && consulta === ultimaConsulta) {
      error.value = obtenerMensajeError(excepcion)
    }
  } finally {
    if (consulta === ultimaConsulta) consultando.value = false
  }
}

// ==========================================
// PREPARAR DEPÓSITO
// ==========================================

const prepararDeposito = () => {
  if (!cierre.value || saldoPendiente.value <= 0 || consultando.value) return

  error.value = ''
  mensaje.value = ''
  versionFormulario.value++
  paso.value = 3
}

// ==========================================
// DEPÓSITO REGISTRADO
// ==========================================

const egresoRegistrado = async (respuesta: unknown) => {
  if (!componenteActivo) return

  const resultado = respuesta as RespuestaDeposito

  if (!resultado?.success) {
    error.value = resultado?.message || 'No fue posible confirmar el depósito.'
    return
  }

  if (
      cierre.value
      && resultado.data
      && resultado.data.fecha_cierre === fechaCierre.value
      && resultado.data.total_acumulado != null
      && Number.isFinite(Number(resultado.data.total_acumulado))
      && Number(resultado.data.total_acumulado) >= 0
  ) {
    cierre.value = {
      ...cierre.value,
      total_acumulado_h: resultado.data.total_acumulado_h,
      total_acumulado: resultado.data.total_acumulado,
      liquidado: resultado.data.liquidado,
    }
  } else {
    // Evitar permitir otro depósito con un saldo desactualizado.
    cierre.value = null
    paso.value = 1
  }

  mensaje.value = resultado.message || 'Depósito registrado correctamente.'
  error.value = ''

  if (cierre.value) paso.value = 2

  await consultarCierre(true)

  if (componenteActivo) emit('registrado', respuesta)
}

// ==========================================
// NAVEGACIÓN
// ==========================================

const regresarDetalles = () => {
  error.value = ''
  paso.value = cierre.value ? 2 : 1
}

const reiniciar = () => {
  ultimaConsulta++

  paso.value = 1
  cierre.value = null
  fechaCierre.value = ''
  error.value = ''
  mensaje.value = ''
  consultando.value = false
}

onBeforeUnmount(() => {
  componenteActivo = false
  ultimaConsulta++
})
</script>

<style scoped>
.egreso-historico {
  width: 100%;
  min-width: 0;
  color: #1e344f;
}

.pasos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 24px;
}

.paso {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px 8px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #94a3b8;
  font-size: 12px;
  font-weight: 650;
}

.paso-numero {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.paso.activo {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
}

.paso.activo .paso-numero {
  background: #2563eb;
  color: white;
}

.paso.completado {
  color: #15803d;
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.paso.completado .paso-numero {
  background: #16a34a;
  color: white;
}

.panel-fecha {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 35px 15px;
  gap: 13px;
  text-align: center;
}

.panel-fecha h3 {
  font-size: 19px;
  margin: 0;
}

.panel-fecha p {
  font-size: 13px;
  color: #64748b;
  margin: 0;
}

.campo-fecha {
  width: 100%;
  max-width: 340px;
  margin: 8px 0;
}

.encabezado-cierre {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 17px;
}

.encabezado-cierre h3 {
  margin: 0;
  font-size: 19px;
}

.encabezado-cierre p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #64748b;
}

.resumen-saldos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.saldo-card {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 17px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.saldo-card span {
  font-size: 12px;
  color: #64748b;
}

.saldo-card strong {
  font-size: clamp(17px, 2vw, 25px);
  font-weight: 800;
  overflow-wrap: anywhere;
}

.saldo-card.liquidado {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;
}

.saldo-card.pendiente {
  background: #fffbeb;
  border-color: #fde68a;
  color: #a16207;
}

.progreso-panel {
  margin: 16px 0 22px;
}

.progreso-texto {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  color: #64748b;
}

.detalle-panel,
.formulario-panel {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.detalle-panel h4 {
  font-size: 15px;
  margin: 0 0 18px;
}

.detalle-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.detalle-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-bottom: 10px;
  border-bottom: 1px solid #edf2f7;
}

.detalle-item span {
  font-size: 12px;
  color: #64748b;
}

.detalle-item strong {
  font-size: 14px;
}

.observacion-cierre {
  margin-top: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
}

.observacion-cierre span {
  font-size: 11px;
  color: #64748b;
}

.observacion-cierre p {
  margin: 5px 0 0;
  font-size: 13px;
}

.acciones {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

@media (max-width: 600px) {
  .pasos {
    gap: 6px;
  }

  .paso {
    flex-direction: column;
    text-align: center;
    font-size: 10px;
    gap: 5px;
  }

  .resumen-saldos {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .saldo-card {
    padding: 12px;
  }

  .saldo-card.pendiente {
    grid-column: 1 / -1;
  }

  .detalle-panel,
  .formulario-panel {
    padding: 12px;
  }

  .acciones > * {
    flex: 1;
  }
}
</style>