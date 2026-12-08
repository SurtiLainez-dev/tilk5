import QRCode from 'qrcode'

export type CotizacionPlan = {
    cuerpo_carrito_compra_id?: number
    articulo_id?: number

    nombre_articulo?: string
    codigo_sistema?: string | null

    cantidad?: number

    nombre_plan?: string
    id_plan?: number | null

    precio_contado?: number
    total_precio_contado?: number

    prima_sugerida?: number
    prima_cliente?: number

    saldo_financiar?: number

    plazo_meses?: number
    cant_meses?: number

    periodo_pago?: string

    cantidad_cuotas?: number

    cuota?: number

    total_credito?: number

    interes_total?: number

    tasa_interes_anual?: number

    tipo_venta?: string | null
    tipo_calculo?: string | null
}

export type CotizacionCarritoPayload = {
    prospecto: {
        nombre: string
        direccion?: string | null
    }

    carrito: {
        nombre: string
        slug: string
    }

    planes: CotizacionPlan[]

    total_credito: number
}

function importesCotizados(plan: CotizacionPlan) {
    const esContado = plan.tipo_venta?.toUpperCase() === 'CONTADO'
        || plan.periodo_pago?.toUpperCase() === 'CONTADO'
    const precioReferencia = Number(plan.total_precio_contado ?? Number(plan.precio_contado ?? 0) * Number(plan.cantidad ?? 1))
    const contado = esContado ? Number(plan.total_credito ?? precioReferencia) : precioReferencia
    return {
        esContado,
        contado,
        primerPago: esContado ? contado : Number(plan.prima_cliente ?? plan.prima_sugerida ?? 0),
        cuota: esContado ? 0 : Number(plan.cuota ?? 0),
    }
}

