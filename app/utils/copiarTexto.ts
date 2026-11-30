export async function copiarTexto(campo: HTMLInputElement): Promise<boolean> {
    if (!campo.value) return false

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(campo.value)
            return true
        }
    } catch {
        // El portapapeles puede estar bloqueado por el navegador.
    }

    campo.focus()
    campo.select()
    try {
        return document.execCommand('copy')
    } catch {
        return false
    }
}
