import {useAuthStore} from "@/store/auth.store";
export default defineNuxtRouteMiddleware((to) => {
    if (process.server) return

    if (
        to.path === '/surtilainez' ||
        to.path.startsWith('/surtilainez/')
    ) {
        return
    }

    const auth = useAuthStore()

    if (auth.usuario && auth.idUser) return

    const usuario = localStorage.getItem("usuario")
    const idUser = localStorage.getItem("idUser")

    if (usuario && idUser) {
        auth.saveDataAuth({
            usuario,
            idUser: Number(idUser),
        })
    }
})
