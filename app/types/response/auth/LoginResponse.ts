import {UserType} from "@/types/api/UserType";

export type LoginPermisoType = {
    num: number
    mod: number
}

export type LoginSuccessType ={
    success:{token: string},
    permisos: LoginPermisoType[],
    impuesto: number,
    inicios: null,
    user: UserType
}
