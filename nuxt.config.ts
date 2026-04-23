import { resolve } from "pathe";

export default defineNuxtConfig({
  srcDir: "app/",
  serverDir: "app/server",
  compatibilityDate: "2025-07-15",
  css: ["@/assets/styles/login/login.css"],

  devtools: { enabled: false },

  ssr: false,

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "",
      recaptchaSiteKey: process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || ''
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
    baseURL: "/"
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
