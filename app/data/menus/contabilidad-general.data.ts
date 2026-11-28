const BASE = '/apps/contabilidad/general'

export interface GeneralMenuItem {
    key: string
    title: string
    icon: string
    path: string
    description?: string
    disabled?: boolean
}

export interface GeneralMenuGroup {
    key: string
    title: string
    items: GeneralMenuItem[]
}

export const generalMenuInicio: GeneralMenuItem = {
    key: 'inicio',
    title: 'Inicio',
    icon: 'mdi-view-dashboard-outline',
    path: BASE,
}

export const contabilidadGeneralMenu: GeneralMenuGroup[] = [
    {
        key: 'configuracion',
        title: 'Configuración',
        items: [
            {
                key: 'catalogo',
                title: 'Catálogo Contable',
                icon: 'mdi-file-tree-outline',
                path: `${BASE}/catalogo`,
                description: 'Administración de cuentas y subcuentas.',
                disabled: false,
            },
            {
                key: 'periodos',
                title: 'Períodos Contables',
                icon: 'mdi-calendar-range-outline',
                path: `${BASE}/periodos`,
                description: 'Administración de ejercicios contables.',
                disabled: false,
            },
            {
                key: 'configuraciones',
                title: 'Configuraciones',
                icon: 'mdi-cog-outline',
                path: `${BASE}/configuraciones`,
                disabled: true,
            },
            {
                key: 'tipos_gastos',
                title: 'Tipos de Gastos',
                icon: 'mdi-format-list-bulleted',
                path: `${BASE}/tipos-gastos`,
                disabled: false,
            },
        ],
    },
    {
        key: 'registros',
        title: 'Registros Contables',
        items: [
            {
                key: 'libro_diario',
                title: 'Libro Diario',
                icon: 'mdi-book-open-variant',
                path: `${BASE}/libro-diario`,
                description: 'Consulta de registros contables.',
                disabled: false,
            },
            {
                key: 'libro_mayor',
                title: 'Libro Mayor',
                icon: 'mdi-book-multiple-outline',
                path: `${BASE}/libro-mayor`,
                disabled: true,
            },
            {
                key: 'partidas',
                title: 'Partidas Contables',
                icon: 'mdi-file-document-edit-outline',
                path: `${BASE}/partidas`,
                disabled: false,
            },
        ],
    },
    {
        key: 'tesoreria',
        title: 'Tesorería',
        items: [
            {
                key: 'bancos',
                title: 'Bancos',
                icon: 'mdi-bank-outline',
                path: `${BASE}/bancos`,
                description: 'Administración de cuentas bancarias.',
                disabled: true,
            },
            {
                key: 'liquidaciones',
                title: 'Liquidación de Cierres',
                icon: 'mdi-cash-clock',
                path: `${BASE}/liquidaciones`,
                disabled: true,
            },
            {
                key: 'conciliaciones',
                title: 'Conciliaciones Bancarias',
                icon: 'mdi-bank-check',
                path: `${BASE}/conciliaciones`,
                disabled: true,
            },
            {
                key: 'programacion_pagos',
                title: 'Programación de Pagos',
                icon: 'mdi-calendar-clock-outline',
                path: `${BASE}/programacion-pagos`,
                disabled: true,
            },
            {
                key: 'contratos',
                title: 'Contratos',
                icon: 'mdi-file-sign',
                path: `${BASE}/contratos`,
                disabled: true,
            },
        ],
    },
    {
        key: 'estados_financieros',
        title: 'Estados Financieros',
        items: [
            {
                key: 'balanza',
                title: 'Balanza de Comprobación',
                icon: 'mdi-scale-balance',
                path: `${BASE}/estados-financieros/balanza`,
                disabled: true,
            },
            {
                key: 'balance_general',
                title: 'Balance General',
                icon: 'mdi-chart-pie-outline',
                path: `${BASE}/estados-financieros/balance-general`,
                disabled: true,
            },
            {
                key: 'estado_resultados',
                title: 'Estado de Resultados',
                icon: 'mdi-chart-line',
                path: `${BASE}/estados-financieros/estado-resultados`,
                disabled: true,
            },
        ],
    },
]

export const generalMenuItems = contabilidadGeneralMenu.flatMap(group => group.items)

const buscarMenu = (key: string): GeneralMenuItem => {
    const item = generalMenuItems.find(item => item.key === key)

    if (!item) throw new Error(`Opción contable no encontrada: ${key}`)

    return item
}

export const generalAccesosRapidos: GeneralMenuItem[] = [
    buscarMenu('catalogo'),
    buscarMenu('periodos'),
    buscarMenu('libro_diario'),
    {
        ...buscarMenu('bancos'),
        title: 'Tesorería',
    },
]

export const generalConfiguracionInicial = [
    {
        ...buscarMenu('catalogo'),
        description: 'Registrar las cuentas base y su estructura jerárquica.',
    },
    {
        ...buscarMenu('periodos'),
        description: 'Crear los ejercicios y períodos mensuales.',
    },
    {
        ...buscarMenu('tipos_gastos'),
        description: 'Vincular cada tipo de gasto con su cuenta contable.',
    },
    {
        ...buscarMenu('bancos'),
        title: 'Cuentas Bancarias',
        description: 'Vincular las cuentas bancarias de la empresa.',
    },
]