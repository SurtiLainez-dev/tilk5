<template>
  <div class="apply-page">
    <div class="apply-container">
      <header class="page-header">
        <v-btn
            v-if="paso > 1"
            icon="mdi-arrow-left"
            variant="text"
            size="small"
            aria-label="Volver al paso anterior"
            @click="retroceder"
        />

        <div>
          <div class="page-kicker">
            Contabilidad
          </div>

          <h1>
            Aplicar anticipo
          </h1>

          <p>
            Aplique el saldo disponible de un anticipo a una cuenta del cliente.
          </p>
        </div>
      </header>

      <div class="steps">
        <NuxtLink
            to="/apps/contabilidad/"
            class="step"
        >
          <v-icon size="14">
            mdi-arrow-left
          </v-icon>
        </NuxtLink>
        <div
            v-for="numero in cantidadPasos"
            :key="numero"
            class="step"
            :class="{
            active: paso === numero,
            completed: paso > numero
          }"
        >
          <v-icon
              v-if="paso > numero"
              size="14"
          >
            mdi-check
          </v-icon>

          <span v-else>
            {{ numero }}
          </span>
        </div>
      </div>

      <v-window
          v-model="paso"
          :touch="false"
          class="apply-window"
      >
        <v-window-item :value="1">
          <PasoBuscarCliente
              v-model:identidad="identidad"
              :cargando="cargandoCliente"
              @buscar="buscarAnticiposCliente"
          />
        </v-window-item>
        <v-window-item :value="2">
          <PasoSeleccionarAnticipo
              :cliente="cliente"
              :nombre-cliente="nombreCliente"
              :anticipos="anticipos"
              :anticipo-seleccionado="anticipoSeleccionado"
              :cargando="cargandoCuentas"
              @seleccionar="seleccionarAnticipo"
              @volver="reiniciar"
              @siguiente="cargarCuentasCliente"
          />
        </v-window-item>
        <v-window-item :value="3">
          <PasoSeleccionarCuenta
              :anticipo="anticipoSeleccionado"
              :cuentas="cuentas"
              :cuenta-seleccionada="cuentaSeleccionada"
              :cargando-cuenta="cargandoCuenta"
              @seleccionar="seleccionarCuenta"
              @siguiente="continuarDesdeCuenta"
              @volver="volverAAnticipos"
          />
        </v-window-item>
        <v-window-item :value="4">
          <PasoSeleccionarTipo
              :anticipo="anticipoSeleccionado"
              :cuenta="cuentaSeleccionada"
              :cantidad-pagos="pagos.length"
              :cantidad-dxc="documentosPorCobrar.length"
              @seleccionar="seleccionarTipoAplicacion"
              @volver="volverAAnticipos"
          />
        </v-window-item>
        <v-window-item :value="5">
          <PasoAplicarPagos
              v-if="tipoAplicacion"
              :anticipo="anticipoSeleccionado"
              :cuenta="cuentaSeleccionada"
              :tipo="tipoAplicacion"
              :pagos="pagos"
              :documentos-por-cobrar="documentosPorCobrar"
              :total-anticipo="totalAnticipo"
              :total-aplicado="totalAplicado"
              :total-disponible="totalDisponible"
              :cantidad-aplicados="cantidadRegistrosAplicados"
              :puede-guardar="puedeGuardar"
              :guardando="guardando"
              @actualizar-pago="actualizarPago"
              @eliminar-pago="eliminarAplicacionPago"
              @actualizar-dxc="actualizarDXC"
              @eliminar-dxc="eliminarAplicacionDXC"
              @volver="volverATipoAplicacion"
              @guardar="guardarAplicacion"
          />
        </v-window-item>

        <v-window-item :value="6">
          <PasoAplicacionCompletada
              :resultado="resultadoAplicacion"
              @enviar-correo="enviarReciboPorCorreo"
              @enviar-whatsapp="enviarReciboPorWhatsApp"
              @enviar-texto="enviarReciboPorTexto"
              @salir="salirAplicacion"
              @reiniciar="reiniciar"
          />
        </v-window-item>
      </v-window>
    </div>

    <v-snackbar
        v-model="mostrarMensaje"
        :color="colorMensaje"
        location="top right"
        timeout="4500"
        rounded="lg"
    >
      {{ mensaje }}

      <template #actions>
        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="mostrarMensaje = false"
        />
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import PasoBuscarCliente from '~/components/contabilidad/anticipos/aplicar/PasoBuscarCliente.vue'
import PasoSeleccionarAnticipo from '~/components/contabilidad/anticipos/aplicar/PasoSeleccionarAnticipo.vue'
import PasoSeleccionarCuenta from '~/components/contabilidad/anticipos/aplicar/PasoSeleccionarCuenta.vue'
import PasoSeleccionarTipo from '~/components/contabilidad/anticipos/aplicar/PasoSeleccionarTipo.vue'
import PasoAplicarPagos from '~/components/contabilidad/anticipos/aplicar/PasoAplicarPagos.vue'
import PasoAplicacionCompletada from '~/components/contabilidad/anticipos/aplicar/PasoAplicacionCompletada.vue'
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()

