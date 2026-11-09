<script setup lang="ts">
import { computed, ref } from 'vue'
import CajaPostearPago from "@app/components/caja/sesion/CajaPostearPago.vue";
definePageMeta({
  layout: 'caja-loyout',
})

const route = useRoute()

const slug = computed(() => String(route.params.slug || ''))

type Seccion =
    | 'inicio'
    | 'pago'
    | 'egresos'
    | 'historial'
    | 'caja-chica'
    | 'depositos'
    | 'cierre'
    | 'cierres'

interface Movimiento {
  id: number
  hora: string
  tipo: string
  referencia: string
  descripcion: string
  monto: number
  naturaleza: 'ingreso' | 'egreso'
}

const seccionActual = ref<Seccion>('inicio')

const menu: {
  id: Seccion
  titulo: string
  descripcion: string
  icono: string
}[] = [
  {
    id: 'inicio',
    titulo: 'Inicio',
    descripcion: 'Resumen general de la caja',
    icono: 'mdi-view-dashboard-outline',
  },
  {
    id: 'pago',
    titulo: 'Postear pago',
    descripcion: 'Registrar pagos de clientes',
    icono: 'mdi-cash-plus',
  },
  {
    id: 'egresos',
    titulo: 'Egresos',
    descripcion: 'Registrar salidas de efectivo',
    icono: 'mdi-cash-minus',
  },
  {
    id: 'historial',
    titulo: 'Historial de hoy',
    descripcion: 'Movimientos del día',
    icono: 'mdi-history',
  },
  {
    id: 'caja-chica',
    titulo: 'Caja chica',
    descripcion: 'Control de gastos menores',
    icono: 'mdi-wallet-outline',
  },
  {
    id: 'depositos',
    titulo: 'Depósito de cliente',
    descripcion: 'Registrar depósitos',
    icono: 'mdi-bank-transfer-in',
  },
  {
    id: 'cierre',
    titulo: 'Hacer cierre',
    descripcion: 'Realizar arqueo y cierre',
    icono: 'mdi-lock-check-outline',
  },
  {
    id: 'cierres',
    titulo: 'Historial de cierres',
    descripcion: 'Consultar cierres anteriores',
    icono: 'mdi-clipboard-text-clock-outline',
  },
]

const movimientos = ref<Movimiento[]>([
  {
    id: 1,
    hora: '10:42 AM',
    tipo: 'Pago',
    referencia: 'REC-10582',
    descripcion: 'Abono de cliente',
    monto: 2850,
    naturaleza: 'ingreso',
  },
  {
    id: 2,
    hora: '10:18 AM',
    tipo: 'Egreso',
    referencia: 'EGR-00214',
    descripcion: 'Gastos operativos',
    monto: 450,
    naturaleza: 'egreso',
  },
  {
    id: 3,
    hora: '09:35 AM',
    tipo: 'Depósito',
    referencia: 'DEP-00185',
    descripcion: 'Depósito de cliente',
    monto: 5000,
    naturaleza: 'ingreso',
  },
  {
    id: 4,
    hora: '08:50 AM',
    tipo: 'Pago',
    referencia: 'REC-10581',
    descripcion: 'Pago de cuota',
    monto: 1750,
    naturaleza: 'ingreso',
  },
])

const saldoInicial = ref(12500)

const ingresosHoy = computed(() =>
    movimientos.value
        .filter(m => m.naturaleza === 'ingreso')
        .reduce((total, m) => total + m.monto, 0)
)

const egresosHoy = computed(() =>
    movimientos.value
        .filter(m => m.naturaleza === 'egreso')
        .reduce((total, m) => total + m.monto, 0)
)

const saldoActual = computed(() =>
    saldoInicial.value + ingresosHoy.value - egresosHoy.value
)

const moneda = (valor: number) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
      minimumFractionDigits: 2,
    }).format(valor)

const tituloSeccion = computed(
    () => menu.find(item => item.id === seccionActual.value)?.titulo || 'Inicio'
)

const cambiarSeccion = (id: Seccion) => {
  seccionActual.value = id
}
</script>

