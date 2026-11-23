import type {VentaSearchRequestType} from "@/types/request/VentaSearchRequestType";

export const VentasRoutes = {
    leer_pdf: "leer_documento",
    solicitar_clave: "solicitar_clave_doucmento",
    ajuste_ventas: "ajuste_venta",
    ajuste_venta_id: (id: number)=>{
      return `ajuste_venta/${id}`
    },
    ventas: "5.0/ventas",
    ventas_search: (params:VentaSearchRequestType)=>{
        const s = encodeURIComponent(params.search);
        return `ventas/search?search=${s}`;
    },
    venta_id: (id: string)=>{return `cuentas/ventas/${id}`},
    venta_papeleo: "venta/cerrar-papeleo",
    ventas_x_cliente: (slug: string)=>{
        const s = encodeURIComponent(slug);
        return `ventas/cliente/${slug}`
    },
    ventas_x_cliente_activas: (slug: string)=>{
        const s = encodeURIComponent(slug);
        return `ventas/cliente/${slug}/cuentas-activas`
    },
    clientes: "clientes",
    perfil_nuevo:"perfil_cliente/2.0",
    clientes_id:(id: number | string)=>{
        return `clientes/${id}`
    },
    clientes_migracion_info: "cliente/migrando/detalles",
    clientes_migracion_doc: "cliente/migrando/doc",
    cliente_edit_field: "cliente/datos-personales/update",
    cliente_edit_telefono: (id: number)=>{
        return `perfil_cliente/edit/${id}/telefonos`
    },
    cliente_save_telefono: "perfil_cliente/save/telefono",
    cliente_new_file: "clientes/edit/file/new",
    cliente_new_registro: "cliente/registro",
    cliente_registros: (id: number)=>{
        return `cliente/${id}/registros`
    },
    carrtito_compra: "carrito_compra",
    precalificacion: "precalificacion2",
    sdc: "solicitud_credito/2.0",

} as const
