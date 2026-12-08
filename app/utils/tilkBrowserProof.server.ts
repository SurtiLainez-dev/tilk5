import { createHmac, timingSafeEqual } from 'node:crypto'
import { createError, getCookie, setCookie, type H3Event } from 'h3'
import { getTilkConfig } from './tilkAuth'

const cookie = 'tilk_browser_session'

export async function verifyBrowserProof(event: H3Event, value: unknown) {
  const config = useRuntimeConfig()
  if (!config.public.tilkBrowserAccessRequired) return undefined
  const proof = value as { id?: string; reto?: string; firma?: string } | null | undefined
  if (!proof || typeof proof.id !== 'string' || typeof proof.reto !== 'string' || typeof proof.firma !== 'string') {
    throw createError({ statusCode: 403, statusMessage: 'Este navegador debe inscribirse primero' })
  }
  const base = String(config.tilkBrowserProofApiBase || '').replace(/\/+$/, '')
  if (!base || String(config.tilkBrowserProofSecret || '').length < 32) {
    throw createError({ statusCode: 503, statusMessage: 'Control de navegador sin configurar' })
  }
  let result: { userId: number }
  try {
    result = await $fetch<{ userId: number }>(base + '/auth/browser-devices/prove', {
      method: 'POST', headers: { Origin: getTilkConfig().appOrigin },
      body: { id: proof.id, reto: proof.reto, firma: proof.firma }, retry: 0, timeout: 8000, redirect: 'error',
    })
  } catch (error: any) {
    const status = error?.response?.status ?? 503
    throw createError({
      statusCode: status < 500 ? 403 : 503,
      statusMessage: status < 500 ? 'Este navegador no tiene acceso autorizado' : 'No se pudo verificar el navegador',
    })
  }
  if (!Number.isSafeInteger(result.userId)) throw createError({ statusCode: 503, statusMessage: 'Respuesta de navegador inválida' })
  return { ...result, id: proof.id }
}

function binding(refresh: string, id: string, userId: number) {
  return createHmac('sha256', String(useRuntimeConfig().tilkBrowserProofSecret))
    .update(JSON.stringify([refresh, id, userId])).digest()
}

export function saveBrowserBinding(event: H3Event, refresh: string, proof?: { id: string; userId: number }) {
  if (!proof) return
  setCookie(event, cookie, binding(refresh, proof.id, proof.userId).toString('hex'), {
    httpOnly: true, secure: getTilkConfig().appOrigin.startsWith('https:'), sameSite: 'strict',
    path: '/api/auth/session', maxAge: 604800,
  })
}

export function assertBrowserBinding(event: H3Event, refresh: string, proof?: { id: string; userId: number }) {
  if (!proof) return
  const value = getCookie(event, cookie) ?? ''
  if (!/^[a-f0-9]{64}$/.test(value) || !timingSafeEqual(Buffer.from(value, 'hex'), binding(refresh, proof.id, proof.userId))) {
    throw createError({ statusCode: 401, statusMessage: 'La sesión pertenece a otro navegador. Inicia sesión de nuevo.' })
  }
}

export async function bindBrowserAccess(token: string, proof?: { id: string; userId: number }) {
  if (!proof) return
  const config = useRuntimeConfig()
  const base = String(config.tilkBrowserProofApiBase).replace(/\/+$/, '')
  try {
    await $fetch(base + '/auth/browser-devices/bind', {
      method: 'POST',
      headers: { Origin: getTilkConfig().appOrigin, 'X-Tilk-Browser-Service': String(config.tilkBrowserProofSecret) },
      body: { ...proof, token }, redirect: 'error', retry: 0, timeout: 8000,
    })
  } catch (error: any) {
    const status = error?.response?.status
    throw createError({
      statusCode: status === 403 ? 403 : 503,
      statusMessage: status === 403 ? 'La autorización del navegador ya no está vigente' : 'No se pudo vincular la sesión al navegador',
    })
  }
}
