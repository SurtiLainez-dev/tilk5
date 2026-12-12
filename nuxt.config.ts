
import { resolve } from "pathe";

export default defineNuxtConfig({
  srcDir: "app/",
  serverDir: "app/server",
  compatibilityDate: "2025-07-15",

  css: ["@/assets/styles/login/login.css"],

  devtools: {
    enabled: false
  },

  ssr: false,


  runtimeConfig: {
    tilkDeviceAccessProxySecret: '',
    tilkBrowserProofApiBase: '',
    tilkBrowserProofSecret: '',
    tilkLaravelApiBase:
        process.env.NUXT_TILK_LARAVEL_API_BASE ||
        'https://grupolainez.com/api/',

    tilkAppOrigin:
        process.env.NUXT_TILK_APP_ORIGIN ||
        'http://localhost:3000',

    public: {
      tilkBrowserEnrollment: false,
      tilkBrowserAccessRequired: false,
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      api2Base: process.env.NUXT_PUBLIC_API2_BASE || (process.env.NODE_ENV === 'development' ? 'http://localhost:3001/api/' : ''),

      direccionesTilesUrl: process.env.NUXT_PUBLIC_DIRECCIONES_TILES_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      direccionesTilesAttribution: process.env.NUXT_PUBLIC_DIRECCIONES_TILES_ATTRIBUTION ||
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

      recaptchaSiteKey:
          process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || ''
    }
  },


  modules: ["@pinia/nuxt"],

  build: {
    transpile: ["vuetify"]
  },

  alias: {
    "@app": resolve(__dirname, "app"),
    "@apptypes": resolve(__dirname, "app/types")
  },

  app: {
    baseURL: "/",
    head: { link: [{ rel: "manifest", href: "/tilk.webmanifest" }] }
  },

  nitro: {
    preset: "node-server"
  },

  vite: {
    ssr: {
      noExternal: ["vuetify"]
    }
  }
});
