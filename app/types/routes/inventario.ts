export const InventarioRoutes = {
    inventario: "consultar_articulo/1/1",
    motocicleta: (chasis:string)=>{
        return `motocicleta/${chasis}`
    }
}
