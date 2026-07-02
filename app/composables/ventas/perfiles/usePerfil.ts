import {VentasRoutes} from "@/types/routes/ventas";
import { useTabsStore } from "@/store/tabs.store";
import {useUiStore} from "@/store/ui";
import type {ClienteType, DireccionClienteType} from "@/types/api/cliente/ClienteType";
import type {PerfilEditFieldRequest, TelefonoEditRequest} from "@/types/request/PerfilesRequest";
import type {DataEditFieldPerfil} from "@/types/response/ventas/ClientesReponse";
import {useTilkPestanasStore} from "@/store/tilk.store";
import type {EditDireccionClienteRequest} from "@apptypes/request/DireccionesRequest";
import {DireccionesRountes} from "@apptypes/routes/direcciones";
import type {TelefonoClienteType, TokenDireccionesType} from "@apptypes/api/cliente/ClienteType";
import type {newFilePerfilRequest, newRegistroPerfilequest} from "@apptypes/request/PerfilesRequest";

export function usePerfil() {
    const { $api } = useNuxtApp()
    const loadPost = ref(false);
    const tabsStore = useTabsStore();
    const useUi     = useUiStore();
    const formEditPerfil = ref<ClienteType>({});
    const tilk = useTilkPestanasStore();
    const formEditDir = ref<formEditDireccion>({});
    const formTelefono = ref<TelefonoClienteType>({});
    const pinesActivos = ref<TokenDireccionesType[]>([])
    const saveMigrateInfoCliente = async (clienteId: number, tabId: string)=>{
        const url = VentasRoutes.clientes_migracion_info;
        loadPost.value = true;

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                id: clienteId,
            });

            useUi.notify("Se ha migrado exitosamente la info del cliente", "success")
            tabsStore.closeTab(tabId);
        } catch (error: any) {
            useUi.notify("Hubo un error al migrar la informacion del cliente", "error")
        } finally {
            loadPost.value = false;
        }
    }
    const saveMigrateDocCliente = async (clienteId: number, tabId: string)=>{
        const url = VentasRoutes.clientes_migracion_doc;
        loadPost.value = true;

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                id: clienteId,
            });

            useUi.notify("Se ha migrado exitosamente los documentos del cliente", "success")
            tabsStore.closeTab(tabId);
        } catch (error: any) {
            useUi.notify("Hubo un error al migrar los documentos del cliente", "error")
        } finally {
            loadPost.value = false;
        }
    }
    const formatFormEditPerfil = (cliente:ClienteType)=>{
        formEditPerfil.value.nombres = cliente.nombres;
        formEditPerfil.value.apellidos = cliente.apellidos;
        formEditPerfil.value.identidad = cliente.identidad;
        formEditPerfil.value.email     = cliente.email;
        formEditPerfil.value.rtn       = cliente.rtn;
        formEditPerfil.value.fecha_nacimiento = cliente.fecha_nacimiento;
        formEditPerfil.value.sexo             = cliente.sexo;
        formEditPerfil.value.nacionalidad     = cliente.nacionalidad;
        formEditPerfil.value.salario          = cliente.salario
        formEditPerfil.value.empresa_trabaja  = cliente.empresa_trabaja;
        formEditPerfil.value.is_trabaja       = cliente.is_trabaja;
        formEditPerfil.value.is_casa          = cliente.is_casa;
        formEditPerfil.value.estado_civil     = cliente.estado_civil;
        formEditPerfil.value.tipo_ingresos    = cliente.tipo_ingresos;
        formEditPerfil.value.frecuencia_ingreso = cliente.frecuencia_ingreso;
        formEditPerfil.value.cuanto_puede_pagar = cliente.cuanto_puede_pagar;
        formEditPerfil.value.nombre_conyugue    = cliente.nombre_conyugue;
        formEditPerfil.value.cant_hijos         = cliente.cant_hijos;
        formEditPerfil.value.cant_dependientes  = cliente.cant_dependientes;
        formEditPerfil.value.tipo_vivienda      = cliente.tipo_vivienda;
        formEditPerfil.value.tiempo_domicilio   = cliente.tiempo_domicilio;
        formEditPerfil.value.otros_ingresos     = cliente.otros_ingresos;
        formEditPerfil.value.total_otros_ingresos = cliente.total_otros_ingresos;
        formEditPerfil.value.contrato_laboral     = cliente.contrato_laboral;
        formEditPerfil.value.tiempo_laborando     = cliente.tiempo_laborando;
    }
    const onEditfieldPerfil = async ({cliente_id, field, value}:PerfilEditFieldRequest, tabId: string) =>{
        const url = VentasRoutes.cliente_edit_field;
        loadPost.value = true;
        const payload: PerfilEditFieldRequest = {
            cliente_id,
            field,
            value,
        }
        try {
            // @ts-ignore
            const { data } = await $api.post<DataEditFieldPerfil>(url,payload)
            await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            useUi.notify("Se ha actualizado exitosamente el campo "+field, "success")
        }catch (e){
            useUi.notify("Hubo un error al actualizar el campo "+field, "error")
        }finally {
            loadPost.value = false
        }
    }
    const formEditDireccion = (data:DireccionClienteType)=>{
        formEditDir.value.id = data.id;
        formEditDir.value.detalle = data.detalle;
        formEditDir.value.colonia_id = data.colonia_id;
        formEditDir.value.ciudade_id = data.colonia.ciudade_id;
        formEditDir.value.municipio_id = data.colonia.ciudade.municipio_id;
        formEditDir.value.departamento_id = data.colonia.ciudade.municipio.departamento_id;
    }
    const formEditTelefono = (data:TelefonoClienteType)=>{
        formTelefono.value.id = data.id;
        formTelefono.value.direccion = data.direccion;
        formTelefono.value.tel       = data.tel;
        formTelefono.value.detalle   = data.detalle;
        formTelefono.value.principal = data.is_principal === 1;
        formTelefono.value.area      = data.cod_pais;
        formTelefono.value.marketing = data.marketing === 1;
        formTelefono.value.notificaciones = data.notificaciones === 1;
        formTelefono.value.whatsapp       = data.mensajes_whatsaap === 1;
        formTelefono.value.mensajes       = data.mensajes_texto === 1;
    }
    const onEditDireccion = async (id: number, tabId: string, data:EditDireccionClienteRequest, cliente_id:number)=>{
        loadPost.value = true;
        const payload:EditDireccionClienteRequest = {
            colonia_id: data.colonia_id,
            detalle:    data.detalle
        }
        try {
            // @ts-ignore
            await $api.put(DireccionesRountes.edit_direccion_cliente(id), payload);
            await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            useUi.notify("Se ha actualizado exitosamente la direccion ", "success")
        }catch (e) {
            useUi.notify("Hubo un error al actualizar esta direccion", "error")
        }finally {
            loadPost.value = false
        }
    }
    const onEditTelefono = async (id:number, tabId: string, cliente_id: number)=>{
        loadPost.value = true;
        try {
            // @ts-ignore
            await $api.put<TelefonoEditRequest>(VentasRoutes.cliente_edit_telefono(id), formTelefono.value);
            // await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            useUi.notify("Se ha actualizado exitosamente el telefono", "success")
        }catch (e){
            useUi.notify("Hubo un error al actualizar el telefono "+ formTelefono.value.tel, "error")
        }finally {
            loadPost.value = false
        }
    }
    const onNewTokenDireccion = async (id:number, tabId: string, cliente_id: number)=>{
        loadPost.value = true;
        const payload = {id}
        try {
            // @ts-ignore
            await $api.post(DireccionesRountes.direccion_cliente_nuevo_token,payload);
            await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            useUi.notify("Se ha generado el token exitosamente ", "success")
        }catch (e) {
            useUi.notify("Hubo un error al actualizar esta direccion", "error")
        }finally {
            loadPost.value = false
        }
    }
    const buildPinesActivos = (direcciones:DireccionClienteType[])=> {
        const out:TokenDireccionesType[] = [];
        direcciones.forEach((dir:DireccionClienteType) => {
            // si no trae tokens, no hace nada
            if (!dir.tokens || !Array.isArray(dir.tokens)) return

            dir.tokens.forEach((t:TokenDireccionesType) => {
                // activo = usado + tiene coords (según tu UI)
                if (t.used_at === 1 && t.lat !== null && t.lon !== null) {
                    out.push({
                        dir_id: dir.id,                         // id de la dirección
                        token: t.token,                         // token
                        etiqueta: dir.detalle || `Dirección ${dir.id}`, // etiqueta
                        lat: Number(t.lat),
                        lon: Number(t.lon),
                    })
                }
            })
        })

        pinesActivos.value = out
    }
    const clearFormDireccion = ()=>{
        formEditDir.value.id = null;
        formEditDir.value.detalle = '';
        formEditDir.value.colonia_id = 0;
        formEditDir.value.ciudade_id = 0;
        formEditDir.value.municipio_id = 0;
        formEditDir.value.departamento_id = 0;
    }
    const onSubmitNerDireccion = async (cliente_id:number, tabId: string)=>{
        loadPost.value = true;
        const payload = {
            detalle: formEditDir.value.detalle,
            colonia_id: formEditDir.value.colonia_id,
            id:cliente_id
        }
        try {
            // @ts-ignore
            await $api.post(DireccionesRountes.direccion_cliente_nueva, payload);
            await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            useUi.notify("Se ha creado la direccion", "success")
        }catch (e){
            useUi.notify("Hubo un error al crear la direccion ", "error")
        }finally {
            loadPost.value = false
        }
    }
    const onSubmitNewFile = async (tabId: string, data: newFilePerfilRequest)=>{
        useUi.loadGlobal = true;

        let dataForm = new FormData();
        dataForm.append('detalle', data.detalle);
        dataForm.append('id', String(data.id));
        dataForm.append('identidad', data.identidad);
        dataForm.append('file', data.file);
        try {
            // @ts-ignore
            await $api.post<newFilePerfilRequest>(VentasRoutes.cliente_new_file, dataForm, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            await tilk.fetchData(tabId, "perfiles_id", { id: data.id }, { force: true });
            useUi.notify("Se ha creado exitosamente el archivo en el perfil", "success")
        }catch (e) {
            useUi.notify("Hubo un error al crear el archivo ", "error")
        }finally{
            useUi.loadGlobal = false;
        }
    }
    const onSubmitNewRegistro = async (tabId: string, data: newRegistroPerfilequest)=>{
        useUi.loadGlobal = true;

        let dataForm = new FormData();
        dataForm.append('comentario', data.comentario);
        dataForm.append('cliente_id', String(data.cliente_id));
        dataForm.append('file', data.file);
        dataForm.append('identidad', data.identidad);

        console.log(data)
        console.log(VentasRoutes.cliente_new_registro)
        try {
            // @ts-ignore
            await $api.post<newRegistroPerfilequest>(VentasRoutes.cliente_new_registro, dataForm, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            await tilk.fetchData(tabId, "perfiles_id", { id: data.cliente_id }, { force: true });
            useUi.notify("Se ha creado exitosamente el registro en el perfil", "success")
        }catch (e) {
            useUi.notify("Hubo un error al crear el registro ", "error")
        }finally{
            useUi.loadGlobal = false;
        }
    }

    const onCreateTelefono = async (payload: any, tabId:string, cliente_id:number) => {
        loadPost.value = true

        try {
            // @ts-ignore
            await $api.post(VentasRoutes.cliente_save_telefono, payload)

            useUi.notify('Teléfono agregado correctamente', 'success')
            // await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            return true
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.mensaje || 'Error al registrar el teléfono',
                'error'
            )

            return false
        } finally {
            loadPost.value = false
        }
    }

    const savePrecalificacion = async (payload: any)=>{
        useUi.loadGlobal(true);
        loadPost.value = true;
        try {
            // @ts-ignore
            await $api.post(VentasRoutes.precalificacion, payload)

            useUi.notify('Precalificacion enviada exitosamente', 'success')
            // await tilk.fetchData(tabId, "perfiles_id", { id: cliente_id }, { force: true });
            return true
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.mensaje || 'Error al registrar la precalificacion',
                'error'
            )

            return false
        } finally {
            loadPost.value = false
        }
    }

    return{
        saveMigrateInfoCliente,
        formatFormEditPerfil,
        onEditfieldPerfil,
        formEditDireccion,
        onEditDireccion,
        onNewTokenDireccion,
        formEditTelefono,
        onEditTelefono,
        buildPinesActivos,
        clearFormDireccion,
        onSubmitNerDireccion,
        saveMigrateDocCliente,
        onSubmitNewFile,
        onSubmitNewRegistro,
        onCreateTelefono,
        savePrecalificacion,
        formEditPerfil,
        formEditDir,
        loadPost,
        formTelefono,
        pinesActivos
    }
}


type formEditDireccion = {
    detalle: string,
    colonia_id: number,
    ciudade_id: number,
    municipio_id: number,
    departamento_id: number,
    id: number
}
