export type ClienteType = {
    id: number,
    slug: string
    nombres: string,
    apellidos: string,
    identidad: string,
    rtn: string | null,
    detalles?: [] | null,
    archivos?: [] | null,
    fecha_nacimiento: string | null,
    sexo: SexoEnum,
    email: string | null,
    telefonos?: [] | null,
    nacionalidad: string,
    salario: number | null,
    empresa_trabaja: string | null,
    is_trabaja: SINO,
    is_casa: SINO,
    created_at: string,
    updated_at: string,
    porcentaje_datos: null | number,
    direcciones?: [] | null,
    notas?: NotaCliente[] | null,
    direccion_clientes: DireccionClienteType[],
    telefonos_clientes: TelefonoClienteType[],
    estado_civil: 'SOLTERO'|'CASAD@'|'UNION LIBRE'|'VIUD@'|null,
    tipo_ingresos: 'ASALARIADO'|'NEGOCIO PROPIO'|'INFORMAL'|'REMESAS'|'ALQUILERES' | null,
    frecuencia_ingreso: 'DIARIO'|'SEMANAL'|'QUINCENAL'|'MENSUAL'|null,
    cuanto_puede_pagar: number | null,
    nombre_conyugue: string | null,
    cant_hijos: number,
    cant_dependientes: number,
    tipo_vivienda: 'CASA PROPIA'|'CASA FAMILIAR'|'CONDOMINIO DE APARTAMENTOS'|'APARTAMENTOS'|'GUARDERIA'|'CUARTO COMPARTIDO',
    tiempo_domicilio: string | null,
    otros_ingresos: string | null,
    total_otros_ingresos: number | null,
    contrato_laboral: SINO,
    tiempo_laborando: string | null,
    huella_digital_template: string | null,
    rating: number,
    raking: number,
    migrado: SINO,
    migrado_doc: SINO,
    perfil_documentos?: PerfilDocumentoType[]
    registro_actualizaciones_perfils?: RegistroActualizacionesPerfilType[]
}

export type NotaCliente = {
    hora: string,
    fecha: string,
    titulo: string,
    detalle: string,
    usuario: string
}
export enum SINO {
    NO = 0,
    SI = 1
}
export enum SexoEnum {
    Masculino = 1,
    Femenino = 2,
    Empresa = 3

}
export type DireccionClienteType = {
    colonia_id: number,
    cliente_id: number,
    detalle: string,
    estado: number,
    id: number,
    lat: string | null,
    lon: string | null,
    token_id: number | null,
    colonia: ColoniaType,
    tokens: TokenDireccionesType[]
}
export type ColoniaType = {
    id: number,
    ciudade_id: number,
    nombre: string,
    ciudade: CiudadeType
}
export type CiudadeType = {
    id: number,
    municipio_id: number,
    nombres: string,
    tipo: "Aldea" | "Caserio" | "Ciudad",
    municipio: MunicipioType,
    lat: string | null,
    lon: string | null,
    cod: string | null
}
export type MunicipioType = {
    id: number,
    departamento_id: number,
    nombre: string,
    departamento: DepartamentosType
}
export type DepartamentosType = {
    id: number,
    nombre: string
}
export type TokenDireccionesType = {
    agente_id: number,
    dir_id: number,
    estado: ActivoBoleanEnum,
    etiqueta: string,
    expires?: string,
    expires_at?: string,
    id?: number,
    lat: string | null,
    lon: string | null,
    token: string,
    used_at: number
}
export type TelefonoClienteType = {
    cliente_id: number,
    id?: number,
    cod_pais: string,
    detalle: string,
    direccion: null,
    is_principal: SINO,
    marketing: SINO,
    mensajes_texto: SINO,
    mensajes_whatsaap: SINO,
    notificaciones: SINO,
    tel: string,
    ultima_verificacion: string
}
export enum ActivoBoleanEnum{
    Desactivado = 0,
    Activo = 1
}
export type PerfilDocumentoType = {
    cliente_id: number,
    id?: number,
    url?: string,
    estado: ActivoBoleanEnum,
    is_public:SINO,
    detalle: string
}
export type RegistroActualizacionesPerfilType = {
    id: number,
    comentario: string,
    url_doc: File | null,
    user_id: number,
    cliente_id: number
}
