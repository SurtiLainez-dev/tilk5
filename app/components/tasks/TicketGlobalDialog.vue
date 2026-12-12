<template>
  <v-dialog v-model="visible" max-width="560" :scrim="!capturando" :persistent="enviando || capturando">
    <v-card v-show="!capturando" title="Crear ticket">
      <v-card-text>
        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
        <v-text-field v-model="titulo" label="Título" maxlength="255" counter />
        <v-textarea v-model="detalle" label="Describe el problema" maxlength="8000" rows="4" />
        <v-btn variant="tonal" prepend-icon="mdi-monitor-screenshot" :loading="capturando" @click="capturar">
          Adjuntar captura de esta pantalla
        </v-btn>
        <v-btn variant="text" @click="archivo?.click()">Elegir PNG</v-btn>
        <input ref="archivo" type="file" accept="image/png" hidden @change="seleccionar" />
        <div v-if="captura" class="mt-3">
          <v-img :src="preview" max-height="200" alt="Vista previa de la captura que se enviará" />
          <v-btn variant="text" @click="limpiarCaptura">Quitar captura</v-btn>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="enviando" @click="visible = false">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :disabled="!titulo.trim() || !detalle.trim() || capturando" :loading="enviando" @click="enviar">
          Enviar a soporte
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <v-snackbar v-model="confirmacion">Ticket enviado a soporte.</v-snackbar>
</template>

<script setup lang="ts">
const visible = defineModel<boolean>({ required: true })
const { $api2 } = useNuxtApp()
const route = useRoute()
const ruta = ref('')
const titulo = ref('')
const detalle = ref('')
const captura = ref('')
const preview = ref('')
const archivo = ref<HTMLInputElement>()
const error = ref('')
const enviando = ref(false)
const capturando = ref(false)
const confirmacion = ref(false)

function limpiarCaptura() {
  captura.value = ''
  preview.value = ''
}

watch(visible, valor => {
  if (!valor) {
    titulo.value = ''
    detalle.value = ''
    error.value = ''
    limpiarCaptura()
  } else ruta.value = route.path
})

function prepararImagen(imagen: CanvasImageSource, ancho: number, alto: number) {
  const lienzo = document.createElement('canvas')
  for (let lado = 1280; lado >= 320; lado -= 160) {
    const escala = Math.min(1, lado / Math.max(ancho, alto))
    lienzo.width = Math.max(1, Math.round(ancho * escala))
    lienzo.height = Math.max(1, Math.round(alto * escala))
    const contexto = lienzo.getContext('2d')
    if (!contexto) break
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
    const url = lienzo.toDataURL('image/png')
    const datos = url.split(',')[1]
    if (datos && datos.length <= 75_000 && visible.value) {
      captura.value = datos
      preview.value = url
      return
    }
  }
  throw new Error('La captura es demasiado grande.')
}

async function capturar() {
  capturando.value = true
  error.value = ''
  let fuente: MediaStream | undefined
  try {
    fuente = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
    const video = document.createElement('video')
    video.muted = true
    video.srcObject = fuente
    await video.play()
    prepararImagen(video, video.videoWidth, video.videoHeight)
    video.srcObject = null
  } catch {
    error.value = 'No se pudo preparar la captura. Puedes elegir un PNG o enviar el ticket sin imagen.'
  } finally {
    fuente?.getTracks().forEach(pista => pista.stop())
    capturando.value = false
  }
}

async function seleccionar(evento: Event) {
  const input = evento.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  error.value = ''
  try {
    if (file.type !== 'image/png' || file.size > 10_000_000) throw new Error()
    const imagen = await createImageBitmap(file)
    try { prepararImagen(imagen, imagen.width, imagen.height) } finally { imagen.close() }
  } catch {
    error.value = 'No se pudo preparar el PNG. Intenta con una imagen más pequeña.'
  }
}

async function enviar() {
  error.value = ''
  enviando.value = true
  try {
    await $api2.post('tk/tickets', { titulo: titulo.value, detalle: detalle.value, ruta: ruta.value, captura: captura.value || undefined })
    window.dispatchEvent(new Event('tk:tickets-actualizados'))
    visible.value = false
    confirmacion.value = true
  } catch {
    error.value = 'No se pudo enviar el ticket. Revisa la conexión y vuelve a intentarlo.'
  } finally {
    enviando.value = false
  }
}
</script>
