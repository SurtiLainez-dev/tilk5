import type {
    AuditoriaDocumentosResponseType,
} from '@apptypes/api/auditoria/AuditoriaVentaDocumentosType'

export const AuditoriaVentasService = () => {
    const { $api } = useNuxtApp()
    const getDocumentosVenta = async (
        slug: string
    ): Promise<AuditoriaDocumentosResponseType> => {

        // @ts-ignore
        const { data } = await $api.get(`auditoria/ventas/${slug}/documentos`)

        return data
    }

    return {
        getDocumentosVenta,
    }
}
