const BASE = 'colaboradores'
export const ColaboradoresRoutes = {
    listarConUsuarioActivo: (sucursalId: string | number) => {
        return `/${BASE}/sucursal-id/${encodeURIComponent(String(sucursalId))}/usuarios-activos`
    },
    cargar_x_sucursal: (sucursalId:string | number)=>{
        return `/${BASE}/x_sucursal/${encodeURIComponent(String(sucursalId))}`
    }

}
