<template>
  <div class="cola-page">

    <!-- ========================================================= -->
    <!-- NAVEGACIÓN SUPERIOR -->
    <!-- ========================================================= -->
    <div class="page-nav">
      <v-btn
          variant="text"
          color="primary"
          prepend-icon="mdi-arrow-left"
          class="volver-btn"
          @click="volverFacturacion"
      >
        Volver a Auditoria
      </v-btn>
    </div>

    <!-- ========================================================= -->
    <!-- HERO -->
    <!-- ========================================================= -->
    <section class="cola-hero">
      <div class="hero-main">
        <div class="hero-icon">
          <v-icon
              icon="mdi-file-document-check-outline"
              size="32"
          />
        </div>

        <div class="hero-info">
          <span class="hero-kicker">
            FACTURACIÓN/AUDITORIA
          </span>

          <h1>Revisión de documentos</h1>

          <p>
            Ventas pendientes de revisión y validación de documentos.
          </p>
        </div>
      </div>

      <div class="hero-total">
        <span>Pendientes</span>

        <strong>
          {{ ventas.length }}
        </strong>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- CONTENIDO -->
    <!-- ========================================================= -->
    <section class="cola-content">

      <!-- TOOLBAR -->
      <div class="cola-toolbar">

        <div class="toolbar-info">
          <strong>
            Pendientes de revisión
          </strong>

          <span>
            Las ventas se muestran comenzando por las que llevan más tiempo esperando revisión.
          </span>
        </div>

        <div class="toolbar-actions">

          <v-text-field
              v-model="buscar"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              placeholder="Buscar venta, cliente, identidad..."
              hide-details
              clearable
              class="buscar-input"
          />

          <v-tooltip
              text="Actualizar"
              location="top"
          >
            <template #activator="{ props }">

              <v-btn
                  v-bind="props"
                  icon="mdi-refresh"
                  variant="tonal"
                  color="primary"
                  :loading="cargando"
                  @click="cargarVentas"
              />

            </template>
          </v-tooltip>

        </div>
      </div>

      <!-- ======================================================= -->
      <!-- CARGANDO -->
      <!-- ======================================================= -->
      <div
          v-if="cargando && !ventas.length"
          class="estado-central"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="42"
        />

        <span>
          Cargando ventas pendientes de revisión...
        </span>
      </div>

      <template v-else>

        <!-- ===================================================== -->
        <!-- LISTADO -->
        <!-- ===================================================== -->
        <div
            v-if="ventasFiltradas.length"
            class="ventas-lista"
        >

          <article
              v-for="(venta, index) in ventasFiltradas"
              :key="venta.id"
              class="venta-row"
              tabindex="0"
              @click="abrirVenta(venta)"
              @keydown.enter="abrirVenta(venta)"
          >

            <!-- POSICIÓN -->
            <div class="venta-posicion">
              {{ index + 1 }}
            </div>

            <!-- VENTA / CLIENTE -->
            <div class="venta-principal">

              <div class="venta-codigo-row">

                <strong class="venta-codigo">
                  {{ venta.cod }}
                </strong>

                <v-chip
                    color="warning"
                    variant="tonal"
                    size="small"
                    prepend-icon="mdi-file-clock-outline"
                >
                  Pendiente de revisión
                </v-chip>

              </div>

              <div class="cliente-nombre">
                {{ nombreCliente(venta) }}
              </div>

              <div class="cliente-identidad">

                <v-icon
                    icon="mdi-card-account-details-outline"
                    size="15"
                />

                {{
                  venta.cliente?.identidad
                  || "Sin identidad"
                }}

              </div>

            </div>

            <!-- TOTAL -->
            <div class="venta-dato venta-total">

              <span>
                Total
              </span>

              <strong>
                {{ moneda(venta.total) }}
              </strong>

            </div>

            <!-- FECHA -->
            <div class="venta-dato">

              <span>
                Fecha de ingreso
              </span>

              <strong>
                {{ fechaBonita(venta.created_at) }}
              </strong>

              <small>
                {{ horaBonita(venta.created_at) }}
              </small>

            </div>

            <!-- SUCURSAL -->
            <div class="venta-dato">

              <span>
                Sucursal
              </span>

              <strong>
                {{
                  venta.sucursal?.nombre
                  || "No definida"
                }}
              </strong>

            </div>

            <!-- VENDEDOR -->
            <div class="venta-dato">

              <span>
                Vendedor
              </span>

              <strong>
                {{ nombreVendedor(venta) }}
              </strong>

            </div>

            <!-- MOBILE -->
            <div class="venta-estado-mobile">

              <div>
                <span>Total</span>

                <strong>
                  {{ moneda(venta.total) }}
                </strong>
              </div>

              <div>
                <span>Ingreso</span>

                <strong>
                  {{ fechaBonita(venta.created_at) }}
                </strong>
              </div>

            </div>

          </article>

        </div>

        <!-- ===================================================== -->
        <!-- VACÍO -->
        <!-- ===================================================== -->
        <div
            v-else
            class="estado-central vacio"
        >

          <div class="vacio-icon">

            <v-icon
                icon="mdi-file-check-outline"
                size="36"
            />

          </div>

          <strong>
            No hay revisiones pendientes
          </strong>

          <span v-if="buscar">
            No encontramos ventas que coincidan con tu búsqueda.
          </span>

          <span v-else>
            En este momento no hay ventas esperando revisión de documentos.
          </span>

        </div>

      </template>

    </section>

  </div>
