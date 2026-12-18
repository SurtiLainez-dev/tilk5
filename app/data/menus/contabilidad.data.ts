import type { MenuModulo } from './menu.types'

export const contabilidadMenu: MenuModulo[] = [
    {
        key: 'recibos_pago',
        title: 'Recibos de Pagos',
        description: 'Revisión de solicitudes de Caja Chica',
        icon: 'mdi-receipt-text-check-outline',
        disabled: false,
        options: [{
            key: 'recibos_pago_bandeja',
            title: 'Recibos de Pagos',
            icon: 'mdi-receipt-text-check-outline',
            path: '/apps/contabilidad/recibos-pago',
            newTab: true,
        }],
    },


    // ==========================================
    // AJUSTES DE CUENTAS
    // ==========================================

    {
        key: 'ajustes',
        title: 'Ajuste de Cuentas',
        description: 'Gestiones contables de cuentas',
        icon: 'mdi-tune-variant',
        disabled: false,

        options: [

            {
                key: 'nuevo_ajuste',
                title: 'Crear Nuevo Ajuste',
                tabTitle: 'Nuevo Ajuste de Cuenta',
                icon: 'mdi-file-plus-outline',
                path: '/apps/contabilidad/cuentas/nuevo_ajuste',
                newTab: true,
            },

            {
                key: 'ajustes',
                title: 'Ajustes',
                tabTitle: 'Ajustes de Cuentas',
                icon: 'mdi-timer-sand',
                path: '/apps/contabilidad/cuentas/ajustes',
                newTab: true,
            },

            {
                key: 'busqueda_ajustes',
                title: 'Búsqueda Profunda',
                icon: 'mdi-file-search-outline',
                disabled: true,
            },

        ],
    },

    // ==========================================
    // ANTICIPOS
    // ==========================================

    {
        key: 'anticipos',
        title: 'Anticipos',
        description: 'Gestiones con anticipos',
        icon: 'mdi-cash-check',
        disabled: false,

        options: [

            {
                key: 'anticipos_pendientes',
                title: 'Anticipos Pendientes',
                icon: 'mdi-timer-sand',
                path: '/apps/contabilidad/anticipos/pendientes',
                newTab: true,
            },

            {
                key: 'anticipos_ano',
                title: `Anticipos del ${new Date().getFullYear()}`,
                icon: 'mdi-calendar-clock',
                path: '/apps/contabilidad/anticipos/',
                newTab: true,
            },

            {
                key: 'busqueda_anticipos',
                title: 'Búsqueda Profunda',
                tabTitle: 'Búsqueda de Anticipos',
                icon: 'mdi-file-search-outline',
                path: '/apps/contabilidad/anticipos/busqueda',
                newTab: true,
            },

        ],
    },

    // ==========================================
    // NOTAS DE CRÉDITO DE CLIENTES
    // ==========================================

    {
        key: 'nc_clientes',
        title: 'NC de Clientes',
        description: 'Emisión y gestión de notas de crédito',
        icon: 'mdi-account-credit-card-outline',
        disabled: false,

        options: [

            {
                key: 'nueva_nc_cliente',
                title: 'Nueva Nota de Crédito',
                tabTitle: 'Nueva NC de Cliente',
                icon: 'mdi-file-plus-outline',
                path: '/apps/contabilidad/notas-creditos/clientes/nueva',
                newTab: true,
                disabled: false,
            },

            {
                key: 'listado_nc_clientes',
                title: 'Ver Notas de Crédito',
                tabTitle: 'NC de Clientes',
                icon: 'mdi-file-document-multiple-outline',
                path: '/apps/contabilidad/notas-creditos/clientes',
                newTab: true,
                disabled: false,
            },

            {
                key: 'validar_depositos_clientes',
                title: 'Validar depósitos',
                icon: 'mdi-bank-check-outline',
                path: '/apps/contabilidad/notas-creditos/clientes/validar-depositos',
                appKey: 'contabilidad',
                newTab: true,
            },
            {
                key: 'buscar_depositos_clientes',
                title: 'Buscar depósitos por cliente',
                icon: 'mdi-account-search-outline',
                path: '/apps/contabilidad/notas-creditos/clientes/buscar-depositos',
                appKey: 'contabilidad',
                newTab: true,
            },
        ],
    },

    // ==========================================
    // NOTAS DE CRÉDITO DE PROVEEDORES
    // ==========================================

    {
        key: 'nc_proveedores',
        title: 'NC de Proveedores',
        description: 'Administración de créditos de proveedores',
        icon: 'mdi-file-document-check-outline',
        disabled: true,

        options: [

            {
                key: 'nueva_nc_proveedor',
                title: 'Nueva Nota de Crédito',
                tabTitle: 'Nueva NC de Proveedor',
                icon: 'mdi-file-plus-outline',
                path: '/apps/contabilidad/notas-creditos/proveedores/nueva',
                disabled: true,
                newTab: true,
            },

            {
                key: 'listado_nc_proveedores',
                title: 'Ver Notas de Crédito',
                tabTitle: 'NC de Proveedores',
                icon: 'mdi-file-document-multiple-outline',
                path: '/apps/contabilidad/notas-creditos/proveedores',
                disabled: true,
                newTab: true,
            },

        ],
    },

    // ==========================================
    // INVENTARIO
    // ==========================================

    {
        key: 'inventario',
        title: 'Inventario',
        description: 'Gestiones con el inventario',
        icon: 'mdi-warehouse',
        disabled: false,

        options: [

            {
                key: 'gestiones_inventario',
                title: 'Inventario',
                icon: 'mdi-package-variant-closed',
                path: '/apps/contabilidad/articulos/gestiones',
                newTab: true,
            },

            {
                key: 'editar_articulos',
                title: 'Editar artículos',
                icon: 'mdi-pencil-outline',
                path: '/apps/contabilidad/articulos/editar',
                newTab: true,
            },

            {
                key: 'lista_precios',
                title: 'Imprimir Lista de Precio',
                tabTitle: 'Lista de Precios',
                icon: 'mdi-printer-outline',
                path: '/apps/contabilidad/articulos/precio/lista_impresion',
                newTab: true,
            },

        ],
    },

    // ==========================================
    // GESTIÓN DE SUCURSALES
    // ==========================================

    {
        key: 'gestion_sucursales',
        title: 'Gestión de Sucursales',
        description: 'Acceso a sucursales y consulta de cajas',
        icon: 'mdi-office-building-outline',
        disabled: false,

        options: [
            {
                key: 'sucursales',
                title: 'Sucursales',
                description: 'Abrir la gestión en Tilk',
                icon: 'mdi-office-building-outline',
                path: '/apps/tilk/sucursales',
                appKey: 'tilk',
                newTab: true,
            },
            {
                key: 'cajas_chicas',
                title: 'Cajas Chicas',
                icon: 'mdi-wallet-outline',
                path: '/apps/contabilidad/cajas-chicas',
                appKey: 'contabilidad',
                newTab: true,
            },
            {
                key: 'cajas_hoy',
                title: 'Ver Cajas Hoy',
                tabTitle: 'Cajas de Hoy',
                icon: 'mdi-calendar-today',
                path: '/apps/contabilidad/caja-generales/hoy',
                newTab: true,
            },

            {
                key: 'listado_cajas_generales',
                title: 'Ver Cajas Generales',
                tabTitle: 'Cajas Generales',
                icon: 'mdi-cash-register',
                path: '/apps/contabilidad/cajas-generales',
                newTab: true,
            },

        ],
    },

    // ==========================================
    // PROVEEDORES - MÓDULO EXISTENTE
    // ==========================================

    {
        key: 'proveedores',
        title: 'Proveedores',
        description: 'Gestiones contables de proveedores',
        icon: 'mdi-truck-delivery-outline',
        disabled: false,

        options: [

            {
                key: 'nueva_nc_proveedor_legacy',
                title: 'Nueva Nota de Crédito',
                icon: 'mdi-file-plus-outline',
                disabled: true,
            },

            {
                key: 'ncp_pendientes',
                title: 'NCP Pendientes de Aplicar',
                tabTitle: 'NCP Pendientes de Aplicar',
                icon: 'mdi-file-document-multiple-outline',
                path: '/apps/contabilidad/proveedores/notas_creditos',
                newTab: true,
            },

        ],
    },
    // ==========================================
// CONTABILIDAD GENERAL
// ==========================================

    {
        key: 'contabilidad_general',
        title: 'Contabilidad General',
        description: 'Administración y gestión del sistema contable',
        icon: 'mdi-book-open-page-variant-outline',
        disabled: false,

        options: [
            {
                key: 'espacio_contabilidad_general',
                title: 'Abrir Contabilidad General',
                description: 'Acceder al espacio de trabajo contable',
                tabTitle: 'Contabilidad General',
                icon: 'mdi-book-open-page-variant-outline',
                path: '/apps/contabilidad/general',
                newBrowserTab: true,
                disabled: false,
            },
        ],
    },

]


