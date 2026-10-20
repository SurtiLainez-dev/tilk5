export const InventarioRoutes = {
    inventario: "consultar_articulo/1/1",
    inventario_precio_articulo_id: (cod:string)=>{
        return `v2.0/inventario/precio/articulo/${cod}`
    },
    inventario_precio_articulo_plan:(cod:string)=>{
        return `v2.0/inventario/precio/articulo/${cod}/planes`
    },
    inventario_precio_plan_desactivar: () => `/v2.0/inventario/precio/articulo/planes/desactivar`,
    motocicleta: (chasis:string)=>{
        return `motocicleta/${chasis}`
    },
    inventario_precio_articulo_historial_id: (cod: string) => `/v2.0/inventario/precio/articulo/${cod}/historial`,
    inveentario_planes_articulo:(cod:string) => `/v2.0/inventario/precio/articulo/${cod}/planes_activos`,
    inventario_plane_impresion_promo_contado: ()=> `/v2.0/inventario/precio/planes_promo_contado`,
    inventario_plane_impresion_precio_contados: ()=> `/v2.0/inventario/precio/planes_precio_contados`,
    inventario_catalogo:()=> `/inventario-vendedor/catalogo`,
    inventario_filtros:()=> `/inventario-vendedor/filtros`,
    inventario_articulo:(slug:string)=> `/inventario-vendedor/articulo/${slug}`
}
