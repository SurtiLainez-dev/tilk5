<template>
  <section class="cuenta-hero">
    <div class="hero-top">
      <div>
        <div class="kicker">Cuenta</div>
        <h1>{{ clienteNombre }}</h1>
        <p>
          Código {{ venta.cod }}
          <span>•</span>
          {{ venta.sucursal?.nombre || venta.colaborador?.sucursal?.nombre || "Sucursal no definida" }}
        </p>
      </div>

      <div class="estado-chip" :class="estadoClass">
        <v-icon size="18">{{ estadoIcon }}</v-icon>
        {{ estadoTexto }}
      </div>
    </div>

    <div class="hero-grid">
      <div class="metric">
        <span>Saldo actual</span>
        <strong>{{ money(venta.saldo_actual) }}</strong>
      </div>

      <div class="metric danger">
        <span>Saldo en mora</span>
        <strong>{{ money(venta.mora) }}</strong>
      </div>

      <div class="metric">
        <span>Cuota</span>
        <strong>{{ money(venta.cuota) }}</strong>
      </div>

      <div class="metric">
        <span>Días mora</span>
        <strong>{{ venta.dias_mora ?? 0 }}</strong>
      </div>

      <div class="metric">
        <span>Prima</span>
        <strong>{{ money(venta.prima) }}</strong>
      </div>

      <div class="metric">
        <span>Cuotas</span>
        <strong>{{ venta.num_cuotas ?? 0 }}</strong>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  venta: any;
}>();

const clienteNombre = computed(() => {
  const c = props.venta?.cliente;
  return `${c?.nombres ?? ""} ${c?.apellidos ?? ""}`.trim() || "Cliente no definido";
});

const estadoTexto = computed(() => {
  const estado = Number(props.venta?.estado ?? 0);

  if (estado === 1) return "Al día";
  if (estado === 2) return "En mora";
  if (estado === 3) return "Cancelado";

  return "Sin estado";
});

const estadoClass = computed(() => {
  const estado = Number(props.venta?.estado ?? 0);

  if (estado === 1) return "ok";
  if (estado === 2) return "mora";
  if (estado === 3) return "cancelado";

  return "neutral";
});

const estadoIcon = computed(() => {
  const estado = Number(props.venta?.estado ?? 0);

  if (estado === 1) return "mdi-check-circle";
  if (estado === 2) return "mdi-clock-alert";
  if (estado === 3) return "mdi-close-circle";

  return "mdi-help-circle";
});

function money(value: number) {
  return Number(value || 0).toLocaleString("es-HN", {
    style: "currency",
    currency: "HNL",
  });
}
</script>

<style scoped>
.cuenta-hero {
  background: linear-gradient(125deg, #103452, #135a75);
  color: white;
  padding: clamp(16px, 3vw, 28px);
  border-radius: 20px 20px 0 0;
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 24px;
}

.kicker {
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.78;
}

h1 {
  margin: 6px 0 0;
  font-size: clamp(22px, 3vw, 34px);
  line-height: 1.05;
  font-weight: 950;
}

p {
  margin: 8px 0 0;
  opacity: 0.88;
  font-size: 14px;
}

p span {
  margin: 0 6px;
}

.estado-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.18);
}

.estado-chip.ok {
  background: rgba(34, 197, 94, 0.22);
}

.estado-chip.mora {
  background: rgba(239, 68, 68, 0.25);
}

.estado-chip.cancelado {
  background: rgba(100, 116, 139, 0.28);
}

.hero-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

.metric {
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 18px;
  padding: 15px;
  min-width: 0;
}

.metric span {
  display: block;
  font-size: 12px;
  font-weight: 800;
  opacity: 0.78;
  margin-bottom: 7px;
}

.metric strong {
  display: block;
  font-size: clamp(15px, 1.6vw, 20px);
  font-weight: 950;
  line-height: 1.1;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.metric.danger strong {
  color: #ffd4d4;
}

@media (max-width: 1100px) {
  .hero-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .cuenta-hero {
    padding: 18px 14px;
  }

  .hero-top {
    flex-direction: column;
    margin-bottom: 16px;
  }

  .hero-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .metric {
    border-radius: 14px;
    padding: 12px;
  }
}
</style>
