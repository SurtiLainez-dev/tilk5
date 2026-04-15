// https://nuxt.com/docs/api/configuration/nuxt-config
import { resolve } from "pathe";
export default defineNuxtConfig({
  srcDir: 'app/',
  serverDir: 'app/server',
  compatibilityDate: '2025-07-15',
  css: ['@/assets/styles/login/login.css'],
  devtools: { enabled: true },
  ssr: false,
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || ""
    }
  },

  modules: ['@pinia/nuxt'],

  build: {
    transpile: ['vuetify'],
  },
  devServer: {
    host: '0.0.0.0',   // acepta conexiones externas
    port: 3000
  },
  vite: {
    ssr: {
      noExternal: ['vuetify'],
    },
    server: {
      host: true,
      allowedHosts: 'all'
    },
  },
  alias: {
    "@app": resolve(__dirname, "app"),
    "@apptypes": resolve(__dirname, "app/types"),
  },
})
