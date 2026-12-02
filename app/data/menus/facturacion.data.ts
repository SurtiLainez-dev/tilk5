
import type { MenuModulo } from './menu.types'

export const facturacionMenu: MenuModulo[] = [
    {
        key: 'sdc',
        title: 'SDC',
        description: 'Gestión de solicitudes de crédito',
        icon: 'mdi-tune-variant',
        disabled: false,
        options: [
            {
                key: 'sdc_pendientes',
                title: 'SDC Pendientes',
                tabTitle: 'SDC Pendientes',
                icon: 'mdi-point-of-sale',
                path: '/apps/facturacion/sdc/pendientes',
                newTab: true,
            },
        ],
    },
    {
        key: 'ventas',
        title: 'Ventas',
        description: 'Gestión y facturación de ventas',
        icon: 'mdi-tune-variant',
        disabled: false,
        options: [
            {
                key: 'ventas_cola',
                title: 'Ventas en cola',
                tabTitle: 'Ventas en cola',
                icon: 'mdi-receipt-text-clock-outline',
                path: '/apps/facturacion/ventas/cola',
                newTab: true,
            },
            {
                key: 'ventas_pendientes_revision',
                title: 'Ventas Pendiente Revisión',
                tabTitle: 'Ventas Pendiente Revisión',
                icon: 'mdi-receipt-text-clock-outline',
                path: '/apps/facturacion/ventas/pendiente_revision',
                newTab: true,
            },
            {
                key: 'agregar_regalias',
                title: 'Agregar Regalías',
                tabTitle: 'Agregar Regalías',
                description: 'Asignar artículos de cortesía a una compra',
                icon: 'mdi-gift-outline',
                path: '/apps/facturacion/ventas/agregar_regalias',
                newTab: true,
            },
        ],
    },
    {
        key: 'inventario',
        title: 'Inventario',
        description: 'Consulta de artículos y trazabilidad por serie',
        icon: 'mdi-package-variant-closed',
        disabled: false,
        options: [
            {
                key: 'inventario_series',
                title: 'Artículos con serie',
                tabTitle: 'Artículos con serie',
                icon: 'mdi-barcode-scan',
                path: '/apps/facturacion/inventario/articulos-con-serie',
                newTab: true,
            },
        ],
    },
]
