export const SacRoutes = {
    traspasos: 'microservicios/traspasos',
    traspaso_id: (id:string)=>{
        return `microservicios/traspaso/${id}`
    },
    traspaso_switch: 'traspasos/switch_estado'
}
