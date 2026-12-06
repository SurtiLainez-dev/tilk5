import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'

export default defineEventHandler((event) => {
    // En los sitios desplegados, Nginx autoriza esta ruta antes de pasarla a Nitro.
    setResponseHeader(event, 'Cache-Control', 'no-store')
    setResponseStatus(event, 204)
    return null
})
