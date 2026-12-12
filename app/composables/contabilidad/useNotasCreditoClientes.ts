import { ref, computed, watch, onScopeDispose } from 'vue'
import { NotasCreditoConsultasService } from '@app/services/contabilidad/notas-credito-consultas.service'
import type {
    NotaCreditoListado,
    NotaCreditoDetalle,
    NotaCreditoPaginacion,
    NotaCreditoTipoDocumento
} from "@apptypes/response/contabilidad/nota-credito-consulta";

export function useNotasCreditoClientes() {
    const service = NotasCreditoConsultasService()

    const registros = ref<NotaCreditoListado[]>([])
    const buscar = ref('')
    const pagina = ref(1)
    const cargando = ref(false)
    const errorListado = ref('')
    const paginacion = ref<NotaCreditoPaginacion>({
        pagina_actual: 1,
        por_pagina: 50,
        total: 0,
        ultima_pagina: 0,
        tiene_siguiente: false,
        tiene_anterior: false,
    })

    const drawerAbierto = ref(false)
    const detalle = ref<NotaCreditoDetalle | null>(null)
    const slugSeleccionado = ref<string | null>(null)
    const cargandoDetalle = ref(false)
    const errorDetalle = ref('')
    const documentoCargando = ref<NotaCreditoTipoDocumento | null>(null)

    const dialogoAnular = ref(false)
    const esRechazo = ref(false)
    const anulando = ref(false)
    const notaParaAnular = ref<NotaCreditoDetalle | null>(null)
    const errorAnulacion = ref('')

    const notificacion = ref({
        mostrar: false,
        texto: '',
        color: 'success',
    })

    let temporizador: ReturnType<typeof setTimeout> | null = null
    let secuenciaListado = 0
    let secuenciaDetalle = 0

    const busquedaValida = computed(() => {
        const termino = buscar.value.trim()
        return termino.length === 0 || termino.length >= 3
    })

    const desde = computed(() => {
        if (paginacion.value.total === 0 || registros.value.length === 0) return 0
        return (paginacion.value.pagina_actual - 1) * paginacion.value.por_pagina + 1
    })

    const hasta = computed(() => {
        if (registros.value.length === 0) return 0
        return Math.min(desde.value + registros.value.length - 1, paginacion.value.total)
    })

    function notificar(texto: string, color = 'success') {
        notificacion.value = { mostrar: true, texto, color }
    }

    function cancelarTemporizador() {
        if (temporizador !== null) {
            clearTimeout(temporizador)
            temporizador = null
        }
    }

    async function cargar(paginaSolicitada = pagina.value): Promise<void> {
        if (!busquedaValida.value) return
        cancelarTemporizador()

        const secuencia = ++secuenciaListado
        pagina.value = paginaSolicitada
        cargando.value = true
        errorListado.value = ''

        try {
            const response = await service.index(paginaSolicitada, buscar.value.trim())
            if (secuencia !== secuenciaListado) return

            registros.value = response.data
            paginacion.value = response.pagination

            if (response.data.length === 0 && response.pagination.total > 0 && paginaSolicitada > 1) {
                await cargar(Math.max(1, response.pagination.ultima_pagina))
                return
            }

            pagina.value = response.pagination.pagina_actual
        } catch (error) {
            if (secuencia !== secuenciaListado) return

            errorListado.value = service.obtenerMensajeError(error)
            registros.value = []
            paginacion.value = {
                pagina_actual: paginaSolicitada, por_pagina: 50, total: 0,
                ultima_pagina: 0, tiene_siguiente: false, tiene_anterior: false,
            }
        } finally {
            if (secuencia === secuenciaListado) cargando.value = false
        }
    }

    function cambiarPagina(nuevaPagina: number) {
        if (!Number.isInteger(nuevaPagina) || nuevaPagina < 1 || nuevaPagina === pagina.value) return
        void cargar(nuevaPagina)
    }

    function recargar() {
        if (busquedaValida.value) void cargar(pagina.value)
    }

    function buscarAhora() {
        if (busquedaValida.value) void cargar(1)
    }

    watch(buscar, () => {
        cancelarTemporizador()
        ++secuenciaListado

        cargando.value = false
        pagina.value = 1
        errorListado.value = ''

        if (!busquedaValida.value) return

        temporizador = setTimeout(() => {
            temporizador = null
            void cargar(1)
        }, 400)
    })

    async function cargarDetalle(slug: string): Promise<void> {
        const secuencia = ++secuenciaDetalle

        cargandoDetalle.value = true
        errorDetalle.value = ''
        detalle.value = null

        try {
            const response = await service.detalle(slug)
            if (secuencia !== secuenciaDetalle) return
            detalle.value = response
        } catch (error) {
            if (secuencia !== secuenciaDetalle) return
            errorDetalle.value = service.obtenerMensajeError(error)
        } finally {
            if (secuencia === secuenciaDetalle) cargandoDetalle.value = false
        }
    }

    async function abrirDetalle(registro: NotaCreditoListado) {
        if (!registro.slug || !registro.permite_consultar) {
            notificar('Este registro histórico no tiene un identificador disponible.', 'warning')
            return
        }

        if (anulando.value) return

        slugSeleccionado.value = registro.slug
        drawerAbierto.value = true
        await cargarDetalle(registro.slug)
    }

    function recargarDetalle() {
        if (slugSeleccionado.value) void cargarDetalle(slugSeleccionado.value)
    }

    function cerrarDetalle() {
        if (anulando.value) return

        ++secuenciaDetalle
        drawerAbierto.value = false
        cargandoDetalle.value = false
        slugSeleccionado.value = null
        detalle.value = null
        errorDetalle.value = ''
    }

    async function visualizarDocumento(tipo: NotaCreditoTipoDocumento) {
        const slug = detalle.value?.slug

        if (!slug || documentoCargando.value) return

        // Abrir la pestaña antes de la petición para evitar el bloqueo del navegador.
        const ventana = window.open('about:blank', '_blank')

        if (!ventana) {
            notificar('Permite las ventanas emergentes para visualizar el documento.', 'warning')
            return
        }

        ventana.opener = null
        ventana.document.title = 'Cargando documento...'
        ventana.document.body.textContent = 'Cargando documento, por favor espera...'

        documentoCargando.value = tipo

        try {
            const documento = await service.obtenerArchivo(slug, tipo)
            const url = new URL(documento.url)

            if (url.protocol !== 'https:') {
                throw new Error('La dirección del documento no es segura.')
            }

            if (!ventana.closed) ventana.location.replace(url.href)
        } catch (error) {
            if (!ventana.closed) ventana.close()
            notificar(service.obtenerMensajeError(error), 'error')
        } finally {
            documentoCargando.value = null
        }
    }

    function solicitarAnulacion(rechazo = false) {
        if (!detalle.value?.slug || !(rechazo ? detalle.value.permite_rechazar : detalle.value.permite_anular)) {
            notificar('Esta nota de crédito ya no admite esta acción.', 'warning')
            return
        }

        esRechazo.value = rechazo
        notaParaAnular.value = detalle.value
        errorAnulacion.value = ''
        dialogoAnular.value = true
    }

    function cerrarAnulacion() {
        if (anulando.value) return
        dialogoAnular.value = false
        notaParaAnular.value = null
        errorAnulacion.value = ''
    }

    async function confirmarAnulacion(motivo: string) {
        const slug = notaParaAnular.value?.slug
        const texto = motivo.trim()

        if (anulando.value || !slug) return

        if (texto.length < 5 || texto.length > 400) {
            errorAnulacion.value = 'Ingresa un motivo entre 5 y 400 caracteres.'
            return
        }

        anulando.value = true
        errorAnulacion.value = ''

        try {
            const response = esRechazo.value ? await service.rechazar(slug, texto) : await service.anular(slug, texto)

            dialogoAnular.value = false
            notaParaAnular.value = null

            // Actualizar inmediatamente el estado local.
            const estado = 'data' in response ? response.data : {
                estado: 2, estado_nombre: 'LIQUIDADA', saldo_disponible: 0, permite_rechazar: false,
            }
            registros.value = registros.value.map(registro => registro.slug === slug
                ? { ...registro, ...estado }
                : registro,
            )

            if (detalle.value?.slug === slug) {
                detalle.value = { ...detalle.value, ...estado }
            }

            notificar(response.message)

            // Consultar nuevamente para recuperar la información oficial.
            await Promise.all([
                cargar(pagina.value),
                drawerAbierto.value && slugSeleccionado.value === slug
                    ? cargarDetalle(slug)
                    : Promise.resolve(),
            ])
        } catch (error) {
            errorAnulacion.value = service.obtenerMensajeError(error)
        } finally {
            anulando.value = false
        }
    }

    onScopeDispose(() => {
        cancelarTemporizador()
        ++secuenciaListado
        ++secuenciaDetalle
    })

    return {
        registros, buscar, pagina, cargando, errorListado, paginacion,
        desde, hasta, busquedaValida, drawerAbierto, detalle,
        slugSeleccionado, cargandoDetalle, errorDetalle, documentoCargando,
        dialogoAnular, esRechazo, anulando, notaParaAnular, errorAnulacion, notificacion,
        cargar, cambiarPagina, recargar, buscarAhora, abrirDetalle,
        cerrarDetalle, recargarDetalle, visualizarDocumento, solicitarAnulacion,
        cerrarAnulacion, confirmarAnulacion,
    }
}