export function useCotizacionCarrito() {

    /*
    |--------------------------------------------------------------------------
    | MONEDA
    |--------------------------------------------------------------------------
    */

    function money(value: any) {
        return Number(value || 0).toLocaleString(
            'es-HN',
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | ESCAPAR HTML
    |--------------------------------------------------------------------------
    */

    function escapeHtml(value: any) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
    }

    /*
    |--------------------------------------------------------------------------
    | FECHA ACTUAL
    |--------------------------------------------------------------------------
    */

    function fechaHoraActual() {
        return new Date().toLocaleString(
            'es-HN',
            {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | VENCIMIENTO
    |--------------------------------------------------------------------------
    */

    function fechaVencimiento() {
        const fecha = new Date()

        fecha.setDate(
            fecha.getDate() + 7
        )

        return fecha.toLocaleDateString(
            'es-HN',
            {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | FILAS DE ARTÍCULOS
    |--------------------------------------------------------------------------
    */

    function generarFilasPlanes(
        planes: CotizacionPlan[]
    ) {
        return planes
            .map((plan) => {

                /*
                 * La cantidad viene preparada desde
                 * CarritoDetalleModal.
                 *
                 * Si no viene, usamos 1.
                 */
                const cantidad =
                    Number(
                        plan.cantidad
                        ?? 1
                    )

                const { esContado, contado, primerPago, cuota } = importesCotizados(plan)

                const cuotas =
                    Number(
                        plan.cantidad_cuotas
                        ?? 1
                    )

                const plazo =
                    Number(
                        plan.plazo_meses
                        ?? plan.cant_meses
                        ?? 1
                    )

                const periodo =
                    String(
                        plan.periodo_pago
                        ?? 'MENSUAL'
                    ).toUpperCase()

                const totalCredito =
                    Number(
                        plan.total_credito
                        ?? 0
                    )

                return `
                    <tr>

                        <td>
                            <div class="producto">
                                ${escapeHtml(
                    plan.nombre_articulo
                    || 'Artículo'
                )}
                            </div>

                            ${
                    plan.codigo_sistema
                        ? `
                                        <div class="codigo">
                                            Código:
                                            ${escapeHtml(
                            plan.codigo_sistema
                        )}
                                        </div>
                                    `
                        : ''
                }
                        </td>

                        <td class="center">
                            ${cantidad}
                        </td>

                        <td>
                            <div class="plan-name">
                                ${escapeHtml(
                    plan.nombre_plan
                    || 'Plan seleccionado'
                )}
                            </div>

                            ${esContado ? '' : `<div class="plan-detail">
                                ${escapeHtml(periodo)}
                                ·
                                ${plazo}
                                ${plazo === 1 ? 'mes' : 'meses'}
                            </div>`}
                        </td>

                        <td class="right">
                            <strong>
                                L ${money(contado)}
                            </strong>
                        </td>

                        <td class="right">
                            L ${money(primerPago)}
                        </td>

                        <td class="right">

                            ${esContado ? '—' : `<div class="cuota">
                                L ${money(cuota)}
                            </div>

                            <div class="cuota-detail">
                                ${cuotas}
                                ${cuotas === 1 ? 'cuota' : 'cuotas'}
                            </div>`}

                        </td>

                        <td class="right total-item">
                            L ${money(totalCredito)}
                        </td>

                    </tr>
                `
            })
            .join('')
    }

    /*
    |--------------------------------------------------------------------------
    | GENERAR COTIZACIÓN
    |--------------------------------------------------------------------------
    */

    async function generarCotizacion(
        payload: CotizacionCarritoPayload
    ) {

        /*
        |--------------------------------------------------------------------------
        | VALIDACIONES
        |--------------------------------------------------------------------------
        */

        if (!payload.carrito?.slug) {
            throw new Error(
                'No se recibió el slug del carrito.'
            )
        }

        if (
            !payload.prospecto?.nombre
            || !String(
                payload.prospecto.nombre
            ).trim()
        ) {
            throw new Error(
                'El nombre del prospecto es obligatorio.'
            )
        }

        if (
            !Array.isArray(payload.planes)
            || payload.planes.length === 0
        ) {
            throw new Error(
                'No hay planes seleccionados para generar la cotización.'
            )
        }

        /*
        |--------------------------------------------------------------------------
        | DATOS GENERALES
        |--------------------------------------------------------------------------
        */

        const nombre =
            String(
                payload.prospecto.nombre
            ).trim()

        const direccion =
            String(
                payload.prospecto.direccion
                ?? ''
            ).trim()

        const fecha =
            fechaHoraActual()

        const vence =
            fechaVencimiento()

        /*
        |--------------------------------------------------------------------------
        | QR SITIO WEB
        |--------------------------------------------------------------------------
        |
        | El QR lleva directamente a:
        |
        | https://surtilainez.com
        |
        */

        const qrSitioWeb =
            await QRCode.toDataURL(
                'https://surtilainez.com',
                {
                    width: 320,
                    margin: 1,
                    errorCorrectionLevel: 'M',
                }
            )

        /*
        |--------------------------------------------------------------------------
        | HTML
        |--------------------------------------------------------------------------
        */

        const sumas = payload.planes.map(importesCotizados).reduce((totales, fila) => ({
            contado: totales.contado + Math.round(fila.contado * 100),
            primerPago: totales.primerPago + Math.round(fila.primerPago * 100),
            cuota: totales.cuota + Math.round(fila.cuota * 100),
        }), { contado: 0, primerPago: 0, cuota: 0 })
        const frecuencias = new Set(payload.planes.filter(plan => !importesCotizados(plan).esContado)
            .map(plan => (plan.periodo_pago ?? 'MENSUAL').toUpperCase()))

        const html = `
<!DOCTYPE html>
<html lang="es">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>
Cotización - ${escapeHtml(nombre)}
</title>

<style>

* {
    box-sizing: border-box;
}

html,
body {
    margin: 0;
    padding: 0;
}

body {
    font-family:
        Arial,
        Helvetica,
        sans-serif;

    background: #f2f3f5;

    color: #20252b;
}


/* ============================================================
   HOJA CARTA
============================================================ */

.page {
    width: 8.5in;
    min-height: 11in;

    margin: 25px auto;

    padding:
        .42in
        .48in;

    background: #fff;

    box-shadow:
        0
        3px
        18px
        rgba(0, 0, 0, .08);
}


/* ============================================================
   HEADER
============================================================ */

.header {
    display: flex;

    align-items: center;
    justify-content: space-between;

    gap: 30px;

    padding-bottom: 16px;

    border-bottom:
        2px solid #20252b;
}

.logo {
    width: 170px;
    max-height: 75px;

    object-fit: contain;

    object-position:
        left
        center;
}

.header-right {
    text-align: right;
}

.document-title {
    margin: 0;

    font-size: 27px;

    font-weight: 800;

    letter-spacing: -.4px;
}

.document-subtitle {
    margin-top: 5px;

    font-size: 11px;

    color: #70757b;
}


/* ============================================================
   CLIENTE
============================================================ */

.info-section {
    display: grid;

    grid-template-columns:
        minmax(0, 1fr)
        250px;

    gap: 35px;

    padding:
        18px
        0;
}

.section-label {
    margin-bottom: 7px;

    font-size: 9px;

    font-weight: 700;

    text-transform: uppercase;

    letter-spacing: .08em;

    color: #7b8188;
}

.client-name {
    font-size: 17px;

    font-weight: 800;
}

.client-address {
    margin-top: 6px;

    max-width: 450px;

    font-size: 11px;

    line-height: 1.45;

    color: #60666d;
}

.quote-data {
    text-align: right;
}

.quote-row {
    margin-bottom: 7px;
}

.quote-row span {
    display: block;

    margin-bottom: 2px;

    font-size: 8px;

    text-transform: uppercase;

    color: #8a9096;
}

.quote-row strong {
    font-size: 10px;

    overflow-wrap: anywhere;
}


/* ============================================================
   TABLA
============================================================ */

.table-wrap {
    margin-top: 3px;
}

table {
    width: 100%;

    border-collapse: collapse;

    table-layout: fixed;

    font-size: 9px;
}

thead th {
    padding:
        9px
        6px;

    background: #f4f5f6;

    border-top:
        1px solid #d9dcdf;

    border-bottom:
        1px solid #d9dcdf;

    font-size: 8px;

    text-transform: uppercase;

    color: #656b71;

    text-align: left;
}

thead th:nth-child(1) {
    width: 23%;
}

thead th:nth-child(2) {
    width: 6%;
}

thead th:nth-child(3) {
    width: 19%;
}

thead th:nth-child(4) {
    width: 13%;
}

thead th:nth-child(5) {
    width: 12%;
}

thead th:nth-child(6) {
    width: 13%;
}

thead th:nth-child(7) {
    width: 14%;
}

tbody td {
    padding:
        11px
        6px;

    border-bottom:
        1px solid #e4e6e8;

    vertical-align: top;

    overflow-wrap: anywhere;
}

tfoot td {
    padding: 8px 6px;
    background: #f1f2f3;
    font-weight: 800;
    white-space: nowrap;
}

.nota-primer-pago {
    font-size: 9px;
    margin: 8px 0 0;
}

.producto {
    font-size: 9px;

    font-weight: 800;

    line-height: 1.35;
}

.codigo {
    margin-top: 4px;

    font-size: 8px;

    color: #858a90;
}

.plan-name {
    font-weight: 800;
}

.plan-detail {
    margin-top: 4px;

    font-size: 8px;

    color: #7a8086;
}

.center {
    text-align: center;
}

.right {
    text-align: right;
}

.cuota {
    font-weight: 800;
}

.cuota-detail {
    margin-top: 3px;

    font-size: 8px;

    color: #858a90;
}

.total-item {
    font-weight: 800;

    white-space: nowrap;
}


/* ============================================================
   RESUMEN
============================================================ */

.summary {
    display: flex;

    justify-content: flex-end;

    margin-top: 16px;
}

.summary-box {
    width: 290px;
}

.summary-row {
    display: flex;

    align-items: center;
    justify-content: space-between;

    gap: 20px;

    padding:
        7px
        0;

    border-bottom:
        1px solid #eceeef;

    font-size: 10px;
}

.summary-row span {
    color: #656b71;
}

.summary-row strong {
    font-weight: 800;
}

.summary-total {
    padding-top: 10px;

    border-bottom: 0;
}

.summary-total span {
    color: #20252b;

    font-size: 11px;

    font-weight: 800;
}

.summary-total strong {
    font-size: 19px;

    font-weight: 900;
}


/* ============================================================
   CANALES DE PAGO + QR
============================================================ */

.payment-section {
    display: grid;

    grid-template-columns:
        minmax(0, 1fr)
        112px;

    gap: 16px;

    margin-top: 20px;

    padding:
        13px
        14px;

    border:
        1px solid #dedfe1;

    border-radius: 6px;

    background: #fff;

    page-break-inside: avoid;
}

.payment-content {
    min-width: 0;
}

.payment-kicker {
    margin-bottom: 3px;

    font-size: 7px;

    font-weight: 800;

    letter-spacing: .09em;

    color: #00a9ce;

    text-transform: uppercase;
}

.payment-title {
    font-size: 11px;

    font-weight: 800;

    color: #20252b;
}

.payment-subtitle {
    margin-top: 3px;

    font-size: 7.5px;

    line-height: 1.4;

    color: #777d83;
}

.payment-methods {
    display: grid;

    grid-template-columns:
        repeat(3, minmax(0, 1fr));

    gap: 6px;

    margin-top: 10px;
}

.payment-method {
    min-height: 41px;

    padding:
        7px
        8px;

    border:
        1px solid #eceeef;

    border-radius: 5px;

    background: #f7f8f9;
}

.payment-method strong {
    display: block;

    font-size: 8px;

    line-height: 1.25;

    font-weight: 800;

    color: #252a30;
}

.payment-method span {
    display: block;

    margin-top: 3px;

    font-size: 6.8px;

    line-height: 1.3;

    color: #858a90;
}


/* ============================================================
   QR
============================================================ */

.web-qr {
    display: flex;

    flex-direction: column;

    align-items: center;
    justify-content: center;

    padding-left: 14px;

    border-left:
        1px solid #e3e5e7;

    text-align: center;
}

.web-qr img {
    display: block;

    width: 76px;
    height: 76px;
}

.web-qr strong {
    display: block;

    margin-top: 5px;

    font-size: 7.5px;

    font-weight: 800;

    color: #252a30;
}

.web-qr span {
    display: block;

    margin-top: 2px;

    font-size: 6.5px;

    color: #777d83;
}


/* ============================================================
   VIGENCIA
============================================================ */

.validity {
    margin-top: 14px;

    padding:
        10px
        12px;

    border:
        1px solid #dedfe1;

    border-radius: 5px;

    background: #fafafa;

    page-break-inside: avoid;
}

.validity-title {
    font-size: 9px;

    font-weight: 800;
}

.validity-text {
    margin-top: 4px;

    font-size: 7.7px;

    line-height: 1.5;

    color: #62686e;
}


/* ============================================================
   FOOTER
============================================================ */

.footer {
    display: flex;

    align-items: flex-end;
    justify-content: space-between;

    gap: 20px;

    margin-top: 16px;

    padding-top: 9px;

    border-top:
        1px solid #e1e3e5;

    font-size: 7px;

    color: #858a90;
}

.footer-reference {
    max-width: 55%;

    text-align: right;
}

.footer-reference strong {
    display: block;

    margin-top: 2px;

    color: #555b61;

    font-weight: 700;

    overflow-wrap: anywhere;
}


/* ============================================================
   BOTÓN IMPRIMIR
============================================================ */

.print-actions {
    position: fixed;

    right: 22px;
    bottom: 22px;
}

.print-button {
    padding:
        11px
        18px;

    border: 0;

    border-radius: 8px;

    background: #20252b;

    color: #fff;

    font-size: 12px;

    font-weight: 700;

    cursor: pointer;
}


/* ============================================================
   IMPRESIÓN CARTA
============================================================ */

@page {
    size: Letter;
    margin: 0;
}

@media print {

    html,
    body {
        width: 8.5in;
        height: 11in;

        background: #fff;
    }

    body {
        margin: 0;
    }

    .page {
        width: 8.5in;
        min-height: 11in;

        margin: 0;

        padding:
            .42in
            .48in;

        box-shadow: none;
    }

    .print-actions {
        display: none !important;
    }

    .payment-section,
    .validity {
        break-inside: avoid;
        page-break-inside: avoid;
    }
}

</style>

</head>

<body>

<main class="page">

<!-- =========================================================
     HEADER
========================================================= -->

<header class="header">

    <img
        src="/lainez-logo.png"
        class="logo"
        alt="Surtidora Laínez"
    >

    <div class="header-right">

        <h1 class="document-title">
            COTIZACIÓN
        </h1>

        <div class="document-subtitle">
            Surtidora Laínez
        </div>

    </div>

</header>


<!-- =========================================================
     CLIENTE
========================================================= -->

<section class="info-section">

    <div>

        <div class="section-label">
            Prospecto
        </div>

        <div class="client-name">
            ${escapeHtml(nombre)}
        </div>

        ${
            direccion
                ? `
                    <div class="client-address">
                        ${escapeHtml(direccion)}
                    </div>
                `
                : ''
        }

    </div>


    <div class="quote-data">

        <div class="quote-row">

            <span>
                Fecha y hora
            </span>

            <strong>
                ${escapeHtml(fecha)}
            </strong>

        </div>


        <div class="quote-row">

            <span>
                Carrito
            </span>

            <strong>
                ${escapeHtml(
            payload.carrito.nombre
        )}
            </strong>

        </div>


        <div class="quote-row">

            <span>
                Referencia
            </span>

            <strong>
                ${escapeHtml(
            payload.carrito.slug
        )}
            </strong>

        </div>

    </div>

</section>


<!-- =========================================================
     ARTÍCULOS
========================================================= -->

<section class="table-wrap">

<table>

<thead>

<tr>

    <th>
        Artículo
    </th>

    <th class="center">
        Cant.
    </th>

    <th>
        Plan
    </th>

    <th class="right">
        Contado
    </th>

    <th class="right">
        Primer pago
    </th>

    <th class="right">
        Cuota
    </th>

    <th class="right">
        Total
    </th>

</tr>

</thead>

<tbody>

${generarFilasPlanes(
            payload.planes
        )}

</tbody>

<tfoot>
<tr>
    <td colspan="3">Totales</td>
    <td class="right">L ${money(sumas.contado / 100)}</td>
    <td class="right">L ${money(sumas.primerPago / 100)}</td>
    <td class="right">L ${money(sumas.cuota / 100)}</td>
    <td class="right">L ${money(payload.total_credito)}</td>
</tr>
</tfoot>

</table>

<p class="nota-primer-pago">
    El primer pago incluye la prima de los artículos financiados y el precio de contado de los artículos no financiados.
    ${frecuencias.size > 1 ? 'La suma de cuotas reúne importes con diferentes frecuencias de pago.' : ''}
</p>

</section>


<!-- =========================================================
     TOTALES
========================================================= -->

<section class="summary">

<div class="summary-box">

    <div class="summary-row">

        <span>
            Primer pago total
        </span>

        <strong>
            L ${money(sumas.primerPago / 100)}
        </strong>

    </div>


    <div class="summary-row summary-total">

        <span>
            Total cotización
        </span>

        <strong>
            L ${money(
            payload.total_credito
        )}
        </strong>

    </div>

</div>

</section>


<!-- =========================================================
     CANALES DE PAGO
========================================================= -->

<section class="payment-section">

    <div class="payment-content">

        <div class="payment-kicker">
            Formas de pago
        </div>

        <div class="payment-title">
            Canales de pago disponibles
        </div>

        <div class="payment-subtitle">
            Consulta con nuestro personal el canal más conveniente para realizar tu pago.
        </div>


        <div class="payment-methods">

            <div class="payment-method">
                <strong>
                    Ficohsa
                </strong>

                <span>
                    Pago bancario
                </span>
            </div>


            <div class="payment-method">
                <strong>
                    Atlántida
                </strong>

                <span>
                    Pago bancario
                </span>
            </div>


            <div class="payment-method">
                <strong>
                    Atlántida Online
                </strong>

                <span>
                    Pago en línea
                </span>
            </div>


            <div class="payment-method">
                <strong>
                    Zelle
                </strong>

                <span>
                    Disponible en USA
                </span>
            </div>


            <div class="payment-method">
                <strong>
                    Pago con tarjeta
                </strong>

                <span>
                    Tarjetas disponibles
                </span>
            </div>


            <div class="payment-method">
                <strong>
                    Link de pago
                </strong>

                <span>
                    Pago mediante enlace
                </span>
            </div>

        </div>

    </div>


    <div class="web-qr">

        <img
            src="${qrSitioWeb}"
            alt="QR Surtidora Laínez"
        >

        <strong>
            Visita nuestra web
        </strong>

        <span>
            surtilainez.com
        </span>

    </div>

</section>


<!-- =========================================================
     VIGENCIA
========================================================= -->

<section class="validity">

    <div class="validity-title">
        Vigencia de la cotización
    </div>

    <div class="validity-text">

        Esta cotización tiene una vigencia de

        <strong>
            7 días
        </strong>

        a partir de su fecha de emisión, con vencimiento el

        <strong>
            ${escapeHtml(vence)}
        </strong>.

        Los precios indicados corresponden a las condiciones
        disponibles al momento de generar este documento y
        pueden sufrir modificaciones durante su vigencia.

        Asimismo, los precios y condiciones comerciales pueden
        ser actualizados al inicio de cada mes, por lo que una
        cotización emitida cerca del cierre de mes podría
        presentar cambios a partir del día primero del mes
        siguiente.

        La disponibilidad de los artículos también está
        sujeta a existencias.

    </div>

</section>


<!-- =========================================================
     FOOTER
========================================================= -->

<footer class="footer">

    <div>
        Surtidora Laínez
        <br>
        Cotización informativa
    </div>


    <div class="footer-reference">

        Carrito

        <strong>
            ${escapeHtml(
            payload.carrito.slug
        )}
        </strong>

    </div>

</footer>

</main>


<!-- =========================================================
     BOTÓN IMPRIMIR
========================================================= -->

<div class="print-actions">

<button
    class="print-button"
    onclick="window.print()"
>
    Imprimir / Guardar PDF
</button>

</div>

</body>

</html>
        `

        /*
        |--------------------------------------------------------------------------
        | ABRIR DOCUMENTO
        |--------------------------------------------------------------------------
        */

        const nuevaVentana =
            window.open(
                '',
                '_blank'
            )

        if (!nuevaVentana) {
            throw new Error(
                'El navegador bloqueó la ventana de la cotización.'
            )
        }

        nuevaVentana.document.open()

        nuevaVentana.document.write(
            html
        )

        nuevaVentana.document.close()
    }

    return {
        generarCotizacion,
    }
}
