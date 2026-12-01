<script setup lang="ts">
import DepositoCliente from '~/components/caja/sesion/DepositoCliente.vue'
import CajaChicaTk2 from '~/components/caja/sesion/CajaChicaTk2.vue'
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import CajaPostearPago from '@app/components/caja/sesion/CajaPostearPago.vue'
import CajaInicio from '@app/components/caja/sesion/CajaInicio.vue'
import { useCajaStore} from "@app/store/caja/caja.store";
import CajaHistorialHoy from '@app/components/caja/sesion/CajaHistorialHoy.vue'
import CajaEgresos from "@app/components/caja/sesion/CajaEgresos.vue";
import CajaVentaContado from "@app/components/caja/sesion/CajaVentaContado.vue";
import CajaAnticiposPendientes from '~/components/caja/sesion/CajaAnticiposPendientes.vue'
import CajaAnticipo from "@app/components/caja/sesion/CajaAnticipo.vue";
import CajaCierre from "@app/components/caja/sesion/CajaCierre.vue";
import CajaHistorialCierres from '@app/components/caja/sesion/CajaHistorialCierres.vue';

definePageMeta({
  layout: 'caja-loyout',
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))

type Seccion =
    | 'inicio'
    | 'pago'
    | 'historial'
    | 'egresos'
    | 'caja-chica'
    | 'venta-contado'
    | 'depositos'
    | 'cierre'
    | 'configuracion'
    | 'anticipo'
    | 'anticipos_pendientes'
    | 'historial_cierres'

const cajaStore = useCajaStore()

const seccionActual = ref<Seccion>('inicio')

watch(slug, (nuevo, anterior) => {
  if (nuevo !== anterior) {
    cajaStore.limpiar()
    seccionActual.value = 'inicio'
  }
})
const menuMovil = ref(false)
const ahora = ref(new Date())
let reloj: ReturnType<typeof setInterval> | null = null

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
    titulo: 'Postear cuentas',
    descripcion: 'Registrar pagos de clientes',
    icono: 'mdi-cash-plus',
  },
  {
    id: 'venta-contado',
    titulo: 'Crear venta de contado',
    descripcion: 'Registrar una venta de contado',
    icono: 'mdi-cart-outline',
  },
  {
    id: 'anticipo',
    titulo: 'Crear Anticipo',
    descripcion: 'Registrar anticipos de clientes',
    icono: 'mdi-cash-plus',
  },
  {
    id: 'anticipos_pendientes',
    titulo: 'Anticipos pendientes de liquidar',
    descripcion: 'Consultar notas de crédito pendientes de la sucursal',
    icono: 'mdi-cash-clock',
  },
  {
    id: 'historial',
    titulo: 'Transacciones de hoy',
    descripcion: 'Movimientos del día',
    icono: 'mdi-history',
  },
  {
    id: 'egresos',
    titulo: 'Egresos',
    descripcion: 'Registrar salidas de efectivo',
    icono: 'mdi-cash-minus',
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
    id: 'historial_cierres',
    titulo: 'Historial de Cierres',
    descripcion: 'Revisar Cierres',
    icono: 'mdi-lock-check-outline',
  },
  {
    id: 'configuracion',
    titulo: 'Configuración',
    descripcion: 'Opciones de la caja',
    icono: 'mdi-cog-outline',
  },
]

const navegacionInferior: Seccion[] = [
  'inicio',
  'pago',
  'historial',
  'egresos',
]

const tituloSeccion = computed(
    () => menu.find(item => item.id === seccionActual.value)?.titulo || 'Inicio',
)

const descripcionSeccion = computed(
    () => menu.find(item => item.id === seccionActual.value)?.descripcion || '',
)

