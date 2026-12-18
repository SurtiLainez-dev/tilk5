export function useSucursalOrdenEntrada() {
  const { $api } = useNuxtApp()

  async function consultarSucursal() {
    const { data } = await $api.post<{ success: { colaborador_id?: number } }>('details')
    const colaborador = Number(data.success?.colaborador_id)
    if (!Number.isSafeInteger(colaborador) || colaborador <= 0) return null

    const { data: perfil } = await $api.get<{ col: { sucursal_id?: number; sucursal?: { nombre?: string } } }>(
      'colaboradores/' + colaborador,
    )
    const id = Number(perfil.col?.sucursal_id)
    if (!Number.isSafeInteger(id) || id <= 0) return null
    return { id, nombre: perfil.col?.sucursal?.nombre || 'Sucursal ' + id }
  }

  return { consultarSucursal }
}
