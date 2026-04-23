export const usePortalLoginValidation = () => {
    const requiredRule = (label = 'Este campo') => {
        return (value: string | null | undefined) =>
            !!String(value || '').trim() || `${label} es requerido`
    }

    const identidadRule = (value: string | null | undefined) => {
        const raw = String(value || '').trim()

        if (!raw) return 'La identidad es requerida'

        const onlyNumbers = raw.replace(/\D/g, '')

        if (onlyNumbers.length < 8) {
            return 'La identidad debe tener al menos 8 dígitos'
        }

        return true
    }

    const fechaNacimientoRule = (value: string | null | undefined) => {
        const raw = String(value || '').trim()

        if (!raw) return 'La fecha de nacimiento es requerida'

        const date = new Date(raw)

        if (Number.isNaN(date.getTime())) {
            return 'La fecha de nacimiento no es válida'
        }

        const year = date.getFullYear()
        if (year < 1900) {
            return 'La fecha de nacimiento no es válida'
        }

        const today = new Date()

        if (date > today) {
            return 'La fecha de nacimiento no puede ser futura'
        }

        return true
    }

    const sanitizeIdentidad = (value: string) => {
        return value.replace(/\D/g, '')
    }

    return {
        requiredRule,
        identidadRule,
        fechaNacimientoRule,
        sanitizeIdentidad
    }
}
