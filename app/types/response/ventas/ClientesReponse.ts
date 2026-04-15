import type {SexoEnum} from "@/types/api/cliente/ClienteType";
import type {ClienteType} from "@/types/api/cliente/ClienteType";

export type DataClientesReponse = {
    data: {
        clientes: ClientesResponse[]
    }
}

export type ClientesResponse = {
    apellidos: string,
    email:string | null,
    id: number,
    identidad: string,
    nombres: string,
    sexo: SexoEnum
}

export type DataClienteById = {
    data:{
        cliente: ClienteType
    }
}

export type DataEditFieldPerfil = {
    cliente: ClienteType,
    field: string,
    ok: boolean,
    value: string
}