const fechaActual = computed(() =>
    new Intl.DateTimeFormat('es-HN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(ahora.value),
)

const horaActual = computed(() =>
    new Intl.DateTimeFormat('es-HN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(ahora.value),
)

const cambiarSeccion = async (id: Seccion) => {
  seccionActual.value = id
  menuMovil.value = false

  if (id === 'historial' && slug.value) {
    try {
      if (
          cajaStore.slugActual !== slug.value ||
          !cajaStore.cargado
      ) {
        await cajaStore.cargarDetalle(slug.value)
      }
    } catch (error) {
      console.error(
          'Error al cargar historial de caja:',
          error
      )
    }
  }

  if (import.meta.client) {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }
}

const moduloActual = computed(() =>
    menu.find(m => m.id === seccionActual.value),
)

const esModuloPrincipal = computed(() =>
    navegacionInferior.includes(seccionActual.value),
)

onMounted(() => {
  ahora.value = new Date()

  reloj = setInterval(() => {
    ahora.value = new Date()
  }, 30000)
})

onUnmounted(() => {
  if (reloj) clearInterval(reloj)
})
</script>

<template>
  <div class="caja-app">
    <!-- NAVEGACIÓN DE ESCRITORIO -->
    <aside class="caja-sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">
          <v-icon icon="mdi-cash-register" size="26" />
        </div>

        <div class="brand-text">
          <strong>Tilk Cloud</strong>
          <span>CAJA</span>
        </div>
      </div>

      <div class="sidebar-caja">
        <span class="sidebar-label">SESIÓN DE CAJA</span>

        <div class="sidebar-caja-nombre">
          <v-icon icon="mdi-cash-register" size="19" />
          <span>{{ cajaStore.caja?.codigo || (cajaStore.cargando ? 'Cargando caja...' : 'Caja') }}</span>
        </div>

        <div class="sidebar-sucursal">
          <v-icon icon="mdi-map-marker-outline" size="15" />
          <span>{{ cajaStore.caja?.sucursal?.nombre || (cajaStore.cargando ? 'Cargando sucursal...' : 'Sucursal no disponible') }}</span>
        </div>

        <div class="sidebar-estado">
          <span class="estado-punto" />
          {{ cajaStore.cargando ? 'Consultando caja...' : cajaStore.caja?.activa === 1 ? 'Caja activa' : 'Sesión de caja' }}
        </div>
      </div>

      <div class="sidebar-menu">
        <div class="sidebar-section-title">
          MENÚ PRINCIPAL
        </div>

        <button
            v-for="item in menu"
            :key="item.id"
            type="button"
            class="sidebar-link"
            :class="{ activo: seccionActual === item.id }"
            @click="cambiarSeccion(item.id)"
        >
          <v-icon :icon="item.icono" size="21" />
          <span>{{ item.titulo }}</span>
          <v-icon
              v-if="seccionActual === item.id"
              icon="mdi-chevron-right"
              size="16"
              class="sidebar-chevron"
          />
        </button>
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-reloj">
          <v-icon icon="mdi-clock-outline" size="19" />

          <div>
            <strong>{{ horaActual }}</strong>
            <span>{{ fechaActual }}</span>
          </div>
        </div>

        <div class="sidebar-session-note">
          <v-icon icon="mdi-shield-lock-outline" size="16" />
          <span>Salida de sesión pendiente de vincular</span>
        </div>
      </div>
    </aside>

    <!-- CONTENIDO PRINCIPAL -->
    <div class="caja-body">
      <header class="caja-topbar">
        <div class="topbar-izquierda">
          <div class="topbar-icono">
            <v-icon
                :icon="moduloActual?.icono || 'mdi-cash-register'"
                size="23"
            />
          </div>

          <div class="topbar-titulos">
            <span class="topbar-eyebrow">TILK CLOUD / CAJA</span>
            <h1>{{ tituloSeccion }}</h1>
            <p>{{ descripcionSeccion }}</p>
          </div>
        </div>

        <div class="topbar-derecha">
          <div class="topbar-fecha">
            <v-icon icon="mdi-calendar-month-outline" size="18" />
            <span>{{ fechaActual }}</span>
          </div>

          <div class="topbar-hora">
            {{ horaActual }}
          </div>

          <v-chip
              size="small"
              color="success"
              variant="tonal"
              prepend-icon="mdi-circle-small"
          >
            Caja
          </v-chip>
        </div>
      </header>

      <main class="caja-main-content">

        <!-- INICIO -->
        <CajaInicio
            v-if="seccionActual === 'inicio'"
            :slug="slug"
            @navegar="(seccion) => cambiarSeccion(seccion as Seccion)"
        />

        <!-- POSTEAR CUENTAS -->
        <CajaPostearPago
            v-else-if="seccionActual === 'pago'"
        />

        <!-- TRANSACCIONES DE HOY -->
        <CajaHistorialHoy
            v-else-if="seccionActual === 'historial'"
            :slug="slug"
        />

        <!-- EGRESOS -->
        <CajaEgresos
            v-else-if="seccionActual === 'egresos'"
            :slug="slug"
            @ir-inicio="cambiarSeccion('inicio')"
        />

        <!-- CREAR VENTA DE CONTADO -->
        <CajaVentaContado
            v-else-if="seccionActual === 'venta-contado'"
        />

        <!-- CREAR ANTICIPO -->
        <CajaAnticipo
            v-else-if="seccionActual === 'anticipo'"
            @ir-inicio="cambiarSeccion('inicio')"
        />

        <CajaAnticiposPendientes v-else-if="seccionActual === 'anticipos_pendientes'" />

        <DepositoCliente v-else-if="seccionActual === 'depositos'" />

        <CajaCierre
            v-else-if="seccionActual === 'cierre'"
            :slug="slug"
            @ir-inicio="cambiarSeccion('inicio')"
        />

        <CajaHistorialCierres
            v-else-if="seccionActual === 'historial_cierres'"
            :slug="slug"
        />

        <CajaChicaTk2 v-else-if="seccionActual === 'caja-chica'" :slug="slug" />

        <!-- MÓDULOS PENDIENTES DE IMPLEMENTACIÓN -->
        <div
            v-else
            class="seccion-placeholder"
        >
          <div class="placeholder-icono">
            <v-icon
                :icon="moduloActual?.icono"
                size="35"
            />
          </div>

          <h3>{{ tituloSeccion }}</h3>

          <p>
            Aquí cargaremos el componente correspondiente
            a esta operación, conectado a los servicios
            de NestJS.
          </p>

          <v-chip
              color="primary"
              variant="tonal"
              size="small"
          >
            Pendiente de implementación
          </v-chip>
        </div>

      </main>
    </div>

    <!-- NAVEGACIÓN INFERIOR: MÓVIL Y TABLET -->
    <nav class="caja-bottom-nav" aria-label="Navegación de caja">
      <button
          v-for="id in navegacionInferior"
          :key="id"
          type="button"
          class="bottom-nav-item"
          :class="{ activo: seccionActual === id }"
          @click="cambiarSeccion(id)"
      >
        <v-icon
            :icon="menu.find(m => m.id === id)?.icono"
            size="23"
        />
        <span>
          {{ id === 'pago'
            ? 'Postear'
            : id === 'historial'
                ? 'Transacciones'
                : menu.find(m => m.id === id)?.titulo }}
        </span>
      </button>

      <button
          type="button"
          class="bottom-nav-item"
          :class="{ activo: !esModuloPrincipal }"
          @click="menuMovil = true"
      >
        <v-icon icon="mdi-dots-grid" size="23" />
        <span>Más</span>
      </button>
    </nav>

    <!-- MENÚ MÓVIL -->
    <v-dialog
        v-model="menuMovil"
        max-width="480"
        scrollable
    >
      <v-card rounded="xl">
        <v-card-title class="menu-movil-titulo">
          <span>Todos los módulos</span>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="menuMovil = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="menu-movil-contenido">
          <button
              v-for="item in menu"
              :key="item.id"
              type="button"
              class="menu-movil-link"
              :class="{ activo: seccionActual === item.id }"
              @click="cambiarSeccion(item.id)"
          >
            <div class="menu-movil-icono">
              <v-icon :icon="item.icono" size="22" />
            </div>

            <div>
              <strong>{{ item.titulo }}</strong>
              <small>{{ item.descripcion }}</small>
            </div>

            <v-icon icon="mdi-chevron-right" size="18" />
          </button>
        </v-card-text>

        <v-divider />

        <v-card-actions class="menu-movil-footer">
          <div>
            <strong>{{ horaActual }}</strong>
            <small>{{ fechaActual }}</small>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.caja-app {
  --caja-azul: #142d52;
  --caja-azul-oscuro: #102440;
  --caja-acento: #3478d4;
  --caja-texto: #24344b;
  --caja-muted: #8793a4;
  --caja-borde: #e6ebf2;

  display: flex;
  min-height: 100dvh;
  background: #f5f7fb;
  color: var(--caja-texto);
  font-family: inherit;
}

/* SIDEBAR */

.caja-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 252px;
  display: flex;
  flex-direction: column;
  background: var(--caja-azul-oscuro);
  color: #fff;
  z-index: 20;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 25px 21px 23px;
  border-bottom: 1px solid rgba(255,255,255,.09);
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #3478d4;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.brand-text strong {
  font-size: 19px;
  letter-spacing: -.4px;
}

.brand-text span {
  color: #8ba9d0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.sidebar-caja {
  padding: 22px 21px;
  border-bottom: 1px solid rgba(255,255,255,.09);
}

.sidebar-label,
.sidebar-section-title {
  color: #7794b9;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
}

.sidebar-caja-nombre {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 14px;
  font-size: 16px;
  font-weight: 800;
}

.sidebar-sucursal {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 9px;
  color: #a9bdd7;
  font-size: 11px;
}

.sidebar-estado {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 15px;
  padding: 6px 10px;
  border-radius: 20px;
  background: rgba(37,165,105,.12);
  color: #a9d7bd;
  font-size: 10px;
  font-weight: 700;
}

.estado-punto {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3ac483;
}

.sidebar-menu {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 19px 11px;
  scrollbar-width: thin;
  scrollbar-color: #456080 transparent;
}

.sidebar-section-title {
  padding: 0 12px 12px;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  min-height: 43px;
  margin-bottom: 3px;
  padding: 10px 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #b5c4d8;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: .15s ease;
}

.sidebar-link span {
  flex: 1;
  font-size: 12px;
  font-weight: 600;
}

.sidebar-link:hover {
  background: rgba(255,255,255,.07);
  color: #fff;
}

.sidebar-link.activo {
  background: #28558b;
  color: #fff;
}

.sidebar-chevron {
  opacity: .7;
}

.sidebar-footer {
  padding: 15px 18px 20px;
  border-top: 1px solid rgba(255,255,255,.09);
}

.sidebar-reloj {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  color: #c2d1e4;
}

.sidebar-reloj > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sidebar-reloj strong {
  font-size: 16px;
  color: #fff;
}

.sidebar-reloj span {
  font-size: 10px;
  text-transform: capitalize;
}

.sidebar-session-note {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 11px 0 0;
  border-top: 1px solid rgba(255,255,255,.08);
  color: #8da6c5;
  font-size: 10px;
}

/* MAIN */

.caja-body {
  flex: 1;
  min-width: 0;
  margin-left: 252px;
}

.caja-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  min-height: 87px;
  padding: 18px 29px;
  background: #fff;
  border-bottom: 1px solid var(--caja-borde);
}

