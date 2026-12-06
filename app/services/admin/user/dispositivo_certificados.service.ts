export type EstadoCertificado = 'EMITIDO' | 'ACTIVO' | 'REVOCADO' | 'EXPIRADO'

export interface CertificadoDispositivo {
  uuid: string
  serial: string
  fingerprint_sha256: string
  estado: EstadoCertificado
  emitido_at: string | null
  activado_at: string | null
  expira_at: string | null
  revocado_at: string | null
  motivo_revocacion: string | null
  created_at: string | null
}

interface ApiRespuesta<T> {
  success: boolean
  message: string
  data: T
  error?: string
}

interface CertificadosListado {
  dispositivo_uuid: string
  dispositivo_estado: string
  certificados: CertificadoDispositivo[]
}

/** Usa el mismo cliente autenticado de Nuxt que el resto del ERP. */
export const useDispositivoCertificadosService = () => {
  const { $api2 } = useNuxtApp()
  const ruta = (uuid: string) => `dispositivos/${encodeURIComponent(uuid)}/certificados`

  const listar = async (uuid: string) => {
    const respuesta = await $api2.get<ApiRespuesta<CertificadosListado>>(ruta(uuid))
    return respuesta.data.data
  }

  const detalle = async (uuid: string, certificadoUuid: string) => {
    const respuesta = await $api2.get<ApiRespuesta<CertificadoDispositivo>>(`${ruta(uuid)}/${encodeURIComponent(certificadoUuid)}`)
    return respuesta.data.data
  }

  const emitir = async (uuid: string, csrPem: string, validezDias = 90) => {
    const respuesta = await $api2.post<ApiRespuesta<unknown>>(`${ruta(uuid)}/emitir`, {
      csr_pem: csrPem,
      validez_dias: validezDias
    })
    return respuesta.data
  }

  const revocar = async (uuid: string, certificadoUuid: string, motivo: string) => {
    const respuesta = await $api2.put<ApiRespuesta<unknown>>(`${ruta(uuid)}/${encodeURIComponent(certificadoUuid)}/revocar`, { motivo })
    return respuesta.data
  }

  const descargar = async (uuid: string, certificadoUuid: string) => {
    const respuesta = await $api2.get(`${ruta(uuid)}/${encodeURIComponent(certificadoUuid)}/descargar`, {
      responseType: 'blob'
    })
    const blob = new Blob([respuesta.data], { type: 'application/x-pem-file' })
    const url = URL.createObjectURL(blob)
    try {
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `tilk-device-${certificadoUuid}.crt`
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }

  return { listar, detalle, emitir, revocar, descargar }
}