<template>
  <div class="caja-page" :class="{ 'modo-operacion': seccionActual !== 'inicio' }">
    <div class="caja-container">

      <!-- CABECERA -->
      <header class="caja-header">
        <div class="d-flex align-center ga-3">
          <div class="caja-brand-icon">
            <v-icon icon="mdi-cash-register" size="27" />
          </div>

          <div>
            <div class="caja-eyebrow">TILK · ADMINISTRACIÓN</div>
            <h1 class="caja-title">Caja</h1>
            <div class="caja-subtitle">
              Panel de operaciones y movimientos
            </div>
          </div>
        </div>

        <div class="d-flex align-center ga-2 flex-wrap">
          <v-chip
              color="success"
              variant="tonal"
              size="small"
              prepend-icon="mdi-circle-small"
          >
            Sesión abierta
          </v-chip>

          <v-chip
              variant="outlined"
              size="small"
              prepend-icon="mdi-cash-register"
          >
            {{ slug.slice(0, 8) }}…
          </v-chip>
        </div>
      </header>

      <!-- RESUMEN -->
      <div class="resumen-grid" :class="{ 'resumen-compacto': seccionActual !== 'inicio' }">
        <div class="resumen-card resumen-principal">
          <div class="resumen-label">
            <v-icon icon="mdi-wallet-outline" size="19" />
            Efectivo disponible
          </div>

          <div class="saldo-valor">
            {{ moneda(saldoActual) }}
          </div>

          <div class="resumen-pie">
            <v-icon icon="mdi-check-circle-outline" size="16" />
            Saldo estimado de la caja
          </div>
        </div>

        <div class="resumen-card">
          <div class="resumen-label">
            <v-icon icon="mdi-arrow-down-circle-outline" color="success" size="20" />
            Ingresos de hoy
          </div>
          <div class="resumen-valor">
            {{ moneda(ingresosHoy) }}
          </div>
          <div class="resumen-detalle">Entradas registradas</div>
        </div>

        <div class="resumen-card">
          <div class="resumen-label">
            <v-icon icon="mdi-arrow-up-circle-outline" color="error" size="20" />
            Egresos de hoy
          </div>
          <div class="resumen-valor">
            {{ moneda(egresosHoy) }}
          </div>
          <div class="resumen-detalle">Salidas registradas</div>
        </div>

        <div class="resumen-card">
          <div class="resumen-label">
            <v-icon icon="mdi-swap-horizontal" color="primary" size="20" />
            Movimientos
          </div>
          <div class="resumen-valor">
            {{ movimientos.length }}
          </div>
          <div class="resumen-detalle">Operaciones realizadas hoy</div>
        </div>
      </div>

      <!-- CONTENIDO -->
      <div class="caja-workspace">

        <!-- MENÚ -->
        <aside class="caja-sidebar">
          <div class="sidebar-heading">OPERACIONES</div>

          <button
              v-for="item in menu"
              :key="item.id"
              type="button"
              class="sidebar-item"
              :class="{ 'sidebar-item-active': seccionActual === item.id }"
              @click="cambiarSeccion(item.id)"
          >
            <v-icon :icon="item.icono" size="21" />

            <span class="sidebar-item-text">
              <strong>{{ item.titulo }}</strong>
              <small>{{ item.descripcion }}</small>
            </span>

            <v-icon icon="mdi-chevron-right" size="18" class="sidebar-arrow" />
          </button>
        </aside>

        <!-- ÁREA PRINCIPAL -->
        <main class="caja-content">
          <div class="content-header">
            <div>
              <div class="content-eyebrow">ESPACIO DE TRABAJO</div>
              <h2>{{ tituloSeccion }}</h2>
            </div>
          </div>

          <!-- INICIO -->
          <template v-if="seccionActual === 'inicio'">
            <div class="section-caption">
              Selecciona una operación para comenzar.
            </div>

            <div class="acciones-grid">
              <button
                  v-for="item in menu.filter(m => m.id !== 'inicio')"
                  :key="item.id"
                  type="button"
                  class="accion-card"
                  @click="cambiarSeccion(item.id)"
              >
                <span class="accion-icono">
                  <v-icon :icon="item.icono" size="25" />
                </span>

                <span class="accion-titulo">{{ item.titulo }}</span>
                <span class="accion-descripcion">{{ item.descripcion }}</span>

                <v-icon
                    icon="mdi-arrow-top-right"
                    size="18"
                    class="accion-flecha"
                />
              </button>
            </div>

            <div class="historial-panel">
              <div class="panel-header">
                <div>
                  <h3>Últimos movimientos</h3>
                  <p>Actividad reciente de la caja</p>
                </div>

                <v-btn
                    variant="text"
                    color="deep-orange-darken-2"
                    size="small"
                    append-icon="mdi-arrow-right"
                    @click="cambiarSeccion('historial')"
                >
                  Ver todos
                </v-btn>
              </div>

              <div class="movimientos-lista">
                <div
                    v-for="movimiento in movimientos"
                    :key="movimiento.id"
                    class="movimiento-fila"
                >
                  <div
                      class="movimiento-icono"
                      :class="movimiento.naturaleza"
                  >
                    <v-icon
                        :icon="movimiento.naturaleza === 'ingreso'
                        ? 'mdi-arrow-down-left'
                        : 'mdi-arrow-up-right'"
                        size="21"
                    />
                  </div>

                  <div class="movimiento-info">
                    <strong>{{ movimiento.tipo }}</strong>
                    <small>
                      {{ movimiento.referencia }} · {{ movimiento.descripcion }}
                    </small>
                  </div>

                  <div class="movimiento-derecha">
                    <strong
                        :class="movimiento.naturaleza === 'ingreso'
                        ? 'monto-ingreso'
                        : 'monto-egreso'"
                    >
                      {{ movimiento.naturaleza === 'ingreso' ? '+' : '-' }}
                      {{ moneda(movimiento.monto) }}
                    </strong>
                    <small>{{ movimiento.hora }}</small>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <CajaPostearPago v-else-if="seccionActual === 'pago'" />

          <!-- SECCIONES FUTURAS -->
          <div v-else class="seccion-placeholder">
            <div class="placeholder-icono">
              <v-icon
                  :icon="menu.find(m => m.id === seccionActual)?.icono"
                  size="36"
              />
            </div>

            <h3>{{ tituloSeccion }}</h3>

            <p>
              Aquí cargaremos el componente correspondiente a esta operación,
              conectado a los servicios de NestJS.
            </p>

            <v-chip color="deep-orange" variant="tonal" size="small">
              Pendiente de implementación
            </v-chip>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.caja-page {
  min-height: 100vh;
  background: #fafbfc;
  color: #20242c;
  padding: 24px;
}