.topbar-izquierda,
.topbar-derecha {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}

.topbar-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #edf4ff;
  color: #3478d4;
}

.topbar-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #7e9ac1;
}

.topbar-titulos h1 {
  font-size: 21px;
  font-weight: 800;
  line-height: 1.3;
}

.topbar-titulos p {
  margin-top: 3px;
  color: #8b96a5;
  font-size: 11px;
}

.topbar-fecha {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #8190a3;
  font-size: 11px;
  text-transform: capitalize;
}

.topbar-hora {
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.caja-main-content {
  width: 100%;
  min-width: 0;
  max-width: 1800px;
  margin: 0 auto;
  padding: 25px 28px 45px;
}

/* BIENVENIDA */

.bienvenida {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 21px;
}

.bienvenida-etiqueta {
  color: #5481b8;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
}

.bienvenida h2 {
  margin-top: 5px;
  font-size: 25px;
  font-weight: 800;
}

.bienvenida p {
  margin-top: 5px;
  color: #8793a4;
  font-size: 12px;
}

.bienvenida-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 55px;
  height: 55px;
  border-radius: 15px;
  background: #eaf2ff;
  color: #3478d4;
}

/* RESUMEN */

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 28px;
}

.resumen-card {
  min-width: 0;
  min-height: 150px;
  padding: 21px;
  border: 1px solid var(--caja-borde);
  border-radius: 15px;
  background: #fff;
}