</template>

<script setup lang="ts">

import {
  computed,
  onMounted,
  ref
} from "vue"

import {
  useRouter
} from "vue-router"

import {
  useUiStore
} from "~/store/ui"


/*
 * ===============================================================
 * TYPES
 * ===============================================================
 */

type ClienteVenta = {
  id: number
  slug: string | null
  nombres: string | null
  apellidos: string | null
  identidad: string | null
}

type SucursalVenta = {
  id: number
  nombre: string | null
}

type VendedorVenta = {
  id: number
  nombres: string | null
  apellidos: string | null
}

type VentaCola = {
  id: number
  slug: string
  cod: string
  total: number
  estado: number

  revision_documento: number

  is_aceptado: number
  is_facturado: number

  created_at: string | null

  cliente: ClienteVenta | null
  sucursal: SucursalVenta | null
  vendedor: VendedorVenta | null
}


/*
 * ===============================================================
 * COMPOSABLES
 * ===============================================================
 */

const router =
    useRouter()

const {
  $api
} = useNuxtApp()

const ui =
    useUiStore()


/*
 * ===============================================================
 * STATE
 * ===============================================================
 */

const cargando =
    ref(false)

const buscar =
    ref("")

const ventas =
    ref<VentaCola[]>([])


/*
 * ===============================================================
 * FILTRADO
 * ===============================================================
 */

const ventasFiltradas =
    computed(() => {

      const q =
          buscar.value
              .trim()
              .toLowerCase()

      if (!q) {
        return ventas.value
      }

      return ventas.value.filter(
          venta => {

            const texto = [
              venta.cod,

              venta.cliente?.nombres,
              venta.cliente?.apellidos,
              venta.cliente?.identidad,

              venta.sucursal?.nombre,

              venta.vendedor?.nombres,
              venta.vendedor?.apellidos
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()

            return texto.includes(q)
          }
      )
    })


/*
 * ===============================================================
 * VOLVER
 * ===============================================================
 */

const volverFacturacion =
    async () => {

      await router.push(
          "/apps/auditoria/"
      )
    }


/*
 * ===============================================================
 * ABRIR VENTA
 * ===============================================================
 */

const abrirVenta =
    async (
        venta: VentaCola
    ) => {

      if (!venta?.slug) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return
      }

      await router.push(
          `/apps/auditoria/venta/${encodeURIComponent(venta.slug)}/revision_doc`
      )
    }


/*
 * ===============================================================
 * CARGAR VENTAS PENDIENTES DE REVISIÓN
 * ===============================================================
 */

const cargarVentas = async () => {

      try {

        cargando.value = true

        const { data } =
            await $api.get(
                "facturacion/ventas/rev_documentos"
            )

        ventas.value =
            data?.data?.ventas
            ?? []

      } catch (error: any) {

        ui.notify(
            error?.response?.data?.message
            ??
            error?.message
            ??
            "No fue posible cargar las ventas pendientes de revisión.",
            "error"
        )

      } finally {

        cargando.value = false
      }
    }


