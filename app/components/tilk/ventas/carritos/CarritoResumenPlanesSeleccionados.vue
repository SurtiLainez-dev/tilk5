<template>
  <div class="selected-wrap">

    <!-- =========================================================
         HEADER
    ========================================================== -->
    <div class="selected-header">
      <div class="selected-heading">
        <div class="heading-icon">
          <v-icon
              icon="mdi-clipboard-check-outline"
              size="20"
          />
        </div>

        <div>
          <h3>
            Planes seleccionados
          </h3>

          <p>
            Resumen de artículos con plan aplicado.
          </p>
        </div>
      </div>

      <v-chip
          color="primary"
          variant="tonal"
          size="small"
          class="selected-count"
      >
        {{ planes.length }}
        {{ planes.length === 1 ? 'seleccionado' : 'seleccionados' }}
      </v-chip>
    </div>

    <!-- =========================================================
         VACÍO
    ========================================================== -->
    <div
        v-if="!planes.length"
        class="empty-selected"
    >
      <div class="empty-icon">
        <v-icon
            icon="mdi-clipboard-list-outline"
            size="28"
        />
      </div>

      <div>
        <strong>
          No hay planes seleccionados
        </strong>

        <span>
          Selecciona contado para todos o configura cada artículo.
        </span>
      </div>
    </div>

    <!-- =========================================================
         LISTADO
    ========================================================== -->
    <div
        v-else
        class="selected-list"
    >
      <article
          v-for="item in planes"
          :key="item.cuerpo_carrito_compra_id"
          class="selected-item"
      >

        <!-- CABECERA DEL ARTÍCULO -->
        <div class="item-head">
          <div class="item-head-main">
            <div class="item-indicator">
              <v-icon
                  icon="mdi-package-variant-closed-check"
                  size="18"
              />
            </div>

            <div class="item-heading-text">
              <strong class="item-name">
                {{ item.nombre_articulo }}
              </strong>

              <div class="item-description">
                <span>
                  Cantidad: {{ item.cantidad }}
                </span>

                <span class="separator">·</span>

                <span>
                  {{ item.nombre_plan }}
                </span>

                <span class="separator">·</span>

                <span class="period-badge">
                  {{ item.periodo_pago || 'MENSUAL' }}
                </span>
              </div>
            </div>
          </div>

          <div class="item-head-actions">
            <div class="item-total">
              <small>
                Total
              </small>

              <strong>
                L {{ money(item.total_credito) }}
              </strong>
            </div>

            <v-btn
                v-if="!item.contado_automatico"
                icon="mdi-trash-can-outline"
                color="error"
                variant="text"
                size="small"
                class="delete-btn"
                @click.stop="emit('quitar-plan', item)"
            />
          </div>
        </div>

        <!-- =====================================================
             DATOS DEL PLAN
        ====================================================== -->
        <div class="plan-data">

          <div class="data-item">
            <span>Cuotas</span>

            <strong>
              {{
                item.cantidad_cuotas
                || item.cant_meses
                || 1
              }}
            </strong>
          </div>

          <div class="data-item">
            <span>Cuota</span>

            <strong>
              L {{ money(item.cuota) }}
            </strong>
          </div>

          <div class="data-item">
            <span>Prima</span>

            <strong>
              L {{
                money(
                    item.prima_cliente
                    || item.prima_sugerida
                )
              }}
            </strong>
          </div>

          <div class="data-item">
            <span>Plazo</span>

            <strong>
              {{
                item.cant_meses
                || item.plazo_meses
                || 1
              }}
              meses
            </strong>
          </div>

          <div class="data-item">
            <span>Periodo</span>

            <strong>
              {{ item.periodo_pago || 'MENSUAL' }}
            </strong>
          </div>

          <div
              v-if="Number(item.interes_total || 0) > 0"
              class="data-item"
          >
            <span></span>

            <strong>

            </strong>
          </div>

        </div>

      </article>
    </div>

    <!-- =========================================================
         TOTAL GENERAL
    ========================================================== -->
    <div
        v-if="planes.length"
        class="grand-total"
    >
      <div>
        <span>
          Gran total
        </span>

        <small>
          Total de los planes seleccionados
        </small>
      </div>

      <strong>
        L {{ money(granTotal) }}
      </strong>
    </div>

  </div>
</template>

<script setup lang="ts">
import {
  computed,
} from 'vue'

const props = defineProps<{
  planes: any[]
}>()

const emit = defineEmits<{
  (
      e: 'quitar-plan',
      item: any
  ): void
}>()

