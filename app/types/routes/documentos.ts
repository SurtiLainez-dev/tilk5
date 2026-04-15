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
    }
}