/*
 * ===============================================================
 * MONEDA
 * ===============================================================
 */

const moneda = (
    valor:
        number
        | string
        | null
        | undefined
) => {

  return new Intl.NumberFormat(
      "es-HN",
      {
        style:
            "currency",

        currency:
            "HNL",

        minimumFractionDigits:
            2
      }
  ).format(
      Number(
          valor
          || 0
      )
  )
}


/*
 * ===============================================================
 * CLIENTE
 * ===============================================================
 */

const nombreCliente = (
    venta: VentaCola
) => {

  return [
        venta.cliente?.nombres,
        venta.cliente?.apellidos
      ]
          .filter(Boolean)
          .join(" ")
      || "Cliente sin nombre"
}


/*
 * ===============================================================
 * VENDEDOR
 * ===============================================================
 */

const nombreVendedor = (
    venta: VentaCola
) => {

  return [
        venta.vendedor?.nombres,
        venta.vendedor?.apellidos
      ]
          .filter(Boolean)
          .join(" ")
      || "No definido"
}


/*
 * ===============================================================
 * FECHA
 * ===============================================================
 */

const fechaBonita = (
    fecha:
        string
        | null
        | undefined
) => {

  if (!fecha) {
    return "No definida"
  }

  const date =
      new Date(fecha)

  if (
      Number.isNaN(
          date.getTime()
      )
  ) {
    return fecha
  }

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        day:
            "2-digit",

        month:
            "short",

        year:
            "numeric"
      }
  ).format(date)
}


/*
 * ===============================================================
 * HORA
 * ===============================================================
 */

const horaBonita = (
    fecha:
        string
        | null
        | undefined
) => {

  if (!fecha) {
    return ""
  }

  const date =
      new Date(fecha)

  if (
      Number.isNaN(
          date.getTime()
      )
  ) {
    return ""
  }

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        hour:
            "2-digit",

        minute:
            "2-digit"
      }
  ).format(date)
}


/*
 * ===============================================================
 * MOUNTED
 * ===============================================================
 */

onMounted(
    async () => {

      await cargarVentas()
    }
)

</script>

<style scoped>

/*
 * ===============================================================
 * PAGE
 * ===============================================================
 */

.cola-page {
  width: 100%;
  max-width: 1550px;
  margin: 0 auto;
  padding: 22px 30px 60px;
}


/*
 * ===============================================================
 * NAVEGACIÓN
 * ===============================================================
 */

.page-nav {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.volver-btn {
  min-height: 34px;
  padding-inline: 7px 13px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: none;
}


/*
 * ===============================================================
 * HERO
 * ===============================================================
 */

.cola-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;

  padding: 27px 31px;
  margin-bottom: 22px;

  border:
      1px solid
      rgba(
          var(--v-theme-primary),
          0.07
      );

  border-radius: 28px;

  background:
      linear-gradient(
          110deg,
          rgba(
              var(--v-theme-primary),
              0.12
          ),
          rgba(
              var(--v-theme-primary),
              0.035
          )
      );
}

.hero-main {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 18px;
}

.hero-icon {
  display: flex;

  width: 68px;
  height: 68px;

  flex: 0 0 auto;

  align-items: center;
  justify-content: center;

  border-radius: 21px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background: #fff;
}

.hero-info {
  min-width: 0;
}

.hero-kicker {
  display: block;

  margin-bottom: 4px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  font-size: 0.72rem;
  font-weight: 850;
  letter-spacing: 0.07em;
}

.hero-info h1 {
  margin: 0;

  color: #303f49;

  font-size: 1.7rem;
  font-weight: 850;
  line-height: 1.15;
}

.hero-info p {
  margin: 5px 0 0;

  color: #82909a;

  font-size: 0.82rem;
}

.hero-total {
  display: flex;

  min-width: 105px;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding: 13px 19px;

  border-radius: 18px;

  background:
      rgba(
          var(--v-theme-primary),
          0.09
      );
}

.hero-total span {
  color: #7d8b94;

  font-size: 0.68rem;
  font-weight: 700;
}

.hero-total strong {
  margin-top: 1px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  font-size: 1.65rem;
  font-weight: 900;
}