const granTotal = computed(() => {
  return props.planes.reduce(
      (total, item) => {
        return (
            total +
            Number(
                item.total_credito
                || 0
            )
        )
      },
      0
  )
})

function money(
    value: any
) {
  return Number(
      value || 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
}
</script>

<style scoped>
/*
|--------------------------------------------------------------------------
| CONTENEDOR
|--------------------------------------------------------------------------
*/

.selected-wrap {
  margin-top: 26px;
  padding: 22px 0 4px;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.selected-header {
  display: flex;

  align-items: flex-start;
  justify-content: space-between;

  gap: 16px;

  margin-bottom: 18px;
}

.selected-heading {
  display: flex;

  align-items: flex-start;

  gap: 11px;

  min-width: 0;
}

.heading-icon {
  width: 34px;
  height: 34px;

  flex: 0 0 auto;

  display: grid;
  place-items: center;

  border-radius: 10px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .09
      );
}

.selected-header h3 {
  margin: 0;

  font-size: 18px;

  line-height: 1.25;

  font-weight: 900;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.selected-header p {
  margin: 4px 0 0;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.selected-count {
  flex: 0 0 auto;

  font-weight: 700;
}

/*
|--------------------------------------------------------------------------
| ESTADO VACÍO
|--------------------------------------------------------------------------
*/

.empty-selected {
  display: flex;

  align-items: center;

  gap: 14px;

  min-height: 90px;

  padding: 16px 18px;

  border:
      1px dashed
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 12px;
}

.empty-icon {
  width: 44px;
  height: 44px;

  flex: 0 0 auto;

  display: grid;
  place-items: center;

  border-radius: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );

  background:
      rgba(
          var(--v-theme-surface-variant),
          .18
      );
}

.empty-selected strong {
  display: block;

  font-size: 14px;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.empty-selected span {
  display: block;

  margin-top: 3px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

/*
|--------------------------------------------------------------------------
| LISTA
|--------------------------------------------------------------------------
*/

.selected-list {
  display: grid;

  gap: 4px;
}

/*
|--------------------------------------------------------------------------
| ITEM
|--------------------------------------------------------------------------
*/

.selected-item {
  padding: 17px 0;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.selected-item:first-child {
  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
|--------------------------------------------------------------------------
| HEADER DEL ITEM
|--------------------------------------------------------------------------
*/

.item-head {
  display: flex;

  align-items: flex-start;
  justify-content: space-between;

  gap: 20px;
}

.item-head-main {
  display: flex;

  align-items: flex-start;

  gap: 10px;

  min-width: 0;
}

.item-indicator {
  width: 30px;
  height: 30px;

  flex: 0 0 auto;

  display: grid;
  place-items: center;

  border-radius: 9px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .08
      );
}

.item-heading-text {
  min-width: 0;
}

.item-name {
  display: block;

  font-size: 14px;

  line-height: 1.35;

  font-weight: 900;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.item-description {
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 5px;

  margin-top: 4px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );
}

.separator {
  opacity: .55;
}

.period-badge {
  font-weight: 700;
}

/*
|--------------------------------------------------------------------------
| TOTAL ITEM + ELIMINAR
|--------------------------------------------------------------------------
*/

.item-head-actions {
  display: flex;

  align-items: center;

  gap: 8px;

  flex: 0 0 auto;
}

.item-total {
  text-align: right;
}

.item-total small {
  display: block;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.item-total strong {
  display: block;

  margin-top: 2px;

  font-size: 17px;

  line-height: 1.15;

  font-weight: 900;

  white-space: nowrap;
}

.delete-btn {
  opacity: .75;
}

.delete-btn:hover {
  opacity: 1;
}

/*
|--------------------------------------------------------------------------
| DATOS DEL PLAN
|--------------------------------------------------------------------------
|
| 2 FILAS X 3 COLUMNAS
|
| Fila 1:
| Cuotas | Cuota | Prima
|
| Fila 2:
| Plazo | Periodo | Interés
|
|--------------------------------------------------------------------------
*/

.plan-data {
  display: grid;

  grid-template-columns:
      repeat(
          3,
          minmax(
              0,
              1fr
          )
      );

  margin-top: 15px;
  margin-left: 40px;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.data-item {
  min-width: 0;

  padding: 11px 14px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
 * Divisor entre columnas.
 */
.data-item:not(:nth-child(3n + 1)) {
  border-left:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
 * Primera columna de cada fila.
 */
.data-item:nth-child(3n + 1) {
  padding-left: 0;
}

/*
 * Etiqueta
 */
.data-item span {
  display: block;

  margin-bottom: 4px;

  font-size: 9px;

  line-height: 1.2;

  color:
      rgba(
          var(--v-theme-on-surface),
          .45
      );
}

/*
 * Valor
 */
.data-item strong {
  display: block;

  font-size: 12px;

  line-height: 1.3;

  font-weight: 800;

  color:
      rgba(
          var(--v-theme-on-surface),
          .9
      );

  overflow-wrap: anywhere;
}

/*
 * Ya no usamos los divisores antiguos.
 */
.data-divider {
  display: none;
}

/*
|--------------------------------------------------------------------------
| GRAN TOTAL
|--------------------------------------------------------------------------
*/

.grand-total {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 20px;

  margin-top: 18px;

  padding: 15px 0 2px;
}

.grand-total span {
  display: block;

  font-size: 13px;

  font-weight: 900;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.grand-total small {
  display: block;

  margin-top: 2px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

.grand-total strong {
  flex: 0 0 auto;

  font-size: 24px;

  line-height: 1;

  font-weight: 950;

  letter-spacing: -.02em;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

/*
|--------------------------------------------------------------------------
| TABLET
|--------------------------------------------------------------------------
*/

@media (
min-width: 601px
) and (
max-width: 960px
) {

  .selected-wrap {
    margin-top: 22px;
  }

  .plan-data {
    margin-left: 40px;
  }

  .data-item {
    padding: 11px 12px;
  }

  .data-item strong {
    font-size: 12px;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media (
max-width: 600px
) {

  .selected-wrap {
    margin-top: 20px;

    padding-top: 18px;
  }

  /*
  |--------------------------------------------------------------------------
  | HEADER
  |--------------------------------------------------------------------------
  */

  .selected-header {
    align-items: center;

    gap: 10px;
  }

  .selected-heading {
    gap: 9px;
  }

  .heading-icon {
    width: 30px;
    height: 30px;

    border-radius: 9px;
  }

  .selected-header h3 {
    font-size: 16px;
  }

  .selected-header p {
    font-size: 10px;
  }

  .selected-count {
    font-size: 10px;
  }

  /*
  |--------------------------------------------------------------------------
  | ITEM
  |--------------------------------------------------------------------------
  */

  .selected-item {
    padding: 15px 0;
  }

  .item-head {
    gap: 10px;
  }

  .item-indicator {
    width: 28px;
    height: 28px;
  }

  .item-name {
    font-size: 13px;
  }

  .item-description {
    font-size: 10px;
  }

  .item-head-actions {
    align-items: flex-start;
  }

  .item-total strong {
    font-size: 14px;
  }

  /*
  |--------------------------------------------------------------------------
  | DATOS 2 FILAS X 3
  |--------------------------------------------------------------------------
  */

  .plan-data {
    grid-template-columns:
        repeat(
            3,
            minmax(
                0,
                1fr
            )
        );

    margin-top: 13px;
    margin-left: 38px;

    padding: 0;

    overflow: visible;
  }

  .data-item {
    min-width: 0;

    padding: 10px 8px;
  }

  .data-item:nth-child(3n + 1) {
    padding-left: 0;
  }

  .data-item span {
    font-size: 8px;
  }

  .data-item strong {
    font-size: 10px;
  }

  /*
  |--------------------------------------------------------------------------
  | TOTAL GENERAL
  |--------------------------------------------------------------------------
  */

  .grand-total {
    margin-top: 14px;

    padding-top: 13px;
  }

  .grand-total strong {
    font-size: 20px;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE PEQUEÑO
|--------------------------------------------------------------------------
*/

@media (
max-width: 390px
) {

  .selected-header {
    align-items: flex-start;
  }

  /*
   * Header del artículo se acomoda
   * verticalmente para evitar choques.
   */
  .item-head {
    display: grid;

    grid-template-columns: 1fr;
  }

  .item-head-actions {
    padding-left: 38px;

    justify-content: space-between;
  }

  .item-total {
    text-align: left;
  }

  /*
   * Seguimos conservando 3 columnas,
   * pero más compactas.
   */
  .plan-data {
    margin-left: 38px;
  }

  .data-item {
    padding: 9px 5px;
  }

  .data-item span {
    font-size: 7px;
  }

  .data-item strong {
    font-size: 9px;
  }

  .grand-total {
    align-items: flex-end;
  }

  .grand-total strong {
    font-size: 18px;
  }
}
</style>
