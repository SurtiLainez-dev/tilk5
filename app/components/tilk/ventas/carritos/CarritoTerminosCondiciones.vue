<template>
  <div class="terms-wrap">
    <div class="terms-header">
      <div>
        <h3>Términos y condiciones</h3>
        <p>El cliente debe leer y aceptar antes de firmar la solicitud.</p>
      </div>

      <v-chip color="primary" variant="tonal">
        SDC
      </v-chip>
    </div>

    <div class="terms-box">
      <h4>Declaración jurada</h4>
      <p>
        Yo <strong>{{ nombreCliente }}</strong>, con número de identidad
        <strong>{{ identidadCliente }}</strong>, declaro bajo juramento que toda la información
        proporcionada en esta solicitud es verdadera, completa y actualizada.
      </p>

      <h4>Autorización de investigación crediticia</h4>
      <p>
        Autorizo a SURTIDORA LAÍNEZ a consultar mi historial crediticio en centrales de riesgo,
        burós de crédito, comercios afiliados o fuentes públicas o privadas necesarias para evaluar
        esta solicitud.
      </p>

      <h4>Verificación de referencias</h4>
      <p>
        Autorizo a SURTIDORA LAÍNEZ a contactar las referencias personales, familiares, laborales
        y comerciales proporcionadas para verificar la información suministrada.
      </p>

      <h4>Autorización de contacto</h4>
      <p>
        Autorizo que se me contacte por llamadas, SMS, WhatsApp, correo electrónico u otros medios
        para fines relacionados con la solicitud, recordatorios de pago, gestión de cobro y servicio al cliente.
      </p>

      <h4>Condiciones del crédito</h4>
      <p>
        Declaro haber recibido información suficiente sobre prima inicial, monto financiado, cantidad
        de cuotas, frecuencia de pago, tasa de interés si aplica, fechas de pago y costo total del crédito.
      </p>

      <h4>Mora e incumplimiento</h4>
      <p>
        Entiendo que el incumplimiento de pago puede generar cargos, gestiones de cobro, reportes
        a centrales de riesgo y demás acciones permitidas por la ley.
      </p>

      <h4>Tratamiento de datos personales</h4>
      <p>
        Autorizo el almacenamiento y procesamiento de mis datos personales para evaluación crediticia,
        administración de cuentas, gestión de cobros y cumplimiento legal.
      </p>
    </div>

    <div class="checks-box">
      <v-checkbox
          v-model="form.leyo"
          label="Declaro haber leído y comprendido los términos y condiciones."
          color="primary"
      />

      <v-checkbox
          v-model="form.autoriza_credito"
          label="Autorizo la investigación de mi historial crediticio."
          color="primary"
      />

      <v-checkbox
          v-model="form.autoriza_referencias"
          label="Autorizo la verificación de mis referencias."
          color="primary"
      />

      <v-checkbox
          v-model="form.autoriza_datos"
          label="Autorizo el tratamiento de mis datos personales para fines crediticios."
          color="primary"
      />
    </div>

    <div class="terms-actions">
      <v-btn variant="tonal" @click="$emit('volver')">
        Volver
      </v-btn>

      <v-btn
          color="primary"
          prepend-icon="mdi-draw"
          :disabled="!puedeContinuar"
          @click="continuar"
      >
        Aceptar y firmar
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useUiStore } from '~/store/ui'

const props = defineProps<{
  perfil: any
}>()

const emit = defineEmits<{
  (e: 'continuar', data: any): void
  (e: 'volver'): void
}>()

const useUi = useUiStore()

const form = reactive({
  leyo: false,
  autoriza_credito: false,
  autoriza_referencias: false,
  autoriza_datos: false,
})

const nombreCliente = computed(() => {
  return `${props.perfil?.nombres || ''} ${props.perfil?.apellidos || ''}`.trim()
})

const identidadCliente = computed(() => {
  return props.perfil?.identidad || props.perfil?.rtn || 'N/D'
})

const puedeContinuar = computed(() => {
  return form.leyo &&
      form.autoriza_credito &&
      form.autoriza_referencias &&
      form.autoriza_datos
})

function continuar() {
  if (!puedeContinuar.value) {
    useUi.notify('Debe aceptar todos los términos para continuar.', 'warning')
    return
  }

  emit('continuar', {
    aceptado: true,
    fecha_aceptacion: new Date().toISOString(),
    ...form,
  })
}
</script>

<style scoped>
.terms-wrap {
  padding: 22px;
}

.terms-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.terms-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
}

.terms-header p {
  margin: 5px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.terms-box {
  max-height: 48vh;
  overflow-y: auto;
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgba(var(--v-theme-primary), 0.04);
}

.terms-box h4 {
  margin: 14px 0 6px;
  font-weight: 900;
}

.terms-box h4:first-child {
  margin-top: 0;
}

.terms-box p {
  margin: 0;
  line-height: 1.6;
  color: rgba(var(--v-theme-on-surface), 0.75);
}

.checks-box {
  margin-top: 18px;
  padding: 14px;
  border-radius: 18px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.terms-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
