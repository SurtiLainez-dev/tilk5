import { useUiStore } from '~/store/ui'

export const SdcV2Service = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()

    const guardarFirmaSdcV2 = async (payload: any) => {
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post('/sdc_v2/firma', payload)
            return data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.mensaje || 'No se pudo guardar la solicitud de crédito.',
                'error'
            )
            throw error
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return {
        guardarFirmaSdcV2,
    }
}
