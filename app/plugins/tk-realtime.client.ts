import { useTKStore } from "~/store/tk/tk.store"

export default defineNuxtPlugin(() => {
    const tkStore = useTKStore()

    onNuxtReady(() => {
        tkStore.initRealtime()
    })
})
