export type PerfilEditFieldRequest = {
    cliente_id: number,
    field: string,
    value: string
}

export type TelefonoEditRequest = {
    id: number,
    direccion: string | null,
    tel: string,
    detalle: string
    principal: boolean,
    area: boolean,
    marketing: boolean,
    notificaciones: boolean,
    whatsapp: boolean,
    mensajes: boolean

}

export type newFilePerfilRequest = {
    id: number,
    detalle: string,
    identidad: string,
    file: File
}

export type newRegistroPerfilequest = {
    cliente_id: number,
    file: File,
    comentario: string,
    identidad: string
}
