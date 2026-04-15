export const DireccionesRountes = {
    departamentos: "departamentos",
    municipios: "municipios",
    distritos: "ciudades",
    colonias:  "colonias",
    edit_direccion_cliente: (id:number)=>{
        return "perfil_cliente/edit/direccion/"+id
    },
    direccion_cliente_nuevo_token: "cliente/direcciones/tokens/dir_new",
    direccion_cliente_nueva: "perfil_cliente/edit/direcciones",
    direccion_pin_municipio: "ciudad/pin",
    direccion_pin_colonia: "colonia/pin",
    dirrecion_pin_verificar_colonia: (colonia:number)=>{
        return `colonia/${colonia}/pines`
    }
}
