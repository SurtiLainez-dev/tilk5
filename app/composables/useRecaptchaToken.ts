// @ts-ignore
import { useReCaptcha } from 'vue-recaptcha-v3'

export const useRecaptchaToken = () => {
    const recaptchaInstance = useReCaptcha()

    const getRecaptchaToken = async (action = 'submit_form'): Promise<string | null> => {
        try {
            await recaptchaInstance?.recaptchaLoaded()

            const token = await recaptchaInstance?.executeRecaptcha(action)

            return token || null
        } catch (error) {
            console.error('Error generando reCAPTCHA:', error)
            return null
        }
    }

    return {
        getRecaptchaToken
    }
}
