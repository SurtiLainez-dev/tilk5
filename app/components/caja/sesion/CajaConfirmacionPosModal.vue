<template>
  <v-dialog
      :model-value="modelValue"
      persistent
      no-click-animation
      :scrim="true"
      max-width="590"
      scrollable
      :retain-focus="true"
  >
    <v-card class="pos-modal" rounded="xl">

      <div class="pos-header">
        <div class="pos-header-icono">
          <v-icon
              icon="mdi-credit-card-check-outline"
              size="30"
          />
        </div>

        <div>
          <h2>Procedimiento de pago POS</h2>
          <p>Confirmación obligatoria antes de continuar</p>
        </div>
      </div>

      <v-card-text class="pos-contenido">

        <div class="pos-resumen">
          <div>
            <span>Forma de pago</span>
            <strong>{{ formaPago }}</strong>
          </div>

          <div>
            <span>Monto a cobrar</span>
            <strong>{{ montoFormateado }}</strong>
          </div>
        </div>

        <div class="pos-pasos">
          <div
              v-for="numero in 4"
              :key="numero"
              class="pos-paso-indicador"
              :class="{
              activo: paso === numero,
              completado: paso > numero,
            }"
          >
            <v-icon
                v-if="paso > numero"
                icon="mdi-check"
                size="16"
            />
            <span v-else>{{ numero }}</span>
          </div>
        </div>

        <!-- PASO 1 -->
        <section v-if="paso === 1" class="pos-paso">
          <div class="pos-titulo-paso">
            <span class="pos-numero">1</span>
            <h3>Confirmar con el cliente</h3>
          </div>

          <p>
            Pregunte al cliente si está seguro de que desea
            realizar este pago utilizando una tarjeta
            mediante el POS.
          </p>

          <v-alert
              type="info"
              variant="tonal"
              density="comfortable"
              rounded="lg"
              class="mt-4"
          >
            Confirme la forma de pago antes de realizar
            cualquier cobro.
          </v-alert>

          <div class="pos-pregunta">
            ¿El cliente confirmó que pagará con tarjeta?
          </div>

          <v-btn
              color="success"
              variant="flat"
              block
              size="large"
              prepend-icon="mdi-check-circle-outline"
              @click="continuarPasoUno"
          >
            Sí, el cliente confirmó
          </v-btn>

          <button
              type="button"
              class="pos-link pos-link-azul"
              @click="cambiarEfectivo"
          >
            <v-icon icon="mdi-cash" size="18" />
            Cambiar a Efectivo
          </button>
        </section>

        <!-- PASO 2 -->
        <section v-else-if="paso === 2" class="pos-paso">
          <div class="pos-titulo-paso">
            <span class="pos-numero">2</span>
            <h3>Realizar el cobro en el POS</h3>
          </div>

          <p>
            Ingrese el monto correspondiente en el POS,
            solicite al cliente que utilice su tarjeta
            y espere la respuesta del dispositivo.
          </p>

          <div class="pos-monto-cobro">
            <span>Cobrar exactamente</span>
            <strong>{{ montoFormateado }}</strong>
          </div>

          <v-alert
              type="warning"
              variant="tonal"
              rounded="lg"
              density="comfortable"
              class="my-4"
          >
            No continúe hasta confirmar que la transacción
            fue aprobada por el POS.
          </v-alert>

          <v-btn
              color="success"
              block
              size="large"
              prepend-icon="mdi-check-circle"
              @click="continuarPasoDos"
          >
            El cobro fue exitoso
          </v-btn>

          <button
              type="button"
              class="pos-link pos-link-rojo"
              @click="cerrarError"
          >
            <v-icon icon="mdi-alert-circle-outline" size="18" />
            Cerrar por error
          </button>
        </section>

        <!-- PASO 3 -->
        <section v-else-if="paso === 3" class="pos-paso">
          <div class="pos-titulo-paso">
            <span class="pos-numero">3</span>
            <h3>Comprobante de pago</h3>
          </div>

          <p>
            Espere a que el POS termine de imprimir
            los comprobantes.
          </p>

          <div class="pos-instrucciones">
            <div>
              <v-icon
                  icon="mdi-printer-check"
                  color="primary"
              />
              <span>
                Espere la impresión del comprobante del POS.
              </span>
            </div>

            <div>
              <v-icon
                  icon="mdi-account-check-outline"
                  color="primary"
              />
              <span>
                Entregue al cliente su copia del comprobante.
              </span>
            </div>

            <div>
              <v-icon
                  icon="mdi-draw-pen"
                  color="primary"
              />
              <span>
                Solicite al cliente que firme el comprobante
                original que conservará la empresa.
              </span>
            </div>
          </div>

          <v-btn
              color="success"
              block
              size="large"
              prepend-icon="mdi-check-all"
              @click="continuarPasoTres"
          >
            Comprobante entregado y original firmado
          </v-btn>
        </section>

        <!-- PASO 4 -->
        <section v-else-if="paso === 4" class="pos-paso">
          <div class="pos-titulo-paso">
            <span class="pos-numero">4</span>
            <h3>Registrar referencia del comprobante</h3>
          </div>

          <p>
            Busque el número de referencia en el comprobante
            impreso e ingrese únicamente sus últimos
            cinco caracteres.
          </p>

          <v-text-field
              :model-value="referencia"
              label="Últimos 5 caracteres de referencia"
              placeholder="Ejemplo: A1234"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-receipt-text-outline"
              maxlength="5"
              counter="5"
              autocomplete="off"
              class="mt-4"
              :color="referenciaValida ? 'success' : 'primary'"
              @update:model-value="actualizarReferencia"
          />

          <v-alert
              v-if="referenciaValida"
              type="success"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-4"
          >
            Referencia capturada correctamente:
            <strong>#{{ referencia }}</strong>
          </v-alert>

          <v-alert
              type="warning"
              variant="tonal"
              rounded="lg"
              density="comfortable"
              class="pos-advertencia"
          >
            <strong>Advertencia importante</strong>

            <p class="mt-2">
              Registrar en el sistema un pago como POS
              cuando realmente fue recibido en efectivo,
              o viceversa, puede requerir un proceso de
              corrección de hasta dos días hábiles.
            </p>

            <p class="mt-2">
              Por favor, siga el procedimiento correcto
              y verifique la forma de pago antes de continuar.
            </p>
          </v-alert>

          <v-btn
              v-if="referenciaValida"
              color="primary"
              block
              size="large"
              prepend-icon="mdi-arrow-right-circle-outline"
              class="mt-4"
              @click="confirmar"
          >
            Seguir
          </v-btn>

          <p v-else class="pos-ayuda">
            El botón Seguir aparecerá cuando ingrese
            los cinco caracteres de la referencia.
          </p>
        </section>

      </v-card-text>

      <div class="pos-footer">
        <v-icon
            icon="mdi-shield-check-outline"
            size="17"
            color="primary"
        />
        <span>
          Procedimiento de control de pagos · Tilk Cloud
        </span>
      </div>

    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: boolean
  formaPago: string
  monto: number | null
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  confirmar: [referencia: string]
  cambiarEfectivo: []
  cerrarError: []
}>()

