import {ClienteType} from "@apptypes/api/cliente/ClienteType";
import {ReciboType} from "@apptypes/api/caja/ReciboType";

export type CcType = {
    id?: number,
    cod: string,
    cod_dep:string,
    nombre: string,
    ferencia_tabla: string | null,
    referencia_id: string,
    registros: [] | null,
    total: number,
    comentario: string,
    created_at: string | null,
    update_at: string | null
}
export interface AplicacionPagoPayload {
    pago_id: number
    monto_aplicar: number
}

export interface AplicacionDXCPayload {
    dxc_id: number
    monto_aplicar: number
}

export interface AplicarAnticipoPayload {
    anticipo_id: number
    cuenta_id: number
    tipo: TipoAplicacionAnticipo
    total_aplicado: number
    pagos: AplicacionPagoPayload[]
    dxc: AplicacionDXCPayload[]
}
export interface ClienteAnticipo {
    id: number
    slug: string
    identidad: string
    nombres: string
    apellidos: string
}
export interface CuentaCliente {
    id: number
    slug: string
    clienteId: number

    codigo: string
    descripcion: string

    total: number
    saldoActual: number
    estado: number

    sucursalId: number | null
}
export type AnticipoClienteType = {
    id?: number,
    cliente_id: number,
    cc_id: number,
    motivo: string,
    monto: number,
    estado: number,
    archivo: string | null,
    recibo_id: number,
    cc: CcType,
    cliente: ClienteType,
    recibo: ReciboType,
    montoOriginal: number
    montoDisponible: number
    cuentaContable: CcType | null
}

export type TipoAplicacionAnticipo = 'pago' | 'dxc'
export interface AnticipoDisponible {
    id: number
    clienteId: number
    cuentaContableId: number
    reciboId: number

    reciboCodigo: string
    motivo: string
    archivo: string | null
    fecha: string | null
    estado: number

    montoOriginal: number
    montoDisponible: number

    cuentaContable: CcType | null
    recibo: ReciboType | null
}

export interface ApiPagoContrato {
    id: number
    venta_id: number

    detalle?: string | null
    fecha_pago?: string | null
    created_at?: string | null
    updated_at?: string | null

    pago_inicial?: number | string | null
    total_pago?: number | string | null
    total_abonado?: number | string | null
    saldo_actual?: number | string | null

    capital?: number | string | null
    interes?: number | string | null
    mora?: number | string | null

    saldo_cap?: number | string | null
    saldo_capital?: number | string | null
    saldo_intereses?: number | string | null
    saldo_antes?: number | string | null
    saldo_despues?: number | string | null

    estado?: number | string | null

    is_mora?: number | boolean | null
    is_cobro_mora?: number | boolean | null
    proceso_pago_online?: number | boolean | null

    dias_mora?: number | string | null
    dias_gracia?: number | string | null
    inicio_mora?: string | null
}


export interface PagoAplicable {
    id: number
    ventaId: number

    detalle: string
    fecha: string | null
    estado: number

    pagoInicial: number
    totalPago: number
    totalAbonado: number

    saldoNormalPendiente: number
    moraPendiente: number
    interesPendiente: number
    totalPendiente: number

    isMora: boolean
    cobraMora: boolean
    diasMora: number
    inicioMora: string | null

    montoAplicar: number
    aplicadoMora: number
    aplicadoInteres: number
    aplicadoSaldo: number
}


export interface DocumentoPorCobrarAplicable {
    id: number
    detalle: string
    fecha: string | null
    estado: number

    totalOriginal: number
    saldoPendiente: number

    montoAplicar: number
}

export interface ResultadoCalculoPago {
    montoAplicar: number
    aplicadoMora: number
    aplicadoInteres: number
    aplicadoSaldo: number
}

export interface ResultadoCalculoDXC {
    montoAplicar: number
}

