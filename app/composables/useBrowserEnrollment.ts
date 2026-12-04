type EquipoRegistrado = { id: string; key: CryptoKey }

const codificar = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

async function credencial(nueva?: EquipoRegistrado): Promise<EquipoRegistrado | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tilk-equipo', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('credenciales')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('credenciales', nueva ? 'readwrite' : 'readonly')
      const store = tx.objectStore('credenciales')
      const request = nueva ? store.put(nueva, 'equipo') : store.get('equipo')
      tx.oncomplete = () => resolve(nueva ?? request.result)
      tx.onabort = () => reject(tx.error)
      tx.onerror = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

async function firmar(key: CryptoKey, datos: string[]) {
  return codificar(await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(JSON.stringify(datos)),
  ))
}

export function useBrowserEnrollment() {
  const config = useRuntimeConfig()
  const base = String(config.public.api2Base).replace(/\/+$/, '') + '/auth/browser-devices'
  return {
    async registrar(token: string, email: string, password: string) {
      if (!window.isSecureContext || !crypto.subtle) throw new Error('Abre el enlace en un sitio HTTPS de confianza.')
      const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify'])
      const clave = codificar(await crypto.subtle.exportKey('spki', pair.publicKey))
      const firma = await firmar(pair.privateKey, ['tilk-inscripcion-v1', location.origin, token])
      const { id } = await $fetch<{ id: string }>(base + '/register', {
        method: 'POST', body: { token, email, password, clave, firma }, retry: 0,
      })
      await credencial({ id, key: pair.privateKey })
    },
    async prueba() {
      if (!window.isSecureContext || !crypto.subtle) throw new Error('Abre TILK en un sitio HTTPS de confianza.')
      const equipo = await credencial()
      if (!equipo) throw new Error('Abre primero el enlace de inscripción que te envió el administrador.')
      const { reto } = await $fetch<{ reto: string }>(base + '/challenge', {
        method: 'POST', body: { id: equipo.id }, retry: 0,
      })
      const firma = await firmar(equipo.key, ['tilk-acceso-v1', location.origin, equipo.id, reto])
      return { id: equipo.id, reto, firma }
    },
  }
}
