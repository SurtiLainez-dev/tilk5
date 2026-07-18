export const ContabilidadRoutes = {
    anticpos_cliente: (slug:string)=>{
        return `contabilidad/anticipos/cliente/${slug}`
    },
    anticipo_cliente_save: 'contabilidad/anticipos/save',
    anticipos_pendientes: 'contabiliad/anticipos/pendientes',
    anticipos: '/contabilidad/anticipos',
    anticipos_busqueda: '/contabilidad/anticipos/busqueda',

}
