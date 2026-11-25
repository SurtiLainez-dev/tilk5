import { ref } from 'vue'
import { useTilkSession } from '@/composables/useTilkSession'

export function useDocumentosPdf() {
    const session = useTilkSession()

    const generandoPdf = ref(false)
    const errorPdf = ref('')

    const obtenerPdf = async (
        tipo: string,
        codigo: string
    ): Promise<Blob> => {
        const token = await session.ensureToken()

        if (!token) {
            throw new Error('La sesión ha expirado. Inicia sesión nuevamente.')
        }

        // Ajustar a la ruta real del controlador de documentos.
        const url = `https://tilk-api.grupolainez.com/api/documentos/${encodeURIComponent(tipo)}/${encodeURIComponent(codigo)}/pdf`

        const solicitar = async (accessToken: string) => {
            return await $fetch<Blob>(url, {
                method: 'GET',
                responseType: 'blob',
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            })
        }

        try {
            return await solicitar(token)
        } catch (error: any) {
            const status =
                error?.response?.status ??
                error?.statusCode ??
                error?.status

            if (status !== 401) {
                throw error
            }

            const nuevoToken = await session.recoverAfter401(token)

            if (!nuevoToken) {
                throw new Error('No se pudo renovar la sesión.')
            }

            return await solicitar(nuevoToken)
        }
    }

    const abrirDocumento = async (
        tipo: string,
        codigo: string
    ): Promise<void> => {
        if (generandoPdf.value) return

        errorPdf.value = ''
        generandoPdf.value = true

        // Abrir inmediatamente para evitar el bloqueo de ventanas emergentes.
        const ventana = window.open('', '_blank')

        try {
            if (!ventana) {
                throw new Error(
                    'El navegador bloqueó la nueva pestaña. Permite las ventanas emergentes.'
                )
            }

            ventana.document.title = 'Generando documento...'
            ventana.document.body.textContent = 'Generando PDF, espera un momento...'

            const pdf = await obtenerPdf(tipo, codigo)

            const blob = new Blob([pdf], {
                type: 'application/pdf'
            })

            const urlTemporal = URL.createObjectURL(blob)

            ventana.location.replace(urlTemporal)

            // Se conserva la URL temporal mientras la pestaña la utiliza.
            // Se revoca al descargar o cerrar la aplicación.
        } catch (error: any) {
            if (ventana && !ventana.closed) {
                ventana.close()
            }

            errorPdf.value =
                error?.data?.message ??
                error?.message ??
                'No se pudo generar el documento PDF.'

            throw error
        } finally {
            generandoPdf.value = false
        }
    }

    return {
        generandoPdf,
        errorPdf,
        abrirDocumento
    }
}
