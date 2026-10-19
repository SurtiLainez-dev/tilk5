export const SacRoutes = {
    traspasos: 'microservicios/traspasos',
    traspaso_id: (id:string)=>{
        return `microservicios/traspaso/${id}`
    },
    traspaso_switch: 'traspasos/switch_estado',
    traspaso_update_dir: 'traspasos/update_dir',
    traspaso_lotes: 'sac/traspasos/lotes',
    fichas_garantias: 'sac/garantias',
    fichas_garantias_indicadores: 'sac/garantias/indicadores'
}
