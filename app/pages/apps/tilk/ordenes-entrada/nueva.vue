<template>
  <v-container style="max-width: 950px">
    <h1 class="text-h5 mb-4">Crear orden de entrada manual</h1>
    <p v-if="sucursal" class="text-body-2 mb-4">Sucursal: <strong>{{ sucursal.nombre }}</strong></p>
    <v-alert v-if="errorSucursal" type="warning" variant="tonal" class="mb-4">{{ errorSucursal }}</v-alert>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="orden" type="success" variant="tonal">Orden registrada. Referencia interna {{ orden }}.</v-alert>
    <v-form v-else @submit.prevent="guardar">
      <v-card variant="outlined" rounded="lg" class="pa-4">
        <v-autocomplete v-model="proveedor" :items="proveedores" item-title="nombre" item-value="id"
          label="Proveedor" :loading="inicio" :disabled="ocupado || inicio" @update:model-value="cargarArticulos" />
        <v-textarea v-model="observacion" label="Observación" rows="2" auto-grow :disabled="ocupado" />
        <v-autocomplete v-model="articulo" :items="articulos" item-title="etiqueta" item-value="articulo"
          label="Buscar artículo por nombre, código o modelo" return-object clearable
          :loading="cargandoArticulos" :disabled="ocupado || !proveedor || cargandoArticulos" />
        <v-btn class="mb-4" variant="tonal" color="primary" prepend-icon="mdi-plus" :disabled="!articulo || ocupado"
          @click="agregar">Agregar artículo</v-btn>
        <v-divider />
        <div v-for="linea in lineas" :key="linea.articulo" class="py-4">
          <div class="d-flex justify-space-between align-center mb-2">
            <strong>{{ linea.etiqueta }}</strong>
            <v-btn icon="mdi-delete-outline" variant="text" aria-label="Quitar artículo" :disabled="ocupado" @click="lineas = lineas.filter(f => f !== linea)" />
          </div>
          <v-row dense>
            <v-col cols="12" sm="6"><v-text-field v-model.number="linea.cantidad" type="number" min="1" step="1" label="Cantidad" :disabled="ocupado" /></v-col>
            <v-col cols="12" sm="6"><v-select v-model="linea.estado" :items="estados" label="Estado del artículo" :disabled="ocupado" /></v-col>
          </v-row>
          <v-select v-if="linea.compuestos.length" v-model="linea.incluidos" :items="linea.compuestos"
            item-title="nombre" item-value="id" label="Componentes recibidos" multiple chips :disabled="ocupado" />
          <v-divider />
        </div>
        <v-btn type="submit" color="primary" :loading="guardando" :disabled="ocupado || !valido">Registrar orden</v-btn>
      </v-card>
    </v-form>
  </v-container>
</template>

<script setup lang="ts">
const { $api } = useNuxtApp()
type Articulo = { articulo: number; etiqueta: string; is_compuesto: boolean | number; is_motocicleta: boolean | number }
type Linea = Articulo & { cantidad: number; estado: number; compuestos: {id: number; nombre: string}[]; incluidos: number[] }
const { consultarSucursal } = useSucursalOrdenEntrada()
const sucursal = ref<Awaited<ReturnType<typeof consultarSucursal>>>(null)
const errorSucursal = ref('')
const inicio = ref(true)
const cargandoArticulos = ref(false)
const agregando = ref(false)
const guardando = ref(false)
const orden = ref<number>()
const error = ref('')
const proveedor = ref<number>()
const proveedores = ref<{id: number; nombre: string}[]>([])
const articulos = ref<Articulo[]>([])
const articulo = ref<Articulo>()
const observacion = ref('')
const lineas = ref<Linea[]>([])
const estados = [{ title: 'Nuevo', value: 1 }, { title: 'Reingreso', value: 3 }]
const ocupado = computed(() => inicio.value || guardando.value || agregando.value)
const valido = computed(() => sucursal.value && proveedor.value && lineas.value.length &&
  lineas.value.every(f => Number.isSafeInteger(f.cantidad) && f.cantidad > 0 &&
    (Number(f.is_compuesto) !== 1 || f.incluidos.length)))

