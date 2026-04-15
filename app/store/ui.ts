// @ts-ignore
import { defineStore } from "pinia";
import {VentasRoutes} from "@apptypes/routes/ventas";

type NotifyColor = "success" | "error" | "warning" | "info";

export const useUiStore = defineStore("ui", () => {
    const notifyOpen = ref(false);
    const notifyText = ref("");
    const notifyColor = ref<NotifyColor>("info");
    const notifyTimeout = ref(3500);
    const { $api } = useNuxtApp()
    const loadGlobal = ref(false);
    const side       = ref(false);
    const leerDocumentoS3 = async (url:string): Promise<string | null> => {
        if (!url) return null;

        loadGlobal.value = true;

        try {
            const payload = { ubicacion: url };

            // @ts-ignore
            const { data } = await $api.post(VentasRoutes.leer_pdf, payload);

            if (data && typeof data.url === "string" && data.url.length > 0) {
                notify("URL cargada correctamente", "success");
                return data.url;
            }

            notify("El servidor no devolvió una URL válida", "warning");
            return null;

        } catch (error) {
            console.error("Error leyendo documento S3:", error);
            notify("Hubo un error al cargar la URL del servidor", "error");
            return null;

        } finally {
            loadGlobal.value = false;
        }
    }
    const solicitarTokenDocumento = async (): Promise<string | null> =>{
        loadGlobal.value = true;
        try {
            // @ts-ignore
            const {data} = await $api.post(VentasRoutes.solicitar_clave);
            notify("Url solicitada correctamente","success")
            return  data.clave
        }catch (e) {
            notify("Hubo un error al cargar la URL del servidor", "error");
            return null;
        }finally {
            loadGlobal.value = false;
        }
    }
    const notify = (text: string, color: NotifyColor = "info", timeout = 3500) => {
        notifyText.value = text;
        notifyColor.value = color;
        notifyTimeout.value = timeout;
        notifyOpen.value = true;
    };
    const closeNotify = () => {
        notifyOpen.value = false;
    };
    const setSide = ()=>{
        side.value = !side.value
    }
    const setLoadGlobal = (val:boolean)=>{
        loadGlobal.value = val
    }

    return {
        notifyOpen,
        notifyText,
        notifyColor,
        notifyTimeout,
        loadGlobal,
        side,
        solicitarTokenDocumento,
        notify,
        closeNotify,
        leerDocumentoS3,
        setLoadGlobal,
        setSide
    };
});
