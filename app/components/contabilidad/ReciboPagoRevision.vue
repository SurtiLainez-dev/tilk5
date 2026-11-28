
<script setup lang="ts">
const props = defineProps<{ recibo: Record<string, any>; token?: string }>()
const emit = defineEmits<{ actualizado: [recibo: Record<string, any>] }>()
const { $api2 } = useNuxtApp()
const config = useRuntimeConfig()

const correo = ref('')
const contrasena = ref('')
const comentario = ref('')
const error = ref('')
const guardando = ref(false)
const mostrarContrasena = ref(false)

const credencialesListas = computed(() => !props.token || (!!correo.value.trim() && !!contrasena.value))

const estadoColor = computed(() => {
  if (props.recibo.estado === 'APROBADO') return 'success'
  if (props.recibo.estado === 'RECHAZADO') return 'error'
  return 'warning'
})

const estadoIcono = computed(() => {
  if (props.recibo.estado === 'APROBADO') return 'mdi-check-circle-outline'
  if (props.recibo.estado === 'RECHAZADO') return 'mdi-close-circle-outline'
  return 'mdi-clock-outline'
})

const importeFormateado = computed(() => {
  const importe = Number(props.recibo.importe)
  return Number.isFinite(importe)
      ? importe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : props.recibo.importe
})

const datosRecibo = computed(() => [
  { etiqueta: 'Solicitante', valor: props.recibo.solicitante, icono: 'mdi-account-outline' },
  { etiqueta: 'Sucursal', valor: props.recibo.sucursal, icono: 'mdi-store-outline' },
  { etiqueta: 'Caja', valor: props.recibo.caja, icono: 'mdi-cash-register' },
  { etiqueta: 'Pagado por', valor: props.recibo.pagado_por, icono: 'mdi-account-cash-outline' },
  { etiqueta: 'Tipo de gasto', valor: props.recibo.tipo, icono: 'mdi-tag-outline' },
  { etiqueta: 'Fecha de emisión', valor: props.recibo.fecha, icono: 'mdi-calendar-blank-outline' },
])

watch(() => props.recibo.id, () => { comentario.value = ''; error.value = '' })

async function resolver(estado: string) {
  if (guardando.value || !comentario.value.trim() || !credencialesListas.value) return
  guardando.value = true
  error.value = ''

  try {
    const decision = { estado, comentario: comentario.value }

    if (props.token) {
      const recibo = await $fetch<Record<string, any>>('/contabilidad/recibos-pago/enlace/resolver', {
        baseURL: config.public.api2Base,
        method: 'POST',
        credentials: 'omit',
        retry: 0,
        body: { ...decision, token: props.token, email: correo.value.trim(), password: contrasena.value },
      })

      emit('actualizado', recibo)
    } else {
      const { data } = await $api2.patch('/contabilidad/recibos-pago/' + props.recibo.id, decision)
      emit('actualizado', data)
    }
  } catch (e: any) {
    error.value = e.data?.message ?? e.response?.data?.message ?? e.message
  } finally {
    contrasena.value = ''
    guardando.value = false
  }
}

async function imprimir() {
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) { error.value = 'Permite las ventanas emergentes para abrir el PDF.'; return }
  ventana.opener = null

  try {
    const { data } = await $api2.get('/contabilidad/recibos-pago/' + props.recibo.id + '/pdf', { responseType: 'blob' })
    const url = URL.createObjectURL(data)
    ventana.location.href = url
    setTimeout(() => URL.revokeObjectURL(url), 120000)
  } catch {
    ventana.close()
    error.value = 'No se pudo abrir el PDF.'
  }
}
</script>

