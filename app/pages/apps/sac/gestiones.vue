<template>
  <main class="gestiones">
    <header class="hero">
      <div>
        <span class="eyebrow"><v-icon start icon="mdi-headset" /> SAC / POSVENTA</span>
        <h1>Gestiones</h1>
        <p>Seguimiento de las ventas y opinión de nuestros clientes.</p>
      </div>
      <v-btn v-if="vista === 'preguntas'" color="white" prepend-icon="mdi-plus" @click="editarPregunta()">Nueva pregunta</v-btn>
    </header>

    <nav class="views" aria-label="Vistas de gestiones">
      <NuxtLink v-for="opcion in vistas" :key="opcion.id" :to="ruta(opcion.id)"
        :class="{ selected: vista === opcion.id }" :aria-current="vista === opcion.id ? 'page' : undefined">
        <v-icon :icon="opcion.icono" size="20" /> {{ opcion.etiqueta }}
      </NuxtLink>
    </nav>

    <v-alert v-if="error" class="mb-4" type="error" variant="tonal" density="compact">
      {{ error }}
      <template #append><v-btn v-if="falloCarga" variant="text" size="small" @click="cargar">Reintentar</v-btn></template>
    </v-alert>
    <v-alert v-if="aviso" class="mb-4" type="success" variant="tonal" density="compact" closable @click:close="aviso = ''">{{ aviso }}</v-alert>

    <section v-if="vista === 'pendientes' || vista === 'realizadas'" class="surface">
      <div class="section-head">
        <div>
          <h2>{{ vista === 'pendientes' ? 'Bandeja de llamadas' : 'Historial de gestiones' }}</h2>
          <p>{{ vista === 'pendientes' ? 'Abre una venta para iniciar o retomar el seguimiento.' : 'Consulta las respuestas y el agente que completó la llamada.' }}</p>
        </div>
        <form class="search" @submit.prevent="buscar">
          <v-text-field v-model="busqueda" label="Cliente, factura o venta" prepend-inner-icon="mdi-magnify" variant="outlined" density="compact" hide-details />
          <v-btn type="submit" variant="tonal" color="teal-darken-4">Buscar</v-btn>
        </form>
      </div>
      <v-progress-linear v-if="cargando" indeterminate color="teal" />
      <div v-else-if="!falloCarga && !filas.length" class="empty"><v-icon icon="mdi-inbox-outline" size="38" /><p>No hay gestiones para mostrar.</p></div>
      <v-table v-else-if="filas.length" class="sales-table">
        <thead><tr><th>Cliente</th><th>Factura</th><th>Compra</th><th>Sucursal</th><th>Estado</th><th>Acción</th></tr></thead>
        <tbody>
          <tr v-for="fila in filas" :key="fila.venta_id">
            <td><strong>{{ fila.cliente || 'Cliente sin identificar' }}</strong><small>{{ fila.telefono || 'Sin teléfono' }}</small></td>
            <td><strong>{{ fila.factura }}</strong><small v-if="fila.cuenta">Cuenta {{ fila.cuenta }}</small><small>{{ fila.fecha }}</small></td>
            <td>{{ tipoCompra(fila.tipo_venta) }}</td>
            <td>{{ fila.sucursal || '—' }}</td>
            <td><span class="status" :class="fila.estado">{{ estados[fila.estado] }}</span><small v-if="fila.agente">{{ fila.agente }}</small></td>
            <td><v-btn variant="text" color="teal-darken-4" :loading="abriendo === fila.venta_id" :disabled="!!abriendo"
              :append-icon="vista === 'pendientes' ? 'mdi-arrow-right' : 'mdi-file-eye-outline'" @click="abrir(fila)">
              {{ vista === 'pendientes' ? 'Abrir gestión' : 'Ver resumen' }}
            </v-btn></td>
          </tr>
        </tbody>
      </v-table>
      <footer v-if="pagina > 1 || siguiente" class="pagination">
        <v-btn variant="text" :disabled="pagina === 1 || cargando" @click="paginar(-1)">Anterior</v-btn>
        <span>Página {{ pagina }}</span>
        <v-btn variant="text" :disabled="!siguiente || cargando" @click="paginar(1)">Siguiente</v-btn>
      </footer>
    </section>

    <section v-else-if="vista === 'preguntas'" class="surface">
      <div class="section-head">
        <div><h2>Cuestionario de posventa</h2><p>Las preguntas activas se aplican al iniciar una gestión nueva.</p></div>
      </div>
      <v-progress-linear v-if="cargando" indeterminate color="teal" />
      <div v-else-if="!falloCarga && !preguntas.length" class="empty">Agrega la primera pregunta del cuestionario.</div>
      <div v-for="pregunta in preguntas" :key="pregunta.id" class="question-row">
        <span class="question-icon"><v-icon :icon="iconos[pregunta.tipo]" /></span>
        <div><strong>{{ pregunta.texto }}</strong><small>{{ tipos[pregunta.tipo] }} · {{ pregunta.requerida ? 'Obligatoria' : 'Opcional' }} · Orden {{ pregunta.orden }}</small></div>
        <span class="status" :class="{ realizada: pregunta.activa }">{{ pregunta.activa ? 'Activa' : 'Inactiva' }}</span>
        <v-btn icon="mdi-pencil-outline" variant="text" aria-label="Editar pregunta" @click="editarPregunta(pregunta)" />
      </div>
    </section>

    <template v-else>
      <form class="surface report-filters" @submit.prevent="cargar">
        <v-text-field v-model="desde" type="date" label="Desde" variant="outlined" density="compact" hide-details />
        <v-text-field v-model="hasta" type="date" label="Hasta" variant="outlined" density="compact" hide-details />
        <v-select v-model="sucursal" label="Sucursal" :items="reporte?.sucursales ?? []" item-title="nombre" item-value="id" clearable variant="outlined" density="compact" hide-details />
        <v-select v-model="tipo" label="Compra" :items="compras" clearable variant="outlined" density="compact" hide-details />
        <v-btn type="submit" color="teal-darken-4" :loading="cargando">Aplicar filtros</v-btn>
      </form>
      <div v-if="reporte" class="metrics">
        <article v-for="metrica in metricas" :key="metrica.titulo" class="surface metric">
          <v-icon :icon="metrica.icono" /><strong>{{ metrica.valor }}</strong><span>{{ metrica.titulo }}</span><small>{{ metrica.detalle }}</small>
        </article>
      </div>
      <div v-if="reporte" class="report-grid">
        <section class="surface">
          <div class="section-head"><div><h2>Calificación por pregunta</h2><p>Promedios de las respuestas con estrellas.</p></div></div>
          <div v-if="!reporte.calificaciones.length" class="empty">Todavía no hay calificaciones en este período.</div>
          <div v-for="(fila, indice) in reporte.calificaciones" :key="indice" class="rating-row">
            <strong>{{ fila.texto }}</strong><span><v-icon icon="mdi-star" color="amber-darken-3" /> {{ fila.promedio }} / 5</span><small>{{ fila.respuestas }} respuestas</small>
          </div>
        </section>
        <section class="surface">
          <div class="section-head"><div><h2>Registro nocturno</h2><p>Solo procesa la fecha comercial recién cerrada y omite las ventas ya registradas.</p></div></div>
          <div v-if="!reporte.cortes.length" class="empty">Sin ejecuciones nocturnas en este período.</div>
          <v-table v-else density="compact">
            <thead><tr><th>Fecha de venta</th><th>Registros nuevos</th></tr></thead>
            <tbody><tr v-for="corte in reporte.cortes" :key="corte.fecha"><td>{{ corte.fecha }}</td><td>{{ corte.registradas }}</td></tr></tbody>
          </v-table>
        </section>
      </div>
    </template>

    <v-dialog v-model="entrevista" max-width="920" scrollable :persistent="guardando">
      <v-card v-if="gestion" class="interview">
        <header class="interview-header">
          <div><span class="eyebrow">FACTURA {{ gestion.factura }}<template v-if="gestion.cuenta"> · CUENTA {{ gestion.cuenta }}</template></span><h2>{{ gestion.cliente || 'Cliente sin identificar' }}</h2></div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar gestión" :disabled="guardando" @click="entrevista = false" />
        </header>
        <v-card-text class="dialog-body">
          <v-alert v-if="errorDialogo" class="mb-4" type="error" variant="tonal" density="compact">{{ errorDialogo }}</v-alert>
          <div class="call-grid">
            <aside class="sale-details">
              <span class="eyebrow">DATOS DE LA VENTA</span>
              <a v-if="gestion.telefono" class="phone" :href="'tel:' + gestion.telefono.replace(/[^+\d]/g, '')"><v-icon icon="mdi-phone-outline" size="19" />{{ gestion.telefono }}</a>
              <strong v-else>Sin teléfono registrado</strong>
              <p>{{ tipoCompra(gestion.tipo_venta) }} · {{ gestion.fecha }}</p>
              <p>{{ gestion.sucursal || 'Sucursal sin identificar' }}</p>
              <h3>Artículos</h3>
              <ul v-if="gestion.articulos.length"><li v-for="(articulo, i) in gestion.articulos" :key="i">{{ articulo.cantidad }} × {{ articulo.nombre }}</li></ul>
              <p v-else>Sin detalle de artículos.</p>
              <template v-if="gestion.intentos.length">
                <h3>Últimos intentos</h3>
                <p v-for="(intento, i) in gestion.intentos.slice(0, 4)" :key="i">
                  {{ resultados[intento.resultado] || intento.resultado }}<br /><small>{{ intento.fecha }} · {{ intento.agente }}</small>
                </p>
              </template>
            </aside>
            <div v-if="resumen || gestion.estado === 'realizada'" class="question-body">
              <h3>Resumen de respuestas</h3>
              <p v-if="gestion.finalizada">Completada por {{ gestion.agente }} · {{ gestion.finalizada }}</p>
              <dl class="answers">
                <template v-for="(pregunta, indice) in gestion.cuestionario" :key="pregunta.id">
                  <dt>{{ indice + 1 }}. {{ pregunta.texto }}</dt>
                  <dd>{{ respuestaVisible(pregunta) }}</dd>
                </template>
              </dl>
            </div>
            <div v-else-if="actual" class="question-body">
              <div class="step"><span>Pregunta {{ paso + 1 }} de {{ gestion.cuestionario.length }}</span><span>{{ actual.requerida ? 'Obligatoria' : 'Opcional' }}</span></div>
              <v-progress-linear :model-value="((paso + 1) / gestion.cuestionario.length) * 100" color="teal" rounded />
              <h3>{{ actual.texto }}</h3>
              <fieldset v-if="actual.tipo === 'estrellas'" class="stars">
                <legend class="sr-only">Calificación del 1 al 5</legend>
                <label v-for="n in 5" :key="n" :class="{ lit: Number(respuestas[actual.id]) >= n }">
                  <input v-model="respuestas[actual.id]" type="radio" :name="'pregunta-' + actual.id" :value="n" :aria-label="n + ' de 5 estrellas'" />
                  <v-icon :icon="Number(respuestas[actual.id]) >= n ? 'mdi-star' : 'mdi-star-outline'" />
                </label>
              </fieldset>
              <div v-if="actual.tipo === 'estrellas'" class="scale"><span>Muy deficiente</span><span>Excelente</span></div>
              <v-radio-group v-if="actual.opciones?.length" v-model="respuestas[actual.id]" color="teal-darken-3" hide-details>
                <v-radio v-for="opcion in actual.opciones" :key="opcion" :label="opcion" :value="opcion" />
              </v-radio-group>
              <v-textarea v-if="actual.tipo === 'texto'" v-model="respuestas[actual.id]" label="Respuesta del cliente" variant="outlined" auto-grow rows="3" maxlength="4000" counter />
            </div>
          </div>
        </v-card-text>
        <v-card-actions v-if="gestion.estado !== 'realizada'" class="interview-actions">
          <v-btn v-if="!resumen" variant="text" color="blue-grey-darken-2" :disabled="guardando" @click="accion(gestion.telefono ? 'no_contesto' : 'sin_telefono')">
            {{ gestion.telefono ? 'No contestó' : 'Registrar sin teléfono' }}
          </v-btn>
          <v-spacer />
          <v-btn v-if="resumen" variant="outlined" :disabled="guardando" @click="resumen = false; paso = 0">Editar respuestas</v-btn>
          <v-btn v-else variant="text" :disabled="paso === 0 || guardando" @click="paso--">Anterior</v-btn>
          <v-btn v-if="resumen" color="teal-darken-4" variant="flat" :loading="guardando" prepend-icon="mdi-send-outline" @click="accion('enviar')">Enviar gestión</v-btn>
          <v-btn v-else color="teal-darken-4" variant="flat" :loading="guardando" :disabled="!puedeAvanzar" append-icon="mdi-arrow-right" @click="avanzar">
            {{ paso + 1 === gestion.cuestionario.length ? 'Terminar' : 'Siguiente' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="editor" max-width="590" :persistent="guardando">
      <v-card class="editor">
        <v-card-title>{{ borrador.id ? 'Editar pregunta' : 'Crear pregunta' }}</v-card-title>
        <v-form @submit.prevent="guardarPregunta">
          <v-card-text>
            <v-alert v-if="errorDialogo" class="mb-4" type="error" variant="tonal" density="compact">{{ errorDialogo }}</v-alert>
            <v-textarea v-model="borrador.texto" label="Pregunta" rows="2" maxlength="400" variant="outlined" autofocus />
            <v-select v-model="borrador.tipo" label="Tipo de respuesta" :items="opcionesTipo" variant="outlined" />
            <v-textarea v-if="borrador.tipo !== 'texto'" v-model="opcionesTexto" :label="borrador.tipo === 'estrellas' ? 'Excepciones opcionales · una por línea' : 'Opciones · una por línea'" rows="2" variant="outlined" />
            <v-text-field v-model.number="borrador.orden" type="number" min="0" max="100000" label="Orden de aparición" variant="outlined" />
            <v-checkbox v-model="borrador.requerida" label="Respuesta obligatoria" density="compact" hide-details />
            <v-checkbox v-model="borrador.activa" label="Activa en nuevas gestiones" density="compact" hide-details />
          </v-card-text>
          <v-card-actions><v-spacer /><v-btn :disabled="guardando" @click="editor = false">Cancelar</v-btn><v-btn type="submit" color="teal-darken-4" variant="flat" :loading="guardando" :disabled="!borrador.texto.trim()">Guardar pregunta</v-btn></v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
  </main>
</template>

<script setup lang="ts">
type Tipo = 'estrellas' | 'opcion' | 'texto'
type Vista = 'pendientes' | 'realizadas' | 'preguntas' | 'informes'
type Estado = 'pendiente' | 'en_curso' | 'realizada'
interface Pregunta { id?: number; texto: string; tipo: Tipo; orden: number; opciones?: string[] | null; activa: boolean; requerida: boolean }
interface Fila { venta_id: string; factura: string; cuenta?: string; fecha: string; sucursal?: string; tipo_venta: number; cliente: string; estado: Estado; telefono?: string; agente?: string }
interface Gestion extends Fila {
  cuestionario: (Pregunta & { id: number })[]
  respuestas: Record<number, string | number>
  articulos: { nombre: string; cantidad: number }[]
  intentos: { resultado: string; fecha: string; agente?: string }[]
  finalizada?: string
}
interface Reporte {
  ventas: number; realizadas: number; llamadas: number; recomienda: number; recomendaciones: number
  sucursales: { id: string; nombre: string }[]
  calificaciones: { texto: string; respuestas: number; promedio: number }[]
  cortes: { fecha: string; registradas: number }[]
}

const vistas: { id: Vista; etiqueta: string; icono: string }[] = [
  { id: 'pendientes', etiqueta: 'Gestiones pendientes', icono: 'mdi-phone-clock-outline' },
  { id: 'realizadas', etiqueta: 'Gestiones realizadas', icono: 'mdi-check-circle-outline' },
  { id: 'preguntas', etiqueta: 'Crear preguntas', icono: 'mdi-text-box-edit-outline' },
  { id: 'informes', etiqueta: 'Informes', icono: 'mdi-chart-box-outline' },
]
const estados = { pendiente: 'Pendiente', en_curso: 'En curso', realizada: 'Realizada' }
const resultados: Record<string, string> = { no_contesto: 'No contestó', sin_telefono: 'Sin teléfono', completada: 'Completada' }
const tipos = { estrellas: 'Estrellas del 1 al 5', opcion: 'Selección de respuesta', texto: 'Texto libre' }
const iconos = { estrellas: 'mdi-star-outline', opcion: 'mdi-format-list-bulleted', texto: 'mdi-text-long' }
const opcionesTipo = Object.entries(tipos).map(([value, title]) => ({ value, title }))
const compras = [{ value: '1', title: 'Contado' }, { value: '2', title: 'Crédito' }]
const base = '/sac/gestiones'
const ruta = (id: Vista) => ({ path: '/apps/sac/gestiones', query: { vista: id } })
const route = useRoute()
const { $api2 } = useNuxtApp()
const vista = computed<Vista>(() => vistas.find(opcion => opcion.id === route.query.vista)?.id ?? 'pendientes')
const filas = ref<Fila[]>([])
const pagina = ref(1)
const siguiente = ref(false)
const busqueda = ref('')
const preguntas = ref<Pregunta[]>([])
const reporte = ref<Reporte>()
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Tegucigalpa', year: 'numeric', month: '2-digit', day: '2-digit' }).format()
const desde = ref(hoy.slice(0, 7) + '-01')
const hasta = ref(hoy)
const sucursal = ref('')
const tipo = ref('')
const cargando = ref(false)
const error = ref('')
const falloCarga = ref(false)
const aviso = ref('')
const errorDialogo = ref('')
const guardando = ref(false)
const abriendo = ref('')
const entrevista = ref(false)
const gestion = ref<Gestion>()
const respuestas = ref<Gestion['respuestas']>({})
const paso = ref(0)
const resumen = ref(false)
const actual = computed(() => gestion.value?.cuestionario[paso.value])
const puedeAvanzar = computed(() => !!actual.value && (!actual.value.requerida || String(respuestas.value[actual.value.id] ?? '').trim().length > 0))
const editor = ref(false)
const borrador = ref<Pregunta>({ texto: '', tipo: 'opcion', orden: 10, activa: true, requerida: true })
const opcionesTexto = ref('')
let consulta: AbortController | undefined

const porcentaje = (n: number, total: number) => total ? Math.round(n / total * 100) + '%' : '—'
const metricas = computed(() => {
  const r = reporte.value
  if (!r) return []
  return [
    { titulo: 'Ventas registradas', valor: r.ventas, detalle: 'En el período seleccionado', icono: 'mdi-receipt-text-outline' },
    { titulo: 'Gestiones realizadas', valor: r.realizadas, detalle: porcentaje(r.realizadas, r.ventas) + ' de las ventas', icono: 'mdi-check-circle-outline' },
    { titulo: 'Tasa de contacto', valor: porcentaje(r.realizadas, r.llamadas), detalle: 'Completadas entre ventas con intento de llamada', icono: 'mdi-phone-check-outline' },
    { titulo: 'Recomendarían a SL', valor: porcentaje(r.recomienda, r.recomendaciones), detalle: r.recomendaciones + ' respuestas válidas', icono: 'mdi-thumb-up-outline' },
  ]
})

function tipoCompra(valor: number) {
  return compras.find(compra => compra.value === String(valor))?.title ?? 'Sin clasificar'
}

function mensaje(causa: unknown) {
  const fallo = causa as { response?: { data?: { message?: unknown } } }
  const texto = fallo.response?.data?.message
  return typeof texto === 'string' ? texto : 'No se pudo completar la solicitud. Intenta de nuevo.'
}

async function cargar() {
  consulta?.abort()
  const actual = new AbortController()
  consulta = actual
  const signal = actual.signal
  error.value = ''
  falloCarga.value = false
  cargando.value = true
  try {
    if (vista.value === 'preguntas') {
      preguntas.value = (await $api2.get<Pregunta[]>(base + '/preguntas', { signal })).data
    } else if (vista.value === 'informes') {
      reporte.value = (await $api2.get<Reporte>(base + '/informes', { signal, params: { desde: desde.value, hasta: hasta.value, sucursal: sucursal.value || '', tipo: tipo.value || '' } })).data
    } else {
      const { data } = await $api2.get<{ filas: Fila[]; siguiente: boolean }>(base, { signal, params: { vista: vista.value, pagina: pagina.value, q: busqueda.value } })
      filas.value = data.filas
      siguiente.value = data.siguiente
    }
  } catch (causa) {
    if (!signal.aborted) {
      falloCarga.value = true
      error.value = mensaje(causa)
    }
  } finally {
    if (!signal.aborted) cargando.value = false
  }
}
function buscar() { pagina.value = 1; void cargar() }
function paginar(cambio: number) { pagina.value += cambio; void cargar() }
watch(vista, () => { aviso.value = ''; busqueda.value = ''; buscar() })
onMounted(cargar)
onBeforeUnmount(() => consulta?.abort())

async function abrir(fila: Fila) {
  abriendo.value = fila.venta_id
  error.value = ''
  errorDialogo.value = ''
  try {
    const url = base + '/' + fila.venta_id
    const { data } = fila.estado === 'realizada' ? await $api2.get<Gestion>(url)
      : await $api2.post<Gestion>(url + '/accion', { accion: 'iniciar' })
    gestion.value = data
    respuestas.value = { ...data.respuestas }
    const primera = data.cuestionario.findIndex(pregunta => !respuestas.value[pregunta.id])
    paso.value = primera < 0 ? 0 : primera
    resumen.value = false
    entrevista.value = true
  } catch (causa) {
    error.value = mensaje(causa)
  } finally {
    abriendo.value = ''
  }
}

async function accion(nombre: 'guardar' | 'enviar' | 'no_contesto' | 'sin_telefono') {
  if (!gestion.value || guardando.value) return false
  guardando.value = true
  errorDialogo.value = ''
  try {
    const { data } = await $api2.post<Gestion>(base + '/' + gestion.value.venta_id + '/accion', { accion: nombre, respuestas: respuestas.value })
    gestion.value = data
    if (nombre !== 'guardar') {
      entrevista.value = false
      aviso.value = nombre === 'enviar' ? 'Gestión realizada. Las respuestas quedaron registradas.' : 'Intento registrado. La gestión sigue pendiente.'
      void cargar()
    }
    return true
  } catch (causa) {
    errorDialogo.value = mensaje(causa)
    return false
  } finally {
    guardando.value = false
  }
}

async function avanzar() {
  if (!puedeAvanzar.value || !await accion('guardar')) return
  if (paso.value + 1 === gestion.value?.cuestionario.length) resumen.value = true
  else paso.value++
}

function respuestaVisible(pregunta: Pregunta & { id: number }) {
  const valor = respuestas.value[pregunta.id]
  return typeof valor === 'number' ? valor + ' de 5 estrellas' : valor || 'Sin respuesta'
}

function editarPregunta(pregunta?: Pregunta) {
  errorDialogo.value = ''
  borrador.value = pregunta ? { ...pregunta } : { texto: '', tipo: 'opcion', orden: (preguntas.value.at(-1)?.orden ?? 0) + 10, activa: true, requerida: true }
  opcionesTexto.value = pregunta?.opciones?.join('\n') ?? (pregunta ? '' : 'Sí\nNo')
  editor.value = true
}

async function guardarPregunta() {
  if (guardando.value) return
  guardando.value = true
  errorDialogo.value = ''
  try {
    const body = { ...borrador.value, opciones: borrador.value.tipo === 'texto' ? [] : opcionesTexto.value.split('\n').map(s => s.trim()).filter(Boolean) }
    if (body.id) await $api2.put(base + '/preguntas/' + body.id, body)
    else await $api2.post(base + '/preguntas', body)
    editor.value = false
    aviso.value = 'Pregunta guardada.'
    void cargar()
  } catch (causa) {
    errorDialogo.value = mensaje(causa)
  } finally {
    guardando.value = false
  }
}
</script>

<style scoped>
.gestiones { --ink: #142c3c; --muted: #526778; --line: #dce8ed; color: var(--ink); padding-bottom: 36px; }
.hero { background: linear-gradient(120deg,#0c2c45,#105b60); color: white; border-radius: 22px; padding: clamp(24px,4vw,46px); display:flex; justify-content:space-between; align-items:center; gap:20px; flex-wrap:wrap; }
.hero h1 { font-size: clamp(34px,5vw,55px); line-height: 1.05; margin-block: 10px; letter-spacing:-.04em; }
.hero p { color:#d2eeed; margin:0; }
.eyebrow { font-size:.74rem; font-weight:800; letter-spacing:.12em; }
.views { display:flex; flex-wrap:wrap; gap:8px; margin:18px 0; }
.views a { color:#385367; text-decoration:none; display:flex; align-items:center; gap:8px; border:1px solid var(--line); padding:9px 14px; border-radius:10px; font-weight:700; }
.views a:hover, .views .selected { background:#e5f5f1; color:#115a51; border-color:#a8d8ce; }
.surface { border:1px solid var(--line); border-radius:16px; background:white; overflow:hidden; box-shadow:0 6px 18px #142c3c08; }
.section-head { display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; padding:21px; }
.section-head h2 { font-size:1.23rem; margin:0 0 3px; }
.section-head p, small, .sale-details p { color:#526778; }
.search { display:flex; align-items:center; gap:8px; width:min(100%,390px); }
table small, .question-row small { display:block; }
.sales-table :deep(th) { background:#f0f6f8; white-space:nowrap; }
.sales-table :deep(td) { padding-block:10px; }
.status { border-radius:20px; background:#fff2dc; color:#765016; font-size:.78rem; font-weight:750; padding:4px 10px; white-space:nowrap; }
.status.realizada { background:#def4eb; color:#185d45; }
.status.en_curso { background:#e1effb; color:#1a517b; }
.empty { color:#526778; text-align:center; padding:38px 18px; }
.pagination { display:flex; align-items:center; justify-content:flex-end; gap:8px; border-top:1px solid var(--line); padding:8px; }
.question-row { display:grid; grid-template-columns:auto 1fr auto auto; align-items:center; gap:12px; padding:12px 20px; border-top:1px solid var(--line); }
.question-icon { display:grid; place-items:center; border-radius:12px; width:42px; height:42px; color:#185e58; background:#e5f5f1; }
.report-filters, .metrics, .report-grid { display:grid; gap:12px; margin-bottom:16px; }
.report-filters { grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); padding:16px; align-items:center; }
.metrics { grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); }
.metric { display:grid; gap:5px; padding:19px; }
.metric .v-icon { color:#16766a; }
.metric strong { font-size:2rem; line-height:1.1; }
.metric span { font-weight:700; }
.report-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr)); }
.rating-row { border-top:1px solid var(--line); display:grid; grid-template-columns:1fr auto; gap:4px 10px; padding:12px 18px; }
.interview, .editor { border-radius:20px; color:#142c3c; }
.interview-header { display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#103b52; color:white; }
.call-grid { display:grid; grid-template-columns:minmax(205px,1fr) 2fr; gap:20px; }
.sale-details { border-radius:14px; background:#edf5f7; padding:17px; display:flex; flex-direction:column; align-items:flex-start; gap:5px; }
.sale-details h3 { font-size:.97rem; margin-top:13px; }
.sale-details ul { padding-left:18px; }
.phone { display:flex; gap:6px; align-items:center; color:#065e57; font-weight:800; }
.step, .scale { display:flex; justify-content:space-between; font-size:.82rem; gap:10px; color:#526778; margin-bottom:8px; }
.question-body h3 { font-size:1.3rem; margin-block:17px; }
.stars { display:flex; justify-content:space-between; border:0; max-width:340px; }
.stars label { position:relative; cursor:pointer; font-size:30px; color:#567383; padding:8px; border-radius:8px; }
.stars label.lit { color:#9c6100; }
.stars label:focus-within { outline:2px solid #0f7669; }
.stars input, .sr-only { position:absolute; width:1px; height:1px; opacity:0; }
.scale { max-width:340px; }
.answers dt { font-weight:750; }
.answers dd { color:#385367; margin:3px 0 14px; white-space:pre-wrap; overflow-wrap:anywhere; }
.interview-actions { flex-wrap:wrap; padding:12px 18px; border-top:1px solid #dce8ed; }
@media(max-width:620px) {
  .call-grid { grid-template-columns:1fr; }
  .dialog-body { padding:14px !important; }
  .question-row { grid-template-columns:auto 1fr auto; gap:8px; padding:10px; }
  .question-row .status { grid-column:2; justify-self:start; }
  .question-row .v-btn { grid-column:3; grid-row:1 / span 2; }
}
</style>