onMounted(() => {
  void consultarSucursal().then(actual => {
    sucursal.value = actual
    if (!actual) errorSucursal.value = 'El usuario no tiene una sucursal asignada.'
  }).catch(() => {
    errorSucursal.value = 'No se pudo consultar la sucursal asignada.'
  })
  void $api.get('proveedores').then(({ data }) => {
    if (!Array.isArray(data.proveedores)) throw new Error('Respuesta inválida')
    proveedores.value = data.proveedores
  }).catch(() => {
    error.value = 'No se pudieron cargar los proveedores.'
  }).finally(() => {
    inicio.value = false
  })
})

async function cargarArticulos(id?: number) {
  articulo.value = undefined
  lineas.value = []
  articulos.value = []
  error.value = ''
  cargandoArticulos.value = Boolean(id)
  if (!id) return
  try {
    const { data } = await $api.get('busqueda_x_proveedor/' + id)
    if (proveedor.value !== id) return
    articulos.value = data.inventario.filter((a: Articulo) => Number(a.is_motocicleta) !== 1)
      .map((a: any) => ({ ...a, etiqueta: [a.nombre_articulo, a.codigo_sistema, a.modelo].filter(Boolean).join(' · ') }))
  } catch {
    if (proveedor.value === id) error.value = 'No se pudieron cargar los artículos del proveedor.'
  } finally {
    if (proveedor.value === id) cargandoArticulos.value = false
  }
}

async function agregar() {
  const seleccionado = articulo.value
  if (!seleccionado || ocupado.value) return
  if (lineas.value.some(f => f.articulo === seleccionado.articulo)) {
    error.value = 'El artículo ya está en la orden. Puedes ajustar su cantidad.'
    return
  }
  agregando.value = true
  error.value = ''
  try {
    let compuestos: Linea['compuestos'] = []
    if (Number(seleccionado.is_compuesto) === 1) {
      const { data } = await $api.get('detalles_sucursales/' + seleccionado.articulo)
      compuestos = data.compuestos.map((c: any) => ({ id: Number(c.id), nombre: c.nombre || c.descripcion || 'Componente ' + c.id }))
      if (!compuestos.length) throw new Error('Sin componentes')
    }
    lineas.value.push({ ...seleccionado, cantidad: 1, estado: 1, compuestos, incluidos: compuestos.map(c => c.id) })
    articulo.value = undefined
  } catch {
    error.value = 'No se pudieron cargar los componentes del artículo.'
  } finally {
    agregando.value = false
  }
}

async function guardar() {
  if (!valido.value || ocupado.value || orden.value) return
  guardando.value = true
  error.value = ''
  try {
    const actual = await consultarSucursal()
    if (!actual || actual.id !== sucursal.value?.id) {
      sucursal.value = actual
      errorSucursal.value = actual
        ? 'Tu sucursal cambió. Verifica la sucursal indicada antes de registrar.'
        : 'El usuario no tiene una sucursal asignada.'
      return
    }
    errorSucursal.value = ''
    const { data } = await $api.post('ordenes_entrada', {
      tipo: 3, sucursal: actual.id, proveedor: proveedor.value, observacion: observacion.value.trim(),
      articulos: lineas.value.map(f => ({
        articulo: f.articulo, cantidad: f.cantidad, estado: f.estado, isCompuesto: Number(f.is_compuesto) === 1,
        rCompuestos: f.incluidos.map(id => ({ compuesto_id: id, is: true })),
      })),
    }, { timeout: 60000 })
    if (!data.orden) throw new Error('Sin referencia')
    orden.value = data.orden
  } catch {
    error.value = 'No se pudo confirmar el registro. Consulta las órdenes de la sucursal antes de intentar otra vez.'
  } finally {
    guardando.value = false
  }
}
</script>
