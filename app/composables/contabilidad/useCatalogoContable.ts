import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

import { CatalogoContableService } from '@app/services/contabilidad/catalogo-contable.service';

import type {
    CuentaContable,
    CatalogoCuentaNodo,
} from '@apptypes/response/contabilidad/catalogo-contable.types';

export const useCatalogoContable = () => {

    const service = CatalogoContableService();

    const cuentas = ref<CatalogoCuentaNodo[]>([]);
    const resultados = ref<CuentaContable[]>([]);
    const cuentaSeleccionada = ref<CuentaContable | null>(null);

    const textoBusqueda = ref('');
    const cargando = ref(false);
    const buscando = ref(false);
    const cargandoDetalle = ref(false);

    const error = ref<string | null>(null);
    const errorBusqueda = ref<string | null>(null);
    const errorDetalle = ref<string | null>(null);

    const panelMovil = ref<'arbol' | 'detalle'>('arbol');

    let temporizador: ReturnType<typeof setTimeout> | null = null;
    let controladorBusqueda: AbortController | null = null;

    let versionCatalogo = 0;
    let versionDetalle = 0;
    let versionBusqueda = 0;

    const modoBusqueda = computed(() => textoBusqueda.value.trim().length >= 2);

    const slugSeleccionado = computed(() => cuentaSeleccionada.value?.slug ?? null);

    // ==========================================
    // CONVERTIR CUENTA EN NODO
    // ==========================================

    const crearNodo = (cuenta: CuentaContable): CatalogoCuentaNodo => ({
        ...cuenta,
        hijas: [],
        expandida: false,
        cargando: false,
        cargada: false,
        error: null,
    });

    // ==========================================
    // CARGAR CUENTAS PRINCIPALES
    // ==========================================

    const cargarCatalogo = async () => {

        const version = ++versionCatalogo;

        cargando.value = true;
        error.value = null;

        try {

            const respuesta = await service.obtenerRaices();

            if (version !== versionCatalogo) return;

            cuentas.value = respuesta.cuentas.map(crearNodo);

        } catch (e) {

            if (version !== versionCatalogo) return;

            error.value = service.obtenerMensajeError(e);

        } finally {

            if (version === versionCatalogo) cargando.value = false;

        }

    };

    // ==========================================
    // EXPANDIR O CONTRAER UNA CUENTA
    // ==========================================

    const toggleCuenta = async (nodo: CatalogoCuentaNodo) => {

        if (!nodo.tiene_hijas || nodo.cargando) return;

        if (nodo.expandida) {
            nodo.expandida = false;
            return;
        }

        nodo.expandida = true;

        if (nodo.cargada) return;

        const version = versionCatalogo;

        nodo.cargando = true;
        nodo.error = null;

        try {

            const respuesta = await service.obtenerHijas(nodo.slug);

            if (version !== versionCatalogo) return;

            nodo.hijas = respuesta.cuentas.map(crearNodo);
            nodo.cargada = true;

        } catch (e) {

            if (version !== versionCatalogo) return;

            nodo.error = service.obtenerMensajeError(e);

        } finally {

            nodo.cargando = false;

        }

    };

    // ==========================================
    // REINTENTAR CARGA DE SUBCUENTAS
    // ==========================================

    const reintentarHijas = async (nodo: CatalogoCuentaNodo) => {

        nodo.expandida = false;
        nodo.cargada = false;
        nodo.error = null;

        await toggleCuenta(nodo);

    };

    // ==========================================
    // SELECCIONAR CUENTA
    // ==========================================

    const seleccionarCuenta = async (cuenta: CuentaContable) => {

        const version = ++versionDetalle;

        cuentaSeleccionada.value = cuenta;
        panelMovil.value = 'detalle';

        cargandoDetalle.value = true;
        errorDetalle.value = null;

        try {

            const respuesta = await service.obtenerCuenta(cuenta.slug);

            if (version !== versionDetalle) return;

            cuentaSeleccionada.value = respuesta.cuenta;

        } catch (e) {

            if (version !== versionDetalle) return;

            errorDetalle.value = service.obtenerMensajeError(e);

        } finally {

            if (version === versionDetalle) cargandoDetalle.value = false;

        }

    };

    // ==========================================
    // BUSCAR CUENTAS
    // ==========================================

    const buscarCuentas = async () => {

        const termino = textoBusqueda.value.trim();
        const version = ++versionBusqueda;

        controladorBusqueda?.abort();

        if (termino.length < 2) {

            resultados.value = [];
            buscando.value = false;
            errorBusqueda.value = null;

            return;
        }

        const controlador = new AbortController();

        controladorBusqueda = controlador;

        buscando.value = true;
        errorBusqueda.value = null;

        try {

            const respuesta = await service.buscar(termino, 50, controlador.signal);

            if (version !== versionBusqueda || controlador.signal.aborted) return;

            resultados.value = respuesta.cuentas;

        } catch (e) {

            if (version !== versionBusqueda || controlador.signal.aborted) return;

            errorBusqueda.value = service.obtenerMensajeError(e);

        } finally {

            if (version === versionBusqueda) buscando.value = false;

        }

    };

    // ==========================================
    // BUSQUEDA AUTOMATICA
    // ==========================================

    watch(textoBusqueda, (valor) => {

        if (temporizador) clearTimeout(temporizador);

        controladorBusqueda?.abort();

        versionBusqueda++;

        resultados.value = [];
        errorBusqueda.value = null;
        buscando.value = valor.trim().length >= 2;

        if (valor.trim().length < 2) return;

        temporizador = setTimeout(() => {
            void buscarCuentas();
        }, 350);

    });

    // ==========================================
    // LIMPIAR BUSQUEDA
    // ==========================================

    const limpiarBusqueda = () => {

        if (temporizador) clearTimeout(temporizador);

        controladorBusqueda?.abort();

        versionBusqueda++;

        textoBusqueda.value = '';
        resultados.value = [];
        errorBusqueda.value = null;
        buscando.value = false;

    };

    // ==========================================
    // CONTRAER TODAS LAS CUENTAS
    // ==========================================

    const contraerTodas = () => {

        const contraer = (nodos: CatalogoCuentaNodo[]) => {

            for (const nodo of nodos) {

                nodo.expandida = false;

                if (nodo.hijas.length) contraer(nodo.hijas);

            }

        };

        contraer(cuentas.value);

    };

    // ==========================================
    // RECARGAR CATALOGO
    // ==========================================

    const recargar = async () => {

        limpiarBusqueda();

        versionDetalle++;

        cuentaSeleccionada.value = null;
        cargandoDetalle.value = false;
        errorDetalle.value = null;
        panelMovil.value = 'arbol';

        cuentas.value = [];

        await cargarCatalogo();

    };

    // ==========================================
    // CICLO DE VIDA
    // ==========================================

    onMounted(() => {
        void cargarCatalogo();
    });

    onBeforeUnmount(() => {

        if (temporizador) clearTimeout(temporizador);

        controladorBusqueda?.abort();

        versionCatalogo++;
        versionDetalle++;
        versionBusqueda++;

    });

    return {
        cuentas,
        resultados,
        cuentaSeleccionada,
        slugSeleccionado,
        textoBusqueda,
        modoBusqueda,
        cargando,
        buscando,
        cargandoDetalle,
        error,
        errorBusqueda,
        errorDetalle,
        panelMovil,
        cargarCatalogo,
        toggleCuenta,
        reintentarHijas,
        seleccionarCuenta,
        buscarCuentas,
        limpiarBusqueda,
        contraerTodas,
        recargar,
    };

};