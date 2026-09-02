export type documentosReqType = {
    usuario: string,
    token: string
}

const doc = 'documentos'
export const DocumentosRoutes = {
    pdf_documento_actualizacion_datos_perfil: (params:documentosReqType, identidad:string)=>{
        return `${doc}/print_actualizacion_documento/usuario=${params.usuario}/cliente=${identidad}/${params.token}`
    },
    pdf_ajuste_veta:(parms:documentosReqType, cod:string)=>{
        return `${doc}/print_ajuste_cuenta/usuario=${parms.usuario}/ajuste=${cod}/${parms.token}`
    },
    pdf_cajas_recibo_anticipo:(params:documentosReqType, cod:string)=>{
        return `${doc}/cajas/recibo_anticipo/usuario=${params.usuario}/recibo=${cod}/${params.token}`
    },
    pdf_sdc:(params:documentosReqType, cod:string)=>{
        return `/${doc}/ventas/solicitud_credito/2.0/usuario=${params.usuario}/solicitud=${cod}/${params.token}`
    },
    pdf_ventas: 'documentos/v2/url/'
}