import {
  useAplicarAnticipo
} from '~/composables/contabilidad/anticipos/useAplicarAnticipo'

const cantidadPasos = 6

const {
  paso,

  identidad,
  cliente,
  nombreCliente,

  anticipos,
  anticipoSeleccionado,

  cuentas,
  cuentaSeleccionada,

  pagos,
  documentosPorCobrar,

  tipoAplicacion,

  cargandoCliente,
  cargandoCuentas,
  cargandoCuenta,
  guardando,

  mensaje,
  colorMensaje,
  mostrarMensaje,

  totalAnticipo,
  totalAplicado,
  totalDisponible,
  cantidadRegistrosAplicados,

  puedeGuardar,

  buscarAnticiposCliente,
  seleccionarAnticipo,
  cargarCuentasCliente,

  seleccionarCuenta,
  continuarDesdeCuenta,
  volverAAnticipos,

  seleccionarTipoAplicacion,

  actualizarPago,
  eliminarAplicacionPago,

  actualizarDXC,
  eliminarAplicacionDXC,

  guardarAplicacion,
  retroceder,
  volverATipoAplicacion,
  resultadoAplicacion,

  reiniciar,
  salirAplicacion,
  inicializarDesdeQuery
} = useAplicarAnticipo();

const enviarReciboPorCorreo = () => {
  console.log(
      'ENVIAR RECIBO POR CORREO',
      resultadoAplicacion.value
  )
}

const enviarReciboPorWhatsApp = () => {
  console.log(
      'ENVIAR RECIBO POR WHATSAPP',
      resultadoAplicacion.value
  )
}

const enviarReciboPorTexto = () => {
  console.log(
      'ENVIAR RECIBO POR MENSAJE DE TEXTO',
      resultadoAplicacion.value
  )
}

onMounted(async () => {
  await inicializarDesdeQuery(
      route.query.identidad
  )
})
</script>

<style scoped>
.apply-page {
  min-height: 100%;
  padding: 24px 14px 50px;
  background:
      linear-gradient(
          180deg,
          rgba(var(--v-theme-primary), 0.04),
          transparent 300px
      );
}

.apply-container {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 20px;
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.73rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.page-header h1 {
  margin: 2px 0 0;
  font-size: clamp(1.55rem, 4vw, 2rem);
  line-height: 1.15;
}

.page-header p {
  max-width: 620px;
  margin: 7px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.64);
}

.steps {
  display: flex;
  justify-content: center;
  gap: 9px;
  margin-bottom: 20px;
}

.step {
  width: 29px;
  height: 29px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(var(--v-border-color), 1);
  border-radius: 50%;
  color: rgba(var(--v-theme-on-surface), 0.55);
  background: rgb(var(--v-theme-surface));
  font-size: 0.75rem;
  font-weight: 800;
  transition:
      border-color 0.2s ease,
      background 0.2s ease,
      color 0.2s ease,
      box-shadow 0.2s ease;
}

.step.active {
  border-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  background: rgb(var(--v-theme-primary));
  box-shadow:
      0 0 0 5px
      rgba(var(--v-theme-primary), 0.1);
}

.step.completed {
  border-color: rgb(var(--v-theme-success));
  color: rgb(var(--v-theme-on-success));
  background: rgb(var(--v-theme-success));
}

.apply-window {
  overflow: visible;
}

@media (max-width: 600px) {
  .apply-page {
    padding: 14px 9px 35px;
  }

  .page-header {
    gap: 4px;
    margin-bottom: 16px;
  }

  .page-header h1 {
    font-size: 1.5rem;
  }

  .page-header p {
    font-size: 0.86rem;
  }

  .steps {
    margin-bottom: 16px;
  }
}
</style>
