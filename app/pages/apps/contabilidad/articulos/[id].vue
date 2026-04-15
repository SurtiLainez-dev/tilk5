<template>
  <v-container class="pa-4 pa-md-6 item-shell" fluid>
    <!-- HEADER (cover + avatar/imagen + datos) -->
    <v-card class="rounded-xl overflow-hidden" elevation="0" variant="outlined">
      <div class="cover">
        <v-img
            :src="item.coverUrl"
            height="120"
            cover
        />
      </div>

      <div class="header-body">
        <v-avatar class="item-avatar" size="88" rounded="lg">
          <v-img :src="item.thumbUrl" cover />
        </v-avatar>

        <div class="header-info">
          <div class="d-flex align-center ga-3 flex-wrap">
            <div class="text-h6 font-weight-bold">{{ item.nombre }}</div>

            <v-chip size="small" variant="tonal" class="text-caption">
              {{ item.codigo_sistema }}
            </v-chip>

            <v-chip size="small" variant="outlined" class="text-caption">
              {{ item.marca }}
            </v-chip>

            <v-chip size="small" variant="outlined" class="text-caption">
              {{ item.familia }}
            </v-chip>
          </div>

          <div class="text-body-2 text-medium-emphasis mt-1">
            Modelo: <b>{{ item.modelo }}</b> · FAM: <b>{{ item.fam }}</b>
          </div>
        </div>

        <div class="header-actions">
          <v-btn icon variant="tonal" size="small">
            <v-icon icon="mdi-dots-horizontal" />
          </v-btn>
        </div>
      </div>
    </v-card>

    <v-row class="mt-6" align="stretch" dense>
      <!-- LEFT COLUMN -->
      <v-col cols="12" md="4">
        <!-- STATS CARD (IMAGEN 2) -->
        <v-card class="rounded-xl" elevation="0" variant="outlined">
          <v-card-text class="pa-6">
            <div class="stats-grid">
              <div class="stat">
                <div class="stat-num">{{ stats.cantVendidas }}</div>
                <div class="stat-label">Cant. vendidas</div>
              </div>

              <div class="stat">
                <div class="stat-num">{{ stats.cantContado }}</div>
                <div class="stat-label">Ventas contado</div>
              </div>

              <div class="stat">
                <div class="stat-num">{{ stats.cantCredito }}</div>
                <div class="stat-label">Ventas crédito</div>
              </div>
            </div>

            <div class="d-flex ga-3 justify-center mt-6 flex-wrap">
              <v-btn class="px-6" color="primary" rounded="lg">
                Editar
              </v-btn>

              <v-btn class="px-6" color="primary" variant="flat" rounded="lg">
                Ver Kardex
              </v-btn>
            </div>
          </v-card-text>
        </v-card>

        <!-- HIGHLIGHTS CARD -->
        <v-card class="rounded-xl mt-4" elevation="0" variant="outlined">
          <v-card-title class="pt-5 px-6 pb-0">
            <div class="text-subtitle-1 font-weight-bold text-primary">
              Today Highlights
            </div>
          </v-card-title>

          <v-card-text class="pa-6 pt-4">
            <v-img
                :src="item.highlightImage"
                height="220"
                class="rounded-lg"
                cover
            />

            <div class="mt-4 text-h6 font-weight-bold">
              {{ item.highlightTitle }}
            </div>

            <div class="mt-2 text-body-2 text-medium-emphasis">
              {{ item.highlightDesc }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- RIGHT COLUMN -->
      <v-col cols="12" md="8">
        <v-card class="rounded-xl h-100" elevation="0" variant="outlined">
          <v-card-text class="pa-0">
            <!-- TABS -->
            <v-tabs
                v-model="tab"
                color="primary"
                class="px-6 pt-4"
                density="comfortable"
            >
              <v-tab value="cardex">Cardex</v-tab>
              <v-tab value="precios">Precios</v-tab>
              <v-tab value="hist_precios">Historial de precios</v-tab>
              <v-tab value="hist_ventas">Historial de ventas</v-tab>
            </v-tabs>

            <v-divider class="mt-2" />

            <!-- TAB CONTENT -->
            <div class="pa-6">
              <v-window v-model="tab">
                <!-- CARDEX -->
                <v-window-item value="cardex">
                  <div class="text-h6 font-weight-bold mb-3">Cardex</div>

                  <!-- Placeholder (pon aquí tu tabla real) -->
                  <v-card class="rounded-xl" variant="outlined" elevation="0">
                    <v-card-text class="pa-4">
                      <div class="text-body-2 text-medium-emphasis">
                        Aquí va el movimiento del artículo (entradas/salidas, costo, saldo).
                      </div>

                      <v-divider class="my-4" />

                      <div class="d-flex flex-wrap ga-2">
                        <v-chip size="small" variant="tonal">Entradas</v-chip>
                        <v-chip size="small" variant="tonal">Salidas</v-chip>
                        <v-chip size="small" variant="tonal">Saldo</v-chip>
                      </div>
                    </v-card-text>
                  </v-card>
                </v-window-item>

                <!-- PRECIOS (IMAGEN 3: SOLO TITULO "PRECIO ACTIVO") -->
                <v-window-item value="precios">
                  <v-card class="rounded-xl" variant="outlined" elevation="0">
                    <v-card-title class="px-6 py-5">
                      <div class="text-h6 font-weight-bold">Precio activo</div>
                    </v-card-title>
                  </v-card>
                </v-window-item>

                <!-- HISTORIAL PRECIOS -->
                <v-window-item value="hist_precios">
                  <div class="text-h6 font-weight-bold mb-3">Historial de precios</div>

                  <v-card class="rounded-xl" variant="outlined" elevation="0">
                    <v-card-text class="pa-4 text-body-2 text-medium-emphasis">
                      Aquí va el historial (fecha, precio, usuario, motivo).
                    </v-card-text>
                  </v-card>
                </v-window-item>

                <!-- HISTORIAL VENTAS -->
                <v-window-item value="hist_ventas">
                  <div class="text-h6 font-weight-bold mb-3">Historial de ventas</div>

                  <v-card class="rounded-xl" variant="outlined" elevation="0">
                    <v-card-text class="pa-4 text-body-2 text-medium-emphasis">
                      Aquí va el historial (fecha, cliente, tipo venta, cantidad, total).
                    </v-card-text>
                  </v-card>
                </v-window-item>
              </v-window>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
type ItemProfile = {
  nombre: string;
  modelo: string;
  codigo_sistema: string;
  marca: string;
  fam: string;
  familia: string;
  coverUrl: string;
  thumbUrl: string;
  highlightImage: string;
  highlightTitle: string;
  highlightDesc: string;
};

type Stats = {
  cantVendidas: number;
  cantContado: number;
  cantCredito: number;
};

const tab = ref<"cardex" | "precios" | "hist_precios" | "hist_ventas">("cardex");

/**
 * Luego lo conectas a tu API (por id).
 * const route = useRoute()
 * const { data } = await useFetch(`/api/articulos/${route.params.id}`)
 */
const item = ref<ItemProfile>({
  nombre: "Artículo demo - Tilk",
  modelo: "Modelo X",
  codigo_sistema: "COD-000123",
  marca: "Marca",
  fam: "FAM-01",
  familia: "Familia / Categoría",
  coverUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=70",
  thumbUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=70",
  highlightImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=70",
  highlightTitle: "Resumen del artículo",
  highlightDesc: "Notas rápidas o información del artículo. (Puedes cambiarlo por lo que uses en Tilk).",
});

const stats = ref<Stats>({
  cantVendidas: 150,
  cantContado: 140,
  cantCredito: 45,
});
</script>

<style scoped>
.item-shell {
  background: transparent;
}

/* Header */
.cover {
  position: relative;
}
.header-body {
  position: relative;
  display: flex;
  gap: 16px;
  padding: 18px 18px 18px 18px;
  align-items: center;
}
.item-avatar {
  margin-top: -44px; /* para “subir” como en el ejemplo */
  border: 4px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  background: #fff;
}
.header-info {
  flex: 1;
  min-width: 220px;
}
.header-actions {
  align-self: flex-start;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  text-align: center;
}
.stat-num {
  font-size: 30px;
  line-height: 1.1;
  font-weight: 800;
}
.stat-label {
  margin-top: 6px;
  font-size: 13px;
  opacity: 0.7;
}

/* Responsive tweaks */
@media (max-width: 600px) {
  .item-avatar {
    margin-top: -34px;
    width: 74px !important;
    height: 74px !important;
  }
  .stat-num {
    font-size: 24px;
  }
}
</style>
