import {CiudadeType, ColoniaType, DepartamentosType, MunicipioType} from "@apptypes/api/cliente/ClienteType";

export type DepartamentosResponse = {
    data:{
        depto: DepartamentosType[]
    }
}

export type MunicipiosResponse = {
    data:{
        municipios: MunicipioType[]
    }
}

export type DistritosReponse = {
    data:{
        ciudades: CiudadeType[]
    }
}

export type ColoniasReponse = {
    data:{
        colonias: ColoniaType[]
    }
}
export type DataPinesVerificacionColoniaResponse = {
    data: PinesVerificacionColonia[]
}
export type PinesVerificacionColonia = {
    id: number,
    lat: number,
    lon: number,
    detalle: string,
    nombre: string
}