.caja-container {
  max-width: 1560px;
  margin: 0 auto;
}

.caja-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.caja-brand-icon {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  background: #fff0e7;
  color: #d96922;
  display: flex;
  align-items: center;
  justify-content: center;
}

.caja-eyebrow,
.content-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.3px;
  color: #d36a2d;
}

.caja-title {
  font-size: 27px;
  font-weight: 800;
  line-height: 1.25;
}

.caja-subtitle {
  color: #7b8290;
  font-size: 13px;
  margin-top: 3px;
}

.resumen-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 0.8fr;
  gap: 14px;
  margin-bottom: 20px;
}

.resumen-card {
  min-width: 0;
  background: white;
  border: 1px solid #eceef1;
  border-radius: 16px;
  padding: 21px;
}

.resumen-principal {
  background: #fff8f3;
  border-color: #f8dfcc;
}

.resumen-label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12px;
  color: #707786;
  font-weight: 600;
  margin-bottom: 17px;
}

.saldo-valor {
  font-size: clamp(23px, 2.3vw, 35px);
  font-weight: 800;
  letter-spacing: -1px;
  color: #b95517;
  overflow-wrap: anywhere;
}

.resumen-valor {
  font-size: clamp(19px, 1.8vw, 27px);
  font-weight: 800;
  letter-spacing: -0.5px;
  overflow-wrap: anywhere;
}

.resumen-pie,
.resumen-detalle {
  margin-top: 11px;
  color: #89909b;
  font-size: 11px;
}

.resumen-pie {
  display: flex;
  align-items: center;
  gap: 5px;
}