.resumen-principal {
  background: #edf4ff;
  border-color: #d9e8fc;
}

.resumen-card-superior {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  margin-bottom: 24px;
  color: #7f8b9c;
  font-size: 12px;
  font-weight: 600;
}

.resumen-principal .resumen-card-superior {
  color: #466b9e;
}

.resumen-card > strong {
  display: block;
  font-size: clamp(19px, 2vw, 28px);
  font-weight: 800;
  letter-spacing: -.5px;
  overflow-wrap: anywhere;
}

.resumen-principal > strong {
  color: #214f8b;
}

.resumen-card > small,
.resumen-card-pie {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
  color: #97a1af;
  font-size: 10px;
}

.indicador-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

.indicador-icono.ingreso {
  background: #e8f7ef;
  color: #20945a;
}

.indicador-icono.egreso {
  background: #fff0ef;
  color: #d05a53;
}

.indicador-icono.movimiento {
  background: #edf3fc;
  color: #4778b9;
}

/* ACCIONES */

.seccion-titulo {
  margin-bottom: 15px;
}

.seccion-titulo h3 {
  font-size: 17px;
  font-weight: 800;
}

.seccion-titulo p {
  margin-top: 4px;
  color: #8b96a5;
  font-size: 11px;
}

.acciones-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 13px;
}