<template>
  <div class="recibo-revision">

    <!-- ERROR -->
    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="comfortable"
        rounded="lg"
        class="mb-4"
    >
      {{ error }}
    </v-alert>

    <!-- ENCABEZADO DEL RECIBO -->
    <section class="recibo-resumen">

      <div class="resumen-superior">
        <div class="recibo-identificacion">

          <div class="recibo-icono">
            <v-icon size="26">mdi-receipt-text-outline</v-icon>
          </div>

          <div class="recibo-identificacion-texto">
            <span class="recibo-etiqueta">RECIBO DE PAGO</span>
            <h2 class="recibo-correlativo">{{ recibo.correlativo }}</h2>
          </div>

        </div>

        <v-chip
            :color="estadoColor"
            :prepend-icon="estadoIcono"
            variant="tonal"
            size="small"
            class="estado-chip"
        >
          {{ recibo.estado }}
        </v-chip>
      </div>

      <div class="resumen-inferior">

        <div class="resumen-importe">
          <span class="importe-etiqueta">Importe del recibo</span>

          <div class="importe-valor">
            <span class="importe-moneda">L</span>
            {{ importeFormateado }}
          </div>

          <span class="importe-moneda-texto">Lempiras hondureños</span>
        </div>

        <div class="resumen-beneficiario">
          <div class="beneficiario-icono">
            <v-icon size="22">mdi-account-check-outline</v-icon>
          </div>

          <div class="beneficiario-texto">
            <span class="dato-etiqueta">A nombre de</span>
            <span class="beneficiario-nombre">{{ recibo.beneficiario }}</span>
          </div>
        </div>

      </div>
    </section>

    <!-- INFORMACIÓN DEL RECIBO -->
    <section class="recibo-seccion">

      <div class="seccion-encabezado">
        <div class="seccion-icono">
          <v-icon size="21">mdi-file-document-outline</v-icon>
        </div>

        <div>
          <h3 class="seccion-titulo">Información del recibo</h3>
          <p class="seccion-descripcion">Detalles de la solicitud de pago.</p>
        </div>
      </div>

      <div class="datos-grid">

        <div
            v-for="dato in datosRecibo"
            :key="dato.etiqueta"
            class="dato-item"
        >
          <div class="dato-icono">
            <v-icon size="19">{{ dato.icono }}</v-icon>
          </div>

          <div class="dato-contenido">
            <span class="dato-etiqueta">{{ dato.etiqueta }}</span>
            <span class="dato-valor">{{ dato.valor ?? '—' }}</span>
          </div>
        </div>

      </div>

      <!-- LUGAR DE EMISIÓN -->
      <div class="dato-amplio">
        <div class="dato-icono">
          <v-icon size="19">mdi-map-marker-outline</v-icon>
        </div>

        <div class="dato-contenido">
          <span class="dato-etiqueta">Lugar de emisión</span>
          <span class="dato-valor">{{ recibo.lugar }}</span>
        </div>
      </div>

      <!-- CONCEPTO -->
      <div class="concepto-box">

        <div class="concepto-encabezado">
          <v-icon size="18">mdi-text-box-outline</v-icon>
          <span>Concepto del pago</span>
        </div>

        <p class="concepto-texto">{{ recibo.concepto }}</p>

      </div>

    </section>

    <!-- FORMULARIO DE REVISIÓN -->
    <template v-if="recibo.estado === 'PENDIENTE'">

      <section class="recibo-seccion">

        <div class="seccion-encabezado">
          <div class="seccion-icono">
            <v-icon size="21">mdi-clipboard-check-outline</v-icon>
          </div>

          <div>
            <h3 class="seccion-titulo">Revisión del recibo</h3>
            <p class="seccion-descripcion">Registra tus observaciones antes de tomar una decisión.</p>
          </div>
        </div>

        <div class="formulario-revision">

          <label class="campo-etiqueta">
            Comentario de revisión o debida diligencia
            <span class="campo-requerido">*</span>
          </label>

          <v-textarea
              v-model="comentario"
              placeholder="Escribe aquí las observaciones de tu revisión..."
              maxlength="500"
              variant="outlined"
              density="comfortable"
              rows="3"
              rounded="lg"
              counter
              auto-grow
              hide-details="auto"
          />

          <p class="campo-ayuda">
            El comentario quedará registrado junto con la decisión.
          </p>

        </div>

      </section>

      <!-- CONFIRMACIÓN DE IDENTIDAD -->
      <section v-if="token" class="recibo-seccion">

        <div class="seccion-encabezado">
          <div class="seccion-icono">
            <v-icon size="21">mdi-shield-account-outline</v-icon>
          </div>

          <div>
            <h3 class="seccion-titulo">Confirmación de identidad</h3>
            <p class="seccion-descripcion">Utiliza tu cuenta de Tilk para registrar la decisión.</p>
          </div>
        </div>

        <div class="credenciales-grid">

          <div class="campo-contenedor">

            <label class="campo-etiqueta">
              Correo electrónico
              <span class="campo-requerido">*</span>
            </label>

            <v-text-field
                v-model="correo"
                type="email"
                placeholder="usuario@empresa.com"
                autocomplete="username"
                maxlength="254"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-email-outline"
                hide-details="auto"
            />

          </div>

          <div class="campo-contenedor">

            <label class="campo-etiqueta">
              Contraseña
              <span class="campo-requerido">*</span>
            </label>

            <v-text-field
                v-model="contrasena"
                :type="mostrarContrasena ? 'text' : 'password'"
                placeholder="Ingresa tu contraseña"
                autocomplete="current-password"
                maxlength="255"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="mostrarContrasena ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                hide-details="auto"
                @click:append-inner="mostrarContrasena = !mostrarContrasena"
            />

          </div>

        </div>

        <div class="identidad-aviso">
          <v-icon size="17">mdi-information-outline</v-icon>
          <span>La confirmación de identidad es necesaria para autorizar o rechazar este recibo.</span>
        </div>

      </section>

      <!-- ACCIONES -->
      <section class="recibo-acciones">

        <div class="acciones-informacion">
          <v-icon size="20">mdi-clipboard-text-outline</v-icon>

          <div>
            <span class="acciones-titulo">Registrar decisión</span>
            <span class="acciones-descripcion">Selecciona el resultado de tu revisión.</span>
          </div>
        </div>

        <div class="acciones-botones">

          <v-btn
              variant="outlined"
              color="error"
              rounded="lg"
              height="44"
              prepend-icon="mdi-close-circle-outline"
              class="accion-btn"
              :disabled="guardando || !comentario.trim() || !credencialesListas"
              @click="resolver('RECHAZADO')"
          >
            Rechazar
          </v-btn>

          <v-btn
              variant="flat"
              color="primary"
              rounded="lg"
              height="44"
              prepend-icon="mdi-check-circle-outline"
              class="accion-btn"
              :loading="guardando"
              :disabled="!comentario.trim() || !credencialesListas"
              @click="resolver('APROBADO')"
          >
            Aprobar recibo
          </v-btn>

        </div>

      </section>

    </template>

    <!-- RECIBO RESUELTO -->
    <template v-else>

      <section class="recibo-seccion">

        <div class="seccion-encabezado">
          <div class="seccion-icono">
            <v-icon size="21">mdi-clipboard-check-outline</v-icon>
          </div>

          <div>
            <h3 class="seccion-titulo">Resultado de la revisión</h3>
            <p class="seccion-descripcion">Información de la decisión registrada.</p>
          </div>
        </div>

        <div
            class="resultado-box"
            :class="recibo.estado === 'APROBADO' ? 'resultado-aprobado' : 'resultado-rechazado'"
        >

          <div class="resultado-encabezado">

            <v-icon size="32">
              {{ estadoIcono }}
            </v-icon>

            <div>
              <h3 class="resultado-titulo">
                {{ recibo.estado === 'APROBADO' ? 'Recibo aprobado' : 'Recibo rechazado' }}
              </h3>

              <span class="resultado-subtitulo">
                La decisión ha sido registrada.
              </span>
            </div>

          </div>

          <div class="resultado-grid">

            <div class="dato-contenido">
              <span class="dato-etiqueta">Revisado por</span>
              <span class="dato-valor">{{ recibo.autorizador }}</span>
            </div>

            <div class="dato-contenido">
              <span class="dato-etiqueta">Fecha de revisión</span>
              <span class="dato-valor">{{ recibo.resuelto_at }} (Honduras)</span>
            </div>

          </div>

          <div class="resultado-comentario">
            <span class="dato-etiqueta">Comentario de revisión</span>
            <p>{{ recibo.comentario }}</p>
          </div>

        </div>

        <div
            v-if="recibo.estado === 'APROBADO' && !token"
            class="resultado-acciones"
        >
          <v-btn
              variant="outlined"
              color="primary"
              rounded="lg"
              height="44"
              prepend-icon="mdi-printer-outline"
              class="accion-btn"
              @click="imprimir"
          >
            Abrir recibo PDF
          </v-btn>
        </div>

      </section>

    </template>

  </div>
