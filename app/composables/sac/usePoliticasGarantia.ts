export interface OpcionGarantia { id: string; nombre: string; modelo?: string }
export type TipoBloque = 'PASO' | 'CUIDADO' | 'INCLUYE' | 'EXCLUYE'
export interface BloqueGarantia {
  tipo: TipoBloque
  texto: string
  imagenes: string[]
  archivos?: Array<{ key: string; url: string }>
}
export const etiquetasGarantia: Record<TipoBloque, string> = {
  PASO: 'Pasos para solicitar garantía', CUIDADO: 'Recomendaciones y cuidados',
  INCLUYE: 'Qué incluye', EXCLUYE: 'Qué no incluye',
}
export function usePoliticasGarantia() {
  const { $api2 } = useNuxtApp()
  const base = '/sac/politicas-garantia'
  return {
    get: async <T>(ruta = '', params?: Record<string, string>) => (await $api2.get<T>(base + ruta, { params })).data,
    post: async <T>(ruta: string, datos: unknown) => (await $api2.post<T>(base + ruta, datos)).data,
    subir: async <T>(ruta: string, datos: FormData) => (await $api2.post<T>(base + ruta, datos, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  }
}
export function errorPolitica(causa: unknown) {
  const error = causa as { response?: { data?: { message?: unknown } } }
  const mensaje = error?.response?.data?.message
  return typeof mensaje === 'string' ? mensaje : 'No pudimos completar la operación.'
}