.accion-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  min-height: 143px;
  padding: 19px;
  border: 1px solid var(--caja-borde);
  border-radius: 14px;
  background: #fff;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: .15s ease;
}

.accion-card:hover {
  border-color: #a9c8ed;
  background: #fbfdff;
  transform: translateY(-2px);
}

.accion-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  margin-bottom: 15px;
  border-radius: 11px;
  background: #edf4ff;
  color: #3478d4;
}

.accion-card strong {
  font-size: 12px;
  font-weight: 800;
}

.accion-card small {
  margin-top: 5px;
  color: #95a0af;
  font-size: 10px;
  line-height: 1.5;
}

.accion-flecha {
  position: absolute;
  top: 16px;
  right: 15px;
  color: #a5b1c0;
}

/* MOVIMIENTOS */

.historial-panel {
  margin-top: 27px;
  overflow: hidden;
  border: 1px solid var(--caja-borde);
  border-radius: 15px;
  background: #fff;
}

.historial-encabezado {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px;
}

.historial-encabezado h3 {
  font-size: 16px;
  font-weight: 800;
}

.historial-encabezado p {
  margin-top: 4px;
  color: #95a0af;
  font-size: 11px;
}

.movimiento-fila {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 20px;
  border-top: 1px solid #edf0f5;
}

.movimiento-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 11px;
}

.movimiento-icono.ingreso {
  background: #eaf8ef;
  color: #24965a;
}

.movimiento-icono.egreso {
  background: #fff0ee;
  color: #d15b4e;
}

.movimiento-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.movimiento-info strong {
  font-size: 12px;
}

.movimiento-info small,
.movimiento-derecha small {
  color: #97a1af;
  font-size: 10px;
}

.movimiento-derecha {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: right;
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

/* PLACEHOLDER */

.seccion-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-height: 420px;
  padding: 30px;
  border: 1px solid var(--caja-borde);
  border-radius: 15px;
  background: #fff;
  text-align: center;
}