</template>

<style scoped>
.recibo-revision {
  --recibo-borde: rgba(var(--v-theme-on-surface), 0.10);
  --recibo-secundario: rgba(var(--v-theme-on-surface), 0.60);
  --recibo-fondo: rgba(var(--v-theme-on-surface), 0.025);
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* RESUMEN DEL RECIBO */

.recibo-resumen {
  position: relative;
  overflow: hidden;
  padding: 24px;
  border: 1px solid rgba(var(--v-theme-primary), 0.18);
  border-radius: 14px;
  background: linear-gradient(
      125deg,
      rgba(var(--v-theme-primary), 0.075),
      rgb(var(--v-theme-surface)) 75%
  );
}

.resumen-superior {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
}

.recibo-identificacion {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.recibo-icono {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
}

.recibo-identificacion-texto {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 3px;
}

.recibo-etiqueta {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
  color: var(--recibo-secundario);
}

.recibo-correlativo {
  margin: 0;
  font-size: 19px;
  font-weight: 750;
  line-height: 1.3;
  letter-spacing: -0.4px;
  overflow-wrap: anywhere;
}

.estado-chip {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.resumen-inferior {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 24px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid var(--recibo-borde);
}

.resumen-importe {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.importe-etiqueta {
  font-size: 12px;
  font-weight: 500;
  color: var(--recibo-secundario);
}

.importe-valor {
  font-size: clamp(28px, 4vw, 38px);
  font-weight: 750;
  line-height: 1.3;
  letter-spacing: -1.4px;
  color: rgb(var(--v-theme-primary));
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.importe-moneda {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0;
}

.importe-moneda-texto {
  font-size: 10px;
  color: var(--recibo-secundario);
}

.resumen-beneficiario {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  min-width: 0;
  border: 1px solid var(--recibo-borde);
  border-radius: 10px;
  background: rgb(var(--v-theme-surface));
}

.beneficiario-icono {
  flex-shrink: 0;
  color: rgb(var(--v-theme-primary));
}

.beneficiario-texto {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.beneficiario-nombre {
  font-size: 15px;
  font-weight: 650;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

/* SECCIONES */

.recibo-seccion {
  padding: 22px;
  min-width: 0;
  border: 1px solid var(--recibo-borde);
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
}

.seccion-encabezado {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 20px;
}

.seccion-icono {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), 0.08);
  color: rgb(var(--v-theme-primary));
}

.seccion-titulo {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
}

.seccion-descripcion {
  margin: 3px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--recibo-secundario);
}

/* DATOS INDIVIDUALES */

.datos-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.dato-item,
.dato-amplio {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px;
  min-width: 0;
  border-radius: 9px;
  background: var(--recibo-fondo);
  border: 1px solid var(--recibo-borde);
}

.dato-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  flex-shrink: 0;
  color: var(--recibo-secundario);
}

.dato-contenido {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.dato-etiqueta {
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--recibo-secundario);
}

.dato-valor {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.dato-amplio {
  margin-top: 10px;
}

/* CONCEPTO */

.concepto-box {
  margin-top: 16px;
  padding: 14px 16px;
  border-left: 3px solid rgb(var(--v-theme-primary));
  border-radius: 0 8px 8px 0;
  background: rgba(var(--v-theme-primary), 0.045);
}

.concepto-encabezado {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 7px;
  font-size: 12px;
  font-weight: 650;
  color: rgb(var(--v-theme-primary));
}

.concepto-texto {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* FORMULARIOS */

.formulario-revision,
.campo-contenedor {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.campo-etiqueta {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
}

.campo-requerido {
  color: rgb(var(--v-theme-error));
}

.campo-ayuda {
  margin: 0;
  font-size: 11px;
  color: var(--recibo-secundario);
  line-height: 1.5;
}

.credenciales-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.identidad-aviso {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.05);
  color: var(--recibo-secundario);
  font-size: 11px;
  line-height: 1.6;
}

.identidad-aviso .v-icon {
  flex-shrink: 0;
  color: rgb(var(--v-theme-primary));
}

:deep(.v-field) {
  font-size: 13px;
}

:deep(.v-field__input) {
  font-size: 13px;
}

:deep(.v-field__prepend-inner .v-icon),
:deep(.v-field__append-inner .v-icon) {
  font-size: 19px;
}

:deep(.v-field__outline) {
  --v-field-border-opacity: 0.20;
}

/* ACCIONES */

.recibo-acciones {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 18px 22px;
  border: 1px solid var(--recibo-borde);
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
}

.acciones-informacion {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.acciones-informacion > .v-icon {
  color: var(--recibo-secundario);
}

.acciones-informacion > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.acciones-titulo {
  font-size: 13px;
  font-weight: 650;
}

.acciones-descripcion {
  font-size: 11px;
  color: var(--recibo-secundario);
}

.acciones-botones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.accion-btn {
  font-size: 12px;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
}

/* RESULTADO */

.resultado-box {
  padding: 18px;
  border-radius: 10px;
  border: 1px solid var(--recibo-borde);
}

.resultado-aprobado {
  background: rgba(var(--v-theme-success), 0.055);
  border-color: rgba(var(--v-theme-success), 0.20);
}

.resultado-rechazado {
  background: rgba(var(--v-theme-error), 0.045);
  border-color: rgba(var(--v-theme-error), 0.20);
}

.resultado-encabezado {
  display: flex;
  align-items: center;
  gap: 12px;
}

.resultado-aprobado .resultado-encabezado {
  color: rgb(var(--v-theme-success));
}

.resultado-rechazado .resultado-encabezado {
  color: rgb(var(--v-theme-error));
}

.resultado-titulo {
  font-size: 16px;
  font-weight: 700;
}

.resultado-subtitulo {
  font-size: 11px;
  color: var(--recibo-secundario);
}

.resultado-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--recibo-borde);
}

.resultado-comentario {
  margin-top: 16px;
}

.resultado-comentario p {
  margin-top: 5px;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.resultado-acciones {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* TABLETS */

@media (min-width: 600px) and (max-width: 959px) {
  .datos-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .recibo-resumen,
  .recibo-seccion {
    padding: 18px;
  }

  .recibo-acciones {
    padding: 16px 18px;
  }
}

/* CELULARES */

@media (max-width: 599px) {
  .recibo-revision {
    gap: 12px;
  }

  .recibo-resumen {
    padding: 16px;
    border-radius: 12px;
  }

  .resumen-superior {
    gap: 10px;
  }

  .recibo-identificacion {
    gap: 9px;
  }

  .recibo-icono {
    width: 38px;
    height: 38px;
    border-radius: 9px;
  }

  .recibo-icono .v-icon {
    font-size: 21px !important;
  }

  .recibo-etiqueta {
    font-size: 9px;
    letter-spacing: 0.7px;
  }

  .recibo-correlativo {
    font-size: 15px;
    letter-spacing: -0.2px;
  }

  .estado-chip {
    font-size: 9px;
  }

  .resumen-inferior {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    margin-top: 16px;
    padding-top: 14px;
  }

  .importe-valor {
    font-size: 32px;
  }

  .importe-moneda {
    font-size: 19px;
  }

  .resumen-beneficiario {
    padding: 11px 12px;
  }

  .beneficiario-nombre {
    font-size: 14px;
  }

  .recibo-seccion {
    padding: 14px;
    border-radius: 12px;
  }

  .seccion-encabezado {
    gap: 9px;
    margin-bottom: 14px;
  }

  .seccion-icono {
    width: 34px;
    height: 34px;
  }

  .seccion-titulo {
    font-size: 14px;
  }

  .seccion-descripcion {
    font-size: 11px;
  }

  .datos-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 7px;
  }

  .dato-item,
  .dato-amplio {
    padding: 10px 11px;
    gap: 9px;
  }

  .dato-contenido {
    gap: 3px;
  }

  .dato-etiqueta {
    font-size: 10px;
  }

  .dato-valor {
    font-size: 12px;
  }

  .dato-amplio {
    margin-top: 7px;
  }

  .concepto-box {
    margin-top: 12px;
    padding: 12px;
  }

  .credenciales-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .recibo-acciones {
    flex-direction: column;
    align-items: stretch;
    padding: 14px;
    gap: 14px;
  }

  .acciones-botones {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 8px;
  }

  .accion-btn {
    width: 100%;
    padding: 0 10px;
    font-size: 11px;
  }

  .resultado-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .resultado-box {
    padding: 14px;
  }

  .resultado-acciones {
    width: 100%;
  }

  :deep(.v-field__input) {
    font-size: 16px;
  }
}

/* CELULARES PEQUEÑOS */

@media (max-width: 359px) {
  .recibo-resumen,
  .recibo-seccion {
    padding: 12px;
  }

  .recibo-correlativo {
    font-size: 14px;
  }

  .acciones-botones {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
