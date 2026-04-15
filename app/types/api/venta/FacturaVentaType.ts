import type {DirectricesImpresionType} from "@/types/api/caja/DirectrizImpresionType";
import type {SucursalType} from "@/types/api/SucursalType";
import type {CajaType} from "@/types/api/caja/Cajatype";
import type {UserType} from "@/types/api/UserType";
import type {VentaType} from "@/types/api/venta/VentaType";

export type FacturaVentaType = {
    directrices__impresion_id: number,
    venta_id: number,
    sucursal_id: number,
    caja_id: number,
    user_id: number,
    fecha: string,
    cuerpo: [],
    contador: string,
    sub_total: number,
    impuesto: number,
    total: number,
    efectivo: number,
    cambio: number,
    total_string: string,
    estado: 1 | 0,
    created_at: string,
    updated_at: string,
    descuento: number,
    directriz_impresion?: DirectricesImpresionType,
    sucursal?: SucursalType,
    caja?: CajaType,
    User?: UserType,
    venta?: VentaType
}