/*
 * ===============================================================
 * CONTENT
 * ===============================================================
 */

.cola-content {
  padding: 22px;

  border:
      1px solid
      rgba(
          47,
          63,
          73,
          0.09
      );

  border-radius: 24px;

  background: #f9fbfc;
}


/*
 * ===============================================================
 * TOOLBAR
 * ===============================================================
 */

.cola-toolbar {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 20px;

  margin-bottom: 18px;
}

.toolbar-info {
  display: flex;

  min-width: 0;

  flex-direction: column;
}

.toolbar-info strong {
  color: #34434d;

  font-size: 0.96rem;
  font-weight: 800;
}

.toolbar-info span {
  margin-top: 2px;

  color: #87949d;

  font-size: 0.74rem;
}

.toolbar-actions {
  display: flex;

  min-width: 390px;

  align-items: center;
  justify-content: flex-end;

  gap: 9px;
}

.buscar-input {
  width: 330px;
}


/*
 * ===============================================================
 * LISTA
 * ===============================================================
 */

.ventas-lista {
  display: flex;

  flex-direction: column;

  gap: 10px;
}

.venta-row {
  display: grid;

  grid-template-columns:
      48px
      minmax(260px, 1.5fr)
      minmax(130px, 0.65fr)
      minmax(150px, 0.8fr)
      minmax(170px, 1fr)
      minmax(160px, 0.9fr);

  align-items: center;

  gap: 15px;

  min-height: 105px;

  padding: 15px 17px;

  border:
      1px solid
      rgba(
          47,
          63,
          73,
          0.09
      );

  border-radius: 18px;

  background: #fff;

  cursor: pointer;

  transition:
      border-color 0.18s ease,
      transform 0.18s ease,
      box-shadow 0.18s ease;
}

.venta-row:hover {
  border-color:
      rgba(
          var(--v-theme-primary),
          0.25
      );

  box-shadow:
      0 7px 22px
      rgba(
          49,
          69,
          80,
          0.055
      );

  transform:
      translateY(-1px);
}

.venta-row:focus-visible {
  outline:
      2px solid
      rgba(
          var(--v-theme-primary),
          0.45
      );

  outline-offset: 2px;
}

.venta-posicion {
  display: flex;

  width: 43px;
  height: 43px;

  align-items: center;
  justify-content: center;

  border-radius: 13px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          0.09
      );

  font-size: 0.82rem;
  font-weight: 850;
}

.venta-principal {
  display: flex;

  min-width: 0;

  flex-direction: column;
}

.venta-codigo-row {
  display: flex;

  flex-wrap: wrap;

  align-items: center;

  gap: 8px;
}

.venta-codigo {
  color: #31414b;

  font-size: 0.96rem;
  font-weight: 850;
}

.cliente-nombre {
  overflow: hidden;

  margin-top: 5px;

  color: #53616b;

  font-size: 0.78rem;
  font-weight: 700;

  text-overflow: ellipsis;

  white-space: nowrap;
}

.cliente-identidad {
  display: flex;

  align-items: center;

  gap: 5px;

  margin-top: 3px;

  color: #8a969e;

  font-size: 0.69rem;
}


/*
 * ===============================================================
 * DATOS
 * ===============================================================
 */

.venta-dato {
  display: flex;

  min-width: 0;

  flex-direction: column;

  gap: 3px;
}

.venta-dato span {
  color: #8b979f;

  font-size: 0.67rem;
  font-weight: 650;
}

.venta-dato strong {
  overflow: hidden;

  color: #3c4b55;

  font-size: 0.78rem;
  font-weight: 780;

  line-height: 1.3;

  text-overflow: ellipsis;
}

.venta-dato small {
  color: #9aa5ac;

  font-size: 0.65rem;
}

.venta-total strong {
  color:
      rgb(
          var(--v-theme-primary)
      );

  font-size: 0.95rem;
  font-weight: 900;
}

.venta-estado-mobile {
  display: none;
}


/*
 * ===============================================================
 * ESTADO CENTRAL
 * ===============================================================
 */

.estado-central {
  display: flex;

  min-height: 350px;

  align-items: center;
  justify-content: center;

  flex-direction: column;

  gap: 13px;

  color: #86949d;
}

