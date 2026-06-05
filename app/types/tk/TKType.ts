import {UserType} from "@apptypes/api/UserType";

export type TKType = {
    id?: number,
    nombre: string,
    cod: string,
    detalle: string,
    color: string,
    activo: number
}
export type TKCategoryType = {
    id?: number,
    nombre: string,
    cod: string,
    detalle: string,
    color: string,
    activo: number
}
export type TKStatusType = {
    id?: number,
    nombre: string,
    cod: string,
    detalle: string,
    color: string,
    es_final: number,
    activo: number
}
export type TKPriorityType = {
    id?: number,
    nombre: string,
    cod: string,
    detalle: string,
    color: string,
    activo: number
}
export type TKTagType = {
    id: number
    nombre: string
    detalle: string | null
    color: string | null
    slug: string
    activo: boolean
    created_at?: string
    updated_at?: string
}
export type TKTaskProjectType = {
    id?: number,
    uuid: string,
    cod: string,
    created_by_user_id: number,
    responsable_user_id: number,
    nombre: string,
    detalle: string,
    estado: TKEstadoProjecto,
    color?: string | null,
    img?: string | null,
    porcentaje_avance: number,
    fecha_fin: string,
    fecha_cierre: string | null,
    project_users: TKTaskProjectUserType[],
    creator?: UserType,
    responsable?: UserType,
    activities?: TKTaskActivity[],
    tasks?: TKTaskType[],
    comments?: TKTaskCommentType[]
}
export enum TKEstadoProjecto {
    ABIERTO = 'ABIERTO',
    PAUSADO = 'PAUSADO',
    CERRADO = 'CERRADO'
}
export type TKTaskProjectUserType = {
    project_id: number,
    user_id: number,
    rol: TKTaskProjectUserRolEnum,
    es_responsable: number,
    user?: UserType,
    project: TKTaskProjectType
}
export type TKTaskType = {
    id?: number,
    uuid?: string,
    project_id?: number | null,
    auditor_id: number,
    created_by_user_id: number,
    assigned_to_user_id: number,
    requested_by_user_id: number,
    closed_by_user_id: number,
    t_k_task_type_id: number,
    t_k_task_category_id: number,
    t_k_task_status_id: number,
    t_k_task_priority_id: number,
    titulo: string,
    detalle: string,
    fecha_inicio: string | null,
    fecha_limite: string | null,
    fecha_resolucion: string | null,
    fecha_cierre: string | null,
    porcentaje_avance: number,
    hora_estimada_min: number,
    hora_real_min: number,
    es_ticket: number,
    es_recordatorio: number,
    es_recurrente: number,
    es_checklist: number,
    es_privada: number,
    es_plantilla: number,
    template_task_id: number | null,
    fecha_programada: string | null,
    es_instancia_recurrente: number,
    relacion_tabla: string | null,
    relacion_id: string | number | null,
    comentario_cierre: null | string,
    comentario_auditor: null | string,
    motivo_cierre: TKTaskMotivoCierreEnum,
    project?: TKTaskProjectType,
    plantilla: TKTaskType,
    comments?: TKTaskCommentType[],
    checklists?: TKTaskCheckListType[],
    attachments?: TKTaskAttachemntsType[],
    task_users?: TKTaskUserType[],
    status?: TKStatusType[]
}
export enum TKTaskMotivoCierreEnum{
    exitoso = 'exitoso',
    prolongado = 'prolongado',
    fallido = 'fallido',
    otro = 'otro'
}
export enum TKTaskProjectUserRolEnum{
    RESPONSABLE = 'RESPONSABLE',
    PARTICIPANTE = 'PARTICIPANTE',
    OBSERVADOR = 'OBSERVADOR',
    AUDITOR = 'AUDITOR'
}
export type TKTaskActivity = {
    id: number

    task_id: number | null
    project_id: number | null
    user_id: number | null

    accion: string
    campo?: string | null

    valor_anterior?: string | null
    valor_nuevo?: string | null

    detalle?: string | null

    ip?: string | null
    user_agent?: string | null

    created_at: string
    updated_at: string

    user?: UserType
    project?: TKTaskProjectType,
    task?: null
}
export type TKProjetsInboxResType = {
    id: number,
    nombre: string,
    estado: string,
    color: string,
    project_id?: null
}
export type TKTasksInboxResType = {
    id: number,
    titulo: string,
    estado: string
}
export type TKTaskCommentType = {
    id?: number,
    task_id: number | null,
    project_id: number | null,
    parent_id: number | null,
    comentario: string,
    tipo: TKTaskCommentTypeEnum,
    interno: number,
    editado: number,
    editado_at: string | null
}
export enum TKTaskCommentTypeEnum{
    COMENTARIO = 'COMENTARIO',
    RESPUESTA = 'RESPUESTA',
    NOTA_INTERNA = 'NOTA_INTERNA'
}
export type TKTaskCheckListType = {
    id?: number,
    titulo: string,
    orden: number,
    completado: number,
    completado_por_user_id: number | null,
    completado_at: string | null,
    peso_porcentaje?: number,
    activo: number
}
export type TKTaskAttachemntsType = {
    id: number
    task_id?: number | null
    project_id?: number | null
    comment_id?: number | null
    uploaded_by_user_id?: number | null
    nombre_original?: string | null
    nombre_guardado?: string | null
    ruta?: string | null
    extension?: string | null
    mime_type?: string | null
    peso_bytes?: number | null
    detalle?: string | null
    es_evidencia?: boolean
    url?: string | null
    created_at?: string | null
    updated_at?: string | null,
    project: TKTaskProjectType,
    task: TKTaskType
}
export type TKTaskUserType = {
    id: number,
    task_id: number,
    user_id: number,
    rol: TKTaskUserRolEnum,
    es_responsable: number,
    puede_comentar?: number,
    puede_editar?: number,
    puede_cerrar?: number,
    notificar_email?: number,
    notificar_push?: number,
    user?: UserType
}
export enum TKTaskUserRolEnum{
    RESPONSABLE = 'RESPONSABLE',
    PARTICIPANTE = 'PARTICIPANTE',
    OBSERVADOR = 'OBSERVADOR',
    AUDITOR = 'AUDITOR'
}
export type TKTaskGrupoType = {
    id: number,
    nombre: string,
    detalle: string,
    uuid: string,
    foto: string | null,
    task_grupo_cuerpos: TKTaskGrupoCuerpoType[],
    task_grupo_users: TKTaskGrupoUserType[]
}

export type TKTaskGrupoCuerpoType = {
    id?: number,
    t_k_task_id: number,
    t_k_task_grupo_id: number,
    task_grupo: TKTaskGrupoType
    task: TKTaskType
}
export type TKTaskGrupoUserType = {
    id?: number,
    user_id: number,
    t_k_task_id: number,
    user: UserType,
    task_grupo: TKTaskGrupoType
}
