// @ts-ignore
import {defineStore} from "pinia";
type authState = {
    usuario: string | null,
    idUser: number | null
}
export type AuthPayload = {
    usuario: string;
    idUser: number;
};
import {useUiStore} from "@/store/ui";
export const useAuthStore = defineStore("auth", {
    state: (): authState =>({
        usuario:null,
        idUser: null
    }),

    actions:{
        saveDataAuth(data:AuthPayload){
            localStorage.setItem("usuario", data.usuario);
            localStorage.setItem("idUser", String(data.idUser || ""))
            useUiStore().notify('Los datos del usuario fueron guardados','success');
            // @ts-ignore
            this.usuario = data.usuario;
            // @ts-ignore
            this.idUser  = data.idUser
        }
    }
})