.estado-central > span {
  font-size: 0.78rem;
}

.estado-central.vacio {
  gap: 5px;
}

.estado-central.vacio strong {
  margin-top: 7px;

  color: #40505a;

  font-size: 0.94rem;
}

.vacio-icon {
  display: flex;

  width: 68px;
  height: 68px;

  align-items: center;
  justify-content: center;

  margin-bottom: 5px;

  border-radius: 20px;

  color: #15915b;

  background: #ddf7e9;
}


/*
 * ===============================================================
 * <= 1200
 * ===============================================================
 */

@media (max-width: 1200px) {

  .venta-row {
    grid-template-columns:
        45px
        minmax(230px, 1.4fr)
        minmax(120px, 0.7fr)
        minmax(135px, 0.8fr)
        minmax(150px, 1fr);
  }

  .venta-row > .venta-dato:last-of-type {
    display: none;
  }
}


/*
 * ===============================================================
 * <= 900
 * ===============================================================
 */

@media (max-width: 900px) {

  .cola-page {
    padding:
        18px
        18px
        50px;
  }

  .cola-toolbar {
    align-items: stretch;

    flex-direction: column;
  }

  .toolbar-actions {
    width: 100%;

    min-width: 0;
  }

  .buscar-input {
    width: auto;

    flex: 1;
  }

  .venta-row {
    grid-template-columns:
        45px
        minmax(0, 1fr)
        minmax(120px, auto);
  }

  .venta-row > .venta-dato {
    display: none;
  }

  .venta-row > .venta-total {
    display: flex;
  }
}


/*
 * ===============================================================
 * <= 650
 * ===============================================================
 */

@media (max-width: 650px) {

  .cola-page {
    padding:
        12px
        11px
        42px;
  }

  .page-nav {
    margin-bottom: 7px;
  }

  .volver-btn {
    font-size: 0.69rem;
  }

  .cola-hero {
    align-items: flex-start;

    padding:
        20px
        17px;

    border-radius: 21px;
  }

  .hero-icon {
    width: 55px;
    height: 55px;

    border-radius: 16px;
  }

  .hero-info h1 {
    font-size: 1.3rem;
  }

  .hero-info p {
    font-size: 0.72rem;
  }

  .hero-total {
    min-width: 70px;

    padding:
        9px
        12px;
  }

  .hero-total strong {
    font-size: 1.3rem;
  }

  .cola-content {
    padding: 13px;

    border-radius: 19px;
  }

  .toolbar-actions {
    display: grid;

    grid-template-columns:
        minmax(0, 1fr)
        auto;
  }

  .venta-row {
    grid-template-columns:
        42px
        minmax(0, 1fr);

    align-items: flex-start;

    gap: 11px;

    padding: 14px;

    border-radius: 16px;
  }

  .venta-posicion {
    width: 40px;
    height: 40px;
  }

  .venta-codigo-row {
    align-items: flex-start;

    flex-direction: column;

    gap: 5px;
  }

  .venta-row > .venta-total {
    display: none;
  }

  .venta-estado-mobile {
    grid-column: 2;

    display: grid;

    grid-template-columns:
        1fr
        1fr;

    gap: 8px;

    margin-top: 3px;
  }

  .venta-estado-mobile > div {
    display: flex;

    min-width: 0;

    flex-direction: column;

    gap: 2px;

    padding:
        8px
        10px;

    border-radius: 11px;

    background: #f5f8f9;
  }

  .venta-estado-mobile span {
    color: #929da4;

    font-size: 0.62rem;
  }

  .venta-estado-mobile strong {
    overflow: hidden;

    color: #3c4b55;

    font-size: 0.7rem;

    text-overflow: ellipsis;
  }

  .venta-estado-mobile > div:first-child strong {
    color:
        rgb(
            var(--v-theme-primary)
        );

    font-weight: 850;
  }
}


/*
 * ===============================================================
 * <= 430
 * ===============================================================
 */

@media (max-width: 430px) {

  .cola-hero {
    gap: 10px;
  }

  .hero-icon {
    display: none;
  }

  .hero-total span {
    display: none;
  }

  .cliente-nombre {
    white-space: normal;
  }

  .venta-estado-mobile {
    grid-template-columns: 1fr;
  }
}

</style>