.caja-workspace {
  display: grid;
  grid-template-columns: 275px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.caja-sidebar,
.caja-content {
  background: white;
  border: 1px solid #eceef1;
  border-radius: 17px;
}

.caja-sidebar {
  padding: 14px 10px;
}

.sidebar-heading {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
  color: #a2a8b1;
  padding: 13px 13px 15px;
}

.sidebar-item {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  border-radius: 11px;
  color: #737b87;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.sidebar-item:hover {
  background: #f9f9fa;
  color: #333;
}

.sidebar-item-active {
  background: #fff0e6 !important;
  color: #cb621f !important;
}

.sidebar-item-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.sidebar-item-text strong {
  font-size: 12px;
  font-weight: 700;
}

.sidebar-item-text small {
  font-size: 10px;
  color: #9aa0aa;
}

.sidebar-arrow {
  opacity: 0.45;
}

.caja-content {
  min-height: 530px;
  padding: 26px;
  min-width: 0;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 9px;
}

.content-header h2 {
  font-size: 23px;
  font-weight: 800;
  margin-top: 5px;
}

.section-caption {
  color: #8a919c;
  font-size: 12px;
  margin-bottom: 22px;
}

.acciones-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.accion-card {
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: left;
  align-items: flex-start;
  min-height: 150px;
  padding: 19px;
  border: 1px solid #eceef1;
  background: white;
  border-radius: 13px;
  cursor: pointer;
  transition: 0.15s ease;
}

.accion-card:hover {
  border-color: #edb98f;
  background: #fffaf6;
  transform: translateY(-2px);
}

.accion-icono {
  width: 43px;
  height: 43px;
  border-radius: 11px;
  background: #fff1e7;
  color: #d46d2c;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
}

.accion-titulo {
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 5px;
}

.accion-descripcion {
  font-size: 10px;
  color: #9ba1aa;
  line-height: 1.5;
}

.accion-flecha {
  position: absolute;
  right: 14px;
  top: 15px;
  color: #b7bcc4;
}

.historial-panel {
  border: 1px solid #eceef1;
  border-radius: 14px;
  margin-top: 24px;
  overflow: hidden;
}

.panel-header {
  padding: 19px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.panel-header h3 {
  font-size: 15px;
  font-weight: 800;
}

.panel-header p {
  font-size: 11px;
  color: #9299a4;
  margin-top: 4px;
}

.movimiento-fila {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 19px;
  border-top: 1px solid #f0f1f3;
}

.movimiento-icono {
  width: 39px;
  height: 39px;
  flex-shrink: 0;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.movimiento-icono.ingreso {
  background: #eaf8ef;
  color: #29965b;
}

.movimiento-icono.egreso {
  background: #fff0ee;
  color: #d15b4e;
}

.movimiento-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.movimiento-info strong {
  font-size: 12px;
}

.movimiento-info small,
.movimiento-derecha small {
  color: #969da7;
  font-size: 10px;
}

.movimiento-derecha {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.movimiento-derecha strong {
  font-size: 12px;
  white-space: nowrap;
}

.monto-ingreso {
  color: #25945b;
}

.monto-egreso {
  color: #d65c50;
}

.seccion-placeholder {
  min-height: 390px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 13px;
  padding: 30px;
}

.placeholder-icono {
  width: 75px;
  height: 75px;
  border-radius: 20px;
  background: #fff1e7;
  color: #d56a28;
  display: flex;
  align-items: center;
  justify-content: center;
}

.seccion-placeholder h3 {
  font-size: 20px;
  font-weight: 800;
}

.seccion-placeholder p {
  max-width: 370px;
  color: #9299a4;
  font-size: 13px;
  line-height: 1.7;
}

@media (max-width: 1200px) {
  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .acciones-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 850px) {
  .caja-page {
    padding: 16px;
  }

  .caja-workspace {
    grid-template-columns: 1fr;
  }

  .caja-sidebar {
    display: flex;
    overflow-x: auto;
    gap: 7px;
    padding: 10px;
  }

  .sidebar-heading,
  .sidebar-arrow,
  .sidebar-item-text small {
    display: none;
  }

  .sidebar-item {
    flex: 0 0 auto;
    width: auto;
    white-space: nowrap;
    padding: 11px 14px;
  }

  .sidebar-item-text {
    flex: unset;
  }

  .acciones-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .caja-page {
    padding: 12px;
  }

  .caja-title {
    font-size: 23px;
  }

  .resumen-grid {
    gap: 9px;
  }

  .resumen-card {
    padding: 14px;
    border-radius: 12px;
  }

  .resumen-principal {
    grid-column: 1 / -1;
  }

  .resumen-label {
    font-size: 10px;
  }

  .resumen-valor {
    font-size: 20px;
  }

  .caja-content {
    padding: 16px;
  }

  .acciones-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .accion-card {
    min-height: 140px;
    padding: 14px;
  }

  .movimiento-fila {
    padding: 13px;
    gap: 9px;
  }

  .movimiento-derecha strong {
    font-size: 11px;
  }

  .movimiento-info small {
    overflow-wrap: anywhere;
  }
}

/* Diseño adaptativo: dashboard amplio, operaciones compactas */
.caja-page, .caja-container, .caja-workspace, .caja-content { min-width: 0; }
.caja-page { padding: 20px clamp(12px, 2vw, 28px); }
.caja-header { margin-bottom: 18px; }
.caja-header > * { min-width: 0; }
.caja-header .v-chip { max-width: min(100%, 230px); }
.caja-header .v-chip :deep(.v-chip__content) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.resumen-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.resumen-card { overflow: hidden; }
.resumen-label { min-width: 0; line-height: 1.35; }
.resumen-compacto { gap: 9px; margin-bottom: 14px; }
.resumen-compacto .resumen-card { display: flex; flex-direction: column; justify-content: center; padding: 11px 15px; border-radius: 11px; min-height: 73px; }
.resumen-compacto .resumen-label { margin-bottom: 4px; font-size: 10px; gap: 6px; }
.resumen-compacto .resumen-label :deep(.v-icon) { font-size: 15px !important; }
.resumen-compacto .saldo-valor,
.resumen-compacto .resumen-valor { font-size: clamp(15px, 1.35vw, 20px); line-height: 1.2; letter-spacing: -.4px; overflow-wrap: anywhere; }
.resumen-compacto .resumen-pie,
.resumen-compacto .resumen-detalle { display: none; }
.modo-operacion .caja-workspace { grid-template-columns: 215px minmax(0, 1fr); gap: 13px; }
.modo-operacion .caja-sidebar { padding: 10px 7px; }
.modo-operacion .sidebar-item { padding: 11px 9px; gap: 9px; }
.modo-operacion .sidebar-item :deep(.v-icon) { font-size: 18px !important; flex-shrink: 0; }
.modo-operacion .sidebar-item-text small { font-size: 9px; }
.modo-operacion .caja-content { padding: clamp(14px, 1.6vw, 22px); }
.modo-operacion .content-header { margin-bottom: 17px; }
.modo-operacion .content-header h2 { font-size: 20px; }
@media (max-width: 1050px) {
  .caja-workspace, .modo-operacion .caja-workspace { grid-template-columns: 1fr; }
  .caja-sidebar, .modo-operacion .caja-sidebar { display: flex; gap: 5px; overflow-x: auto; padding: 8px; scrollbar-width: thin; }
  .sidebar-heading, .sidebar-arrow, .sidebar-item-text small { display: none !important; }
  .sidebar-item, .modo-operacion .sidebar-item { flex: 0 0 auto; width: auto; padding: 10px 12px; }
  .sidebar-item-text { flex: none; }
}
@media (max-width: 700px) {
  .resumen-grid, .resumen-compacto { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .resumen-compacto .resumen-principal { grid-column: auto; }
  .resumen-compacto .resumen-card { padding: 10px; min-height: 68px; }
  .resumen-compacto .saldo-valor, .resumen-compacto .resumen-valor { font-size: 16px; }
  .caja-header { align-items: flex-start; }
  .caja-header > .d-flex:last-child { max-width: 100%; }
  .caja-content { padding: 14px; }
  .acciones-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 420px) {
  .caja-page { padding: 9px; }
  .caja-header .caja-subtitle { font-size: 11px; }
  .resumen-grid { gap: 7px; }
  .resumen-compacto .resumen-label { font-size: 9px; }
  .content-header { align-items: flex-start; }
}

</style>

```