export interface AplicacionPagoPayload {
    pago_id: number
    monto_aplicar: number
    aplicado_mora: number
    aplicado_interes: number
    aplicado_saldo: number
}

export interface AplicacionDXCPayload {
    dxc_id: number
    monto_aplicar: number
}

export interface AplicarAnticipoPayload {
    cliente_id: number
    anticipo_id: number

    venta_id: number
    sucursal_id: number | null

    cc_id_anticipo: number
    recibo_id_anticipo: number

    tipo: TipoAplicacionAnticipo

    total_aplicado: number

    pagos: AplicacionPagoPayload[]
    dxc: AplicacionDXCPayload[]
}
export interface ApiCuentaContableAnticipo {
    id: number
    cod: string
    cod_dep?: string | null
    nombre: string
}

export interface ApiReciboAnticipo {
    id: number
    codigo?: string
    cod?: string

    total?: number | string | null
    total_capital?: number | string | null
    total_interes?: number | string | null
    total_mora?: number | string | null
}

export interface ApiAnticipo {
    id: number
    cliente_id: number
    cc_id: number
    recibo_id: number

    motivo?: string | null
    archivo?: string | null

    monto: number | string
    monto_disponible?: number | string | null
    saldo_actual?: number | string | null

    estado: number
    created_at?: string | null
    updated_at?: string | null

    cc?: ApiCuentaContableAnticipo | null
    recibo?: ApiReciboAnticipo | null
}

export interface ApiVentaCliente {
    id: number
    slug: string
    cliente_id: number

    total: number | string
    saldo_actual: number | string
    estado: number

    sucursal_id?: number | null

    descripcion?: string | null
    detalle?: string | null

    articulo?: {
        nombre?: string | null
        descripcion?: string | null
    } | null
}

export interface ApiClienteAnticipo {
    id: number
    slug: string

    identidad?: string | null
    nombres?: string | null
    nombre?: string | null

    apellidos?: string | null
    apellido?: string | null

    ventas?: ApiVentaCliente[]
}

export interface ApiClienteResponse {
    cliente: ApiClienteAnticipo | null
}

export interface ApiAnticiposResponse {
    anticipos: ApiAnticipo[]
}

export interface ApiDocumentoPorCobrar {
    id: number

    descripcion?: string | null
    detalle?: string | null

    total?: number | string | null
    total_abonado?: number | string | null

    saldo_actual?: number | string | null
    saldo_pendiente?: number | string | null

    estado?: number | string | null

    fecha?: string | null
    created_at?: string | null
}

export interface ApiVentaCompleta {
    id: number
    slug?: string | null

    cliente_id?: number | null
    sucursal_id?: number | null

    total?: number | string | null
    saldo_actual?: number | string |null
    estado?: number | string | null

    pagos_contratos?: ApiPagoContrato[]

    pagos_extras_ventas?: ApiDocumentoPorCobrar[]
}

export interface ResultadoAplicacionAnticipo {
    recibo_id: number
    recibo_codigo: string | null

    venta_id: number
    anticipo_id: number

    total_aplicado: number
    total_mora: number
    total_saldo_cap: number

    saldo_anticipo: number
    saldo_venta: number

    nota_credito_id?: number | null
    nota_credito_referencia?: string | null

    factura_generada?: boolean
    factura_id?: number | null
    factura_codigo?: string | null
}
export interface AplicarAnticipoResponse {
    success: boolean
    msj: string
    data: ResultadoAplicacionAnticipo
}

export interface AnticiposPendientesResponseType {
    success: boolean
    message: string
    anticipos: AnticipoPendienteType[]
    pagination: AnticiposPaginationType
}

export interface AnticipoPendienteType {
    id: number
    cliente_id: number
    identidad: string | null
    nombres: string | null
    apellidos: string | null
    monto: number | string
    motivo: string | null
    created_at: string | null
    estado: number | boolean
}

