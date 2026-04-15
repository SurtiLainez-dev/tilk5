// @ts-ignore
import { defineStore } from "pinia";
import { useTilkPestanasStore } from "@/store/tilk.store"
import type {DepartamentosType, MunicipioType, ColoniaType, CiudadeType} from "@apptypes/api/cliente/ClienteType";
import type {
    ColoniasReponse, DataPinesVerificacionColoniaResponse,
    DepartamentosResponse,
    DistritosReponse,
    MunicipiosResponse
} from "@apptypes/response/DireccionesResponse";
import {DireccionesRountes} from "@apptypes/routes/direcciones";
import {useUiStore} from "@app/store/ui";
import { useTabsStore } from "@/store/tabs.store";
import {PinesVerificacionColonia} from "@apptypes/response/DireccionesResponse";

export type AllDireccionesTypeResponse = {
    departamentos: DepartamentosType[],
    municipios: MunicipioType[],
    distritos: CiudadeType[],
    colonias: ColoniaType[]
}
export const useDireccionesStore = defineStore("direcciones",{
    state: ()=>({
        departamentos: [] as DepartamentosType[],
        municipios: [] as MunicipioType[],
        colonias: [] as ColoniaType[],
        distritos: [] as CiudadeType[],
        loadDirecciones:false,
        PinesColonias: [] as PinesVerificacionColonia[]
    }),

    actions:{
        async loadAllDirecciones (): Promise<AllDireccionesTypeResponse | null>{
            const { $api } = useNuxtApp()
            // @ts-ignore
            this.loadDirecciones = true;
            try {
                const [
                    deptoRes,
                    municicipiosRes,
                    distritosRes,
                    coloniasRes
                ] = await Promise.all([// @ts-ignore
                    $api.get<DepartamentosResponse>(DireccionesRountes.departamentos), // @ts-ignore
                    $api.get<MunicipiosResponse>(DireccionesRountes.municipios),// @ts-ignore
                    $api.get<DistritosReponse>(DireccionesRountes.distritos),// @ts-ignore
                    $api.get<ColoniasReponse>(DireccionesRountes.colonias)
                ])

                // @ts-ignore
                this.departamentos = deptoRes.data.depto;
                // @ts-ignore
                this.municipios    = municicipiosRes.data.municipios;
                // @ts-ignore
                this.distritos      = distritosRes.data.ciudades;
                // @ts-ignore
                this.colonias      = coloniasRes.data.colonias;
                const data: AllDireccionesTypeResponse = {
                    departamentos: deptoRes.data.depto,
                    municipios: municicipiosRes.data.municipios,
                    distritos: distritosRes.data.ciudades,
                    colonias: coloniasRes.data.colonias,
                }

                return data
            }catch (e) {
                useUiStore().notify('Hubo un error al cargar las direcciones','error')
                return null;
            }finally {
                // @ts-ignore
                this.loadDirecciones = false;
            }
        },
        async savePinMunicipio (payload:{id:number, lat:number, lon:number}, tabId: string){
            const tabsStore = useTabsStore();
            const { $api } = useNuxtApp()
            // @ts-ignore
            this.loadDirecciones = true;
            const ruta = DireccionesRountes.direccion_pin_municipio;
            useUiStore().setLoadGlobal(true);
            try {
                // @ts-ignore
                const res = await $api.post(ruta, {
                    id: payload.id,
                    lat: payload.lat,
                    lon: payload.lon
                })
                useUiStore().notify('Pin guardado exitosamente','success');
                tabsStore.closeTab(tabId);
            }catch (e) {
                useUiStore().notify('Hubo un error al guardar el pin','error')
            }finally {
                // @ts-ignore
                this.loadDirecciones = false;
                useUiStore().setLoadGlobal(false);
            }
        },

        async savePinColonia (payload:{id:number, lat:number, lon:number}, tabId:string){
            const { $api } = useNuxtApp()
            // @ts-ignore
            this.loadDirecciones = true;
            const ruta = DireccionesRountes.direccion_pin_colonia;
            try {
                // @ts-ignore
                const res = await $api.post(ruta, {
                    id: payload.id,
                    lat: payload.lat,
                    lon: payload.lon
                })
                useUiStore().notify('Pin guardado exitosamente','success');
            }catch (e) {
                useUiStore().notify('Hubo un error al guardar el pin','error')
            }finally {
                // @ts-ignore
                this.loadDirecciones = false;
                await this.getColonias(tabId);
            }
        },
        async getColonias (tabId:string){
            const tilkStore = useTilkPestanasStore();
            const { $api } = useNuxtApp()
            // @ts-ignore
            const data = await $api.get(DireccionesRountes.colonias);
            // @ts-ignore
            const st = tilkStore.getState(tabId, "direcciones");
            if (st?.data) {
                st.data.colonias = data.data.colonias
            }
        },
        async getPinesColonia(colonia:number){
            const { $api } = useNuxtApp()
            // @ts-ignore
            const data = await $api.get<DataPinesVerificacionColoniaResponse>(DireccionesRountes.dirrecion_pin_verificar_colonia(colonia));
            console.log(data)
        }
    }
})