const paso = ref(1)
const clienteConfirmo = ref(false)
const cobroExitoso = ref(false)
const comprobanteEntregado = ref(false)
const referencia = ref('')

const referenciaValida = computed(() =>
    /^[A-Za-z0-9]{5}$/.test(referencia.value.trim()),
)

const montoFormateado = computed(() =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(Number(props.monto) || 0),
)

watch(
    () => props.modelValue,
    abierto => {
      if (!abierto) return

      paso.value = 1
      clienteConfirmo.value = false
      cobroExitoso.value = false
      comprobanteEntregado.value = false
      referencia.value = ''
    },
)

const continuarPasoUno = () => {
  clienteConfirmo.value = true
  paso.value = 2
}

const continuarPasoDos = () => {
  cobroExitoso.value = true
  paso.value = 3
}

const continuarPasoTres = () => {
  comprobanteEntregado.value = true
  paso.value = 4
}

const actualizarReferencia = (valor: string) => {
  referencia.value = String(valor ?? '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 5)
      .toUpperCase()
}

const confirmar = () => {
  if (
      !clienteConfirmo.value ||
      !cobroExitoso.value ||
      !comprobanteEntregado.value ||
      !referenciaValida.value
  ) return

  emit('confirmar', referencia.value.trim())
}

const cambiarEfectivo = () => {
  emit('cambiarEfectivo')
}

const cerrarError = () => {
  emit('cerrarError')
}
</script>


<style scoped>
.pos-modal {
  overflow: hidden;
  background: #fff;
  color: #142b4c;
}

.pos-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 22px 24px;
  background: #edf5ff;
  border-bottom: 1px solid #dbe8fa;
}