export interface AnticiposPaginationType {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
    has_more_pages: boolean
    next_page_url: string | null
}

export interface AnticiposPendientesResponseType {
    success: boolean
    message: string
    anticipos: AnticipoPendienteType[]
    pagination: AnticiposPaginationType
}

export interface AnticipoType {
    id: number
    cliente_id: number
    slug: string,

    identidad: string | null
    nombres: string | null
    apellidos: string | null

    monto: number | string
    motivo: string | null

    created_at: string | null
    updated_at: string | null

    /**
     * 0 = Abierto
     * 1 = Cerrado
     */
    estado: 0 | 1 | number
}

export interface AnticiposResponseType {
    success: boolean
    message: string

    anio: number
    total: number
    total_abiertos: number
    total_cerrados: number

    anticipos: AnticipoType[]
}

export interface AnticipoBusquedaType {
    id: number
    cliente_id: number

    identidad: string | null
    nombres: string | null
    apellidos: string | null
    nombre_completo: string | null

    monto: number | string
    motivo: string | null

    /**
     * 0 = Abierto
     * 1 = Cerrado
     */
    estado: 0 | 1 | number

    created_at: string | null
    updated_at: string | null
}

export interface AnticiposBusquedaFiltrosType {
    identidad: string
    nombre: string
}

export interface AnticiposBusquedaResponseType {
    success: boolean
    message: string

    filtros: AnticiposBusquedaFiltrosType

    total: number
    total_abiertos: number
    total_cerrados: number

    anticipos: AnticipoBusquedaType[]
}

export interface AnticipoClienteDetalleType {
    id: number
    slug: string
    identidad: string | null
    rtn?: string | null
    nombres: string | null
    apellidos: string | null
    email?: string | null
    nacionalidad?: string | null
    telefono?: string | null
    telefonos?: any
}

export interface AnticipoCcDetalleType {
    id: number
    cod: string | null
    cod_dep: string | null
    nombre: string | null
    comentario: string | null
    total: number | string | null
    referencia_id?: number | null
    referencia_tabla?: string | null
}

export interface AnticipoSucursalDetalleType {
    id: number
    cod?: number | string | null
    nombre: string | null
    abreviatura: string | null
    direccion_completa?: string | null
    telefono?: string | null
    email?: string | null
}

export interface AnticipoCajaDetalleType {
    id: number
    codigo: string | null
    num_caja?: number | null
    sucursal_id?: number | null
    sucursal?: AnticipoSucursalDetalleType | null
}

export interface AnticipoReciboDetalleType {
    id: number
    codigo: string | null
    fecha: string | null
    hora: string | null
    total: number | string | null
    total_mora?: number | string | null
    total_capital?: number | string | null
    total_interes?: number | string | null
    pago?: string | null
    observacion?: string | null
    referencia?: string | null
    file?: string | null
    created_at?: string | null
    caja?: AnticipoCajaDetalleType | null
}

export interface AnticipoNotaCreditoType {
    id: number
    slug?: string | null
    codigo?: string | null
    monto?: number | string | null
    total?: number | string | null
    motivo?: string | null
    observacion?: string | null
    estado?: number | string | null
    created_at?: string | null
}

export interface AnticipoDetalleType {
    id: number
    slug: string
    cliente_id: number
    cc_id: number | null
    recibo_id: number | null
    motivo: string | null
    monto: number | string | null
    estado: 0 | 1 | number
    archivo: string | null
    created_at: string | null
    updated_at: string | null

    cliente: AnticipoClienteDetalleType | null
    cc: AnticipoCcDetalleType | null
    recibo: AnticipoReciboDetalleType | null
    nota_credito?: AnticipoNotaCreditoType | null
}

export interface AnticipoDetalleResponseType {
    success: boolean
    message: string
    anticipo: AnticipoDetalleType
}

export interface DocumentoPdfResponseType {
    success?: boolean
    message?: string
    url: string
}
