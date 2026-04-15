// @ts-ignore
import Echo from "laravel-echo"
// @ts-ignore
import Pusher from "pusher-js"


// authEndpoint: `${config.public.apiBase || "http://127.0.0.1:8000"}/broadcasting/auth`,
export default defineNuxtPlugin(() => {
    const config = useRuntimeConfig()
    const { $api }     = useNuxtApp()
    // @ts-ignore
    window.Pusher = Pusher

    const limpiarApiBase = (url: string): string =>{
        if (!url) return ""

        return url
            .replace(/\/api\/?$/, "")
            .replace(/\/+$/, "")

    }

    let apiBase = limpiarApiBase(String(config.public.apiBase || ""))
    const echo = new Echo({
        broadcaster: "pusher",
        key: '51e6ca320029dfac6863',
        cluster: 'mt1',
        forceTLS: true,
        authEndpoint: `${apiBase}/broadcasting/auth`,

        auth: {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("auth_token")}`
            }
        }
    })

    return {
        provide: {
            echo
        }
    }
})