.pos-header-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 54px;
  height: 54px;
  border-radius: 14px;
  background: #dbeaff;
  color: #1765c9;
}

.pos-header h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
  line-height: 1.3;
}

.pos-header p {
  margin-top: 5px;
  color: #7188a5;
  font-size: 12px;
}

.pos-contenido {
  padding: 22px 24px !important;
}

.pos-resumen {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid #dbe8fa;
  border-radius: 11px;
  background: #f5f9ff;
}

.pos-resumen > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.pos-resumen > div:last-child {
  text-align: right;
}

.pos-resumen span {
  color: #7388a4;
  font-size: 11px;
}

.pos-resumen strong {
  color: #143d79;
  font-size: 15px;
  font-weight: 800;
}

.pos-pasos {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin: 24px 0;
}

.pos-paso-indicador {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #edf1f7;
  color: #8a9ab0;
  font-size: 13px;
  font-weight: 800;
}

.pos-paso-indicador.activo {
  background: #1765c9;
  color: white;
}

.pos-paso-indicador.completado {
  background: #dcf7e7;
  color: #0a9849;
}

.pos-paso {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pos-titulo-paso {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pos-numero {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: #e7f1ff;
  color: #1765c9;
  font-size: 14px;
  font-weight: 800;
}

.pos-titulo-paso h3 {
  font-size: 16px;
  font-weight: 800;
}

.pos-paso > p {
  color: #637b99;
  font-size: 13px;
  line-height: 1.7;
}

.pos-pregunta {
  padding: 14px;
  border-radius: 10px;
  background: #f2f6fb;
  color: #1b3c63;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
}

.pos-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: fit-content;
  margin: 4px auto 0;
  padding: 9px 12px;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
}

.pos-link-azul {
  color: #1765c9;
}

.pos-link-rojo {
  color: #d32f2f;
}

.pos-link:hover {
  opacity: 0.75;
}

.pos-monto-cobro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 20px;
  border-radius: 12px;
  background: #eaf3ff;
}

.pos-monto-cobro span {
  color: #607c9e;
  font-size: 12px;
}

.pos-monto-cobro strong {
  color: #1765c9;
  font-size: 30px;
  font-weight: 800;
}

.pos-instrucciones {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 6px 0 12px;
}

.pos-instrucciones > div {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px;
  border: 1px solid #e0e9f4;
  border-radius: 10px;
  color: #395572;
  font-size: 13px;
  line-height: 1.6;
}

.pos-instrucciones .v-icon {
  flex-shrink: 0;
}

.pos-advertencia {
  font-size: 12px;
  line-height: 1.6;
}

.pos-ayuda {
  color: #8395ac !important;
  font-size: 11px !important;
  text-align: center;
}

.pos-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px;
  border-top: 1px solid #e8edf5;
  color: #8294aa;
  font-size: 11px;
}

@media (max-width: 600px) {
  .pos-header {
    padding: 17px;
  }

  .pos-header h2 {
    font-size: 16px;
  }

  .pos-contenido {
    padding: 16px !important;
  }

  .pos-resumen {
    flex-wrap: wrap;
  }

  .pos-monto-cobro strong {
    font-size: 25px;
  }
}
</style>