.placeholder-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 75px;
  height: 75px;
  border-radius: 20px;
  background: #edf4ff;
  color: #3478d4;
}

.seccion-placeholder h3 {
  font-size: 20px;
  font-weight: 800;
}

.seccion-placeholder p {
  max-width: 370px;
  color: #929dad;
  font-size: 13px;
  line-height: 1.7;
}

/* NAVEGACIÓN INFERIOR */

.caja-bottom-nav {
  display: none;
}

/* MENÚ MÓVIL */

.menu-movil-titulo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  font-size: 17px;
  font-weight: 800;
}

.menu-movil-contenido {
  padding: 10px !important;
}

.menu-movil-link {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 12px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: #35465d;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
}

.menu-movil-link.activo {
  background: #edf4ff;
  color: #285b9c;
}

.menu-movil-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 41px;
  height: 41px;
  border-radius: 11px;
  background: #f0f4fa;
}

.menu-movil-link > div:nth-child(2) {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.menu-movil-link strong {
  font-size: 13px;
}

.menu-movil-link small {
  color: #95a0af;
  font-size: 10px;
}

.menu-movil-footer {
  justify-content: center;
  padding: 15px;
  text-align: center;
}

.menu-movil-footer > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.menu-movil-footer small {
  color: #8793a4;
  font-size: 11px;
}

/* RESPONSIVE */

@media (max-width: 1250px) {
  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .acciones-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .caja-sidebar {
    display: none;
  }

  .caja-body {
    margin-left: 0;
  }

  .caja-main-content {
    padding-bottom: 105px;
  }

  .caja-bottom-nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    min-height: 67px;
    padding: 6px 6px max(7px, env(safe-area-inset-bottom));
    border-top: 1px solid #e2e8f1;
    background: #fff;
    box-shadow: 0 -5px 20px rgba(20, 39, 70, .05);
  }

  .bottom-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-width: 0;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #8995a5;
    font-family: inherit;
    cursor: pointer;
  }

  .bottom-nav-item span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 10px;
    font-weight: 700;
  }

  .bottom-nav-item.activo {
    background: #edf4ff;
    color: #2865b1;
  }
}

@media (max-width: 700px) {
  .caja-topbar {
    min-height: 75px;
    padding: 13px 15px;
  }

  .topbar-icono {
    width: 38px;
    height: 38px;
  }

  .topbar-titulos h1 {
    font-size: 17px;
  }

  .topbar-titulos p,
  .topbar-fecha {
    display: none;
  }

  .topbar-hora {
    font-size: 11px;
  }

  .topbar-derecha .v-chip {
    display: none;
  }

  .caja-main-content {
    padding: 17px 13px 105px;
  }

  .bienvenida h2 {
    font-size: 21px;
  }

  .bienvenida-icono {
    display: none;
  }

  .resumen-grid {
    gap: 9px;
  }

  .resumen-card {
    min-height: 125px;
    padding: 14px;
  }

  .resumen-card-superior {
    margin-bottom: 15px;
    font-size: 10px;
  }

  .resumen-card > strong {
    font-size: 19px;
  }

  .acciones-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .accion-card {
    min-height: 132px;
    padding: 14px;
  }

  .accion-icono {
    width: 39px;
    height: 39px;
    margin-bottom: 12px;
  }

  .historial-encabezado {
    padding: 15px;
  }

  .movimiento-fila {
    gap: 9px;
    padding: 13px;
  }

  .movimiento-info small {
    overflow-wrap: anywhere;
  }

  .movimiento-derecha strong {
    font-size: 11px;
  }
}

@media (max-width: 390px) {
  .caja-main-content {
    padding-left: 9px;
    padding-right: 9px;
  }

  .resumen-card > strong {
    font-size: 16px;
  }

  .accion-card {
    min-height: 125px;
    padding: 11px;
  }

  .accion-card strong {
    font-size: 11px;
  }

  .bottom-nav-item span {
    font-size: 9px;
  }
}
</style>

