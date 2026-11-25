import type { MenuModulo } from './menu.types'

export const contabilidadMenu: MenuModulo[] = [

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
                key: 'aplicar_anticipo',
                title: 'Aplicar Anticipo',
                icon: 'mdi-cash-check',
                path: '/apps/contabilidad/anticipos/aplicar',
                newTab: true,
            },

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
    // CAJAS GENERALES
    // ==========================================

    {
        key: 'cajas_generales',
        title: 'Cajas Generales',
        description: 'Consulta y gestión de caja generales',
        icon: 'mdi-cash-register',
        disabled: false,

        options: [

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
    // CAJAS CHICAS
    // ==========================================

    {
        key: 'cajas_chicas',
        title: 'Cajas Chicas',
        description: 'Administración y control de caja chica',
        icon: 'mdi-wallet-outline',
        disabled: false,

        options: [

            {
                key: 'listado_cajas_chicas',
                title: 'Cajas Chicas',
                icon: 'mdi-wallet-outline',
                path: '/apps/contabilidad/caja-chicas',
                newTab: true,
            },

            {
                key: 'asignaciones',
                title: 'Asignaciones',
                tabTitle: 'Asignaciones de Caja Chica',
                icon: 'mdi-account-cash-outline',
                path: '/apps/contabilidad/caja-chicas/asignaciones',
                newTab: true,
            },

            {
                key: 'busqueda_facturas',
                title: 'Búsqueda Profunda de una Factura',
                tabTitle: 'Búsqueda Profunda de Facturas',
                icon: 'mdi-file-search-outline',
                path: '/apps/contabilidad/caja-chicas/facturas/busqueda',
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

]
