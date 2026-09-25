import type {
    ChecklistAuditoria,
    ClienteAuditoria,
    VentaAuditoria
} from '@apptypes/api/auditoria/AuditoriaDocumentoType'

type GenerarReportePayload = {
    venta: VentaAuditoria
    cliente: ClienteAuditoria

    sucursal?: string | null
    vendedor?: string | null

    checklist: ChecklistAuditoria[]

    observacionGeneral?: string
}

export const useReporteAuditoria = () => {

    const escapeHtml = (value: unknown): string => {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
    }

    const fechaActual = (): string => {
        return new Date().toLocaleString(
            'es-HN',
            {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }
        )
    }

    const generarGrupo = (
        titulo: string,
        items: ChecklistAuditoria[]
    ): string => {

        if (!items.length) {
            return ''
        }

        const filas = items.map((item, index) => {

            const observacion =
                item.observacion?.trim() ||
                'Documento pendiente de revisión, corrección o presentación.'

            return `
        <div class="documento-pendiente">

          <div class="numero">
            ${index + 1}
          </div>

          <div class="documento-contenido">

            <div class="documento-nombre">
              ${escapeHtml(item.nombre)}
            </div>

            <div class="documento-observacion">
              ${escapeHtml(observacion)}
            </div>

          </div>

          <div class="estado">
            PENDIENTE
          </div>

        </div>
      `
        }).join('')

        return `
      <section class="grupo">

        <div class="grupo-titulo">
          ${escapeHtml(titulo)}
        </div>

        <div class="grupo-documentos">
          ${filas}
        </div>

      </section>
    `
    }

    const generarReporte = (
        payload: GenerarReportePayload
    ): void => {

        /*
         * IMPORTANTE:
         * NO usar noopener aquí porque necesitamos acceso
         * a la referencia de la nueva ventana para escribir
         * el documento.
         */
        const ventana = window.open('', '_blank')

        if (!ventana) {
            throw new Error(
                'El navegador bloqueó la ventana del reporte. Permite las ventanas emergentes para TILK.'
            )
        }

        const pendientes = payload.checklist.filter(
            item => !item.aprobado
        )

        const perfil = pendientes.filter(
            item => item.grupo === 'PERFIL'
        )

        const sdc = pendientes.filter(
            item => item.grupo === 'SDC'
        )

        const venta = pendientes.filter(
            item => item.grupo === 'VENTA'
        )

        const observacionGeneral =
            payload.observacionGeneral?.trim() || ''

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
  Reporte de faltantes - ${escapeHtml(payload.venta.cod)}
</title>

<style>

@page {
  size: Letter;
  margin: 13mm;
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  background: #eef1f4;

  font-family:
    Arial,
    Helvetica,
    sans-serif;

  color: #26333d;
}

.hoja {
  width: 216mm;
  min-height: 279mm;

  margin: 20px auto;
  padding: 16mm;

  background: white;

  box-shadow:
    0 4px 24px rgba(0, 0, 0, .09);
}

/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.header {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 30px;

  padding-bottom: 18px;

  border-bottom: 2px solid #15afd1;
}

.logo {
  width: 170px;
  max-height: 75px;

  object-fit: contain;
  object-position: left center;
}

.header-info {
  text-align: right;
}

.header-info h1 {
  margin: 0;

  font-size: 24px;
  line-height: 1.1;

  color: #26333d;

  font-weight: 900;
}

.header-info p {
  margin: 6px 0 0;

  font-size: 11px;

  color: #8b969f;
}

/*
|--------------------------------------------------------------------------
| CLIENTE
|--------------------------------------------------------------------------
*/

.datos {
  margin-top: 24px;

  display: grid;

  grid-template-columns:
    minmax(0, 1.4fr)
    minmax(0, 1fr);

  gap: 30px;
}

.label {
  margin-bottom: 4px;

  font-size: 9px;

  color: #929ca4;

  font-weight: 700;

  text-transform: uppercase;

  letter-spacing: .06em;
}

.cliente {
  font-size: 18px;

  font-weight: 900;

  color: #26333d;
}

.identidad {
  margin-top: 5px;

  font-size: 11px;

  color: #6f7a83;
}

.datos-derecha {
  display: grid;

  gap: 10px;

  text-align: right;
}

.valor {
  font-size: 12px;

  font-weight: 800;

  color: #35434d;
}

/*
|--------------------------------------------------------------------------
| INTRO
|--------------------------------------------------------------------------
*/

.intro {
  margin-top: 25px;

  padding: 14px 16px;

  border-radius: 8px;

  border: 1px solid #dce3e7;

  background: #f8fafb;

  font-size: 10.5px;

  line-height: 1.55;

  color: #64717a;
}

/*
|--------------------------------------------------------------------------
| RESUMEN
|--------------------------------------------------------------------------
*/

.resumen {
  margin-top: 22px;

  display: flex;

  align-items: center;

  gap: 12px;
}

.resumen-numero {
  width: 45px;
  height: 45px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 12px;

  background: #fff2dc;

  color: #d87a00;

  font-size: 20px;

  font-weight: 900;
}

.resumen-texto strong {
  display: block;

  font-size: 12px;

  color: #37454f;
}

.resumen-texto span {
  display: block;

  margin-top: 2px;

  font-size: 9px;

  color: #919ba3;
}

/*
|--------------------------------------------------------------------------
| GRUPOS
|--------------------------------------------------------------------------
*/

.grupo {
  margin-top: 24px;

  page-break-inside: avoid;
}

.grupo-titulo {
  padding-bottom: 8px;

  border-bottom: 1px solid #dce2e6;

  font-size: 11px;

  font-weight: 900;

  color: #15a9ca;

  text-transform: uppercase;

  letter-spacing: .04em;
}

.grupo-documentos {
  margin-top: 4px;
}

.documento-pendiente {
  min-height: 58px;

  padding: 11px 0;

  display: flex;

  align-items: flex-start;

  gap: 12px;

  border-bottom: 1px solid #edf0f2;

  page-break-inside: avoid;
}

.numero {
  width: 27px;
  height: 27px;

  flex: 0 0 auto;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 8px;

  background: #f2f5f7;

  color: #6c7881;

  font-size: 10px;

  font-weight: 900;
}

.documento-contenido {
  flex: 1;

  min-width: 0;
}

.documento-nombre {
  font-size: 11px;

  font-weight: 900;

  color: #36434d;
}

.documento-observacion {
  margin-top: 4px;

  font-size: 9.5px;

  line-height: 1.45;

  color: #77838c;
}

.estado {
  flex: 0 0 auto;

  padding: 5px 8px;

  border-radius: 20px;

  background: #fff1d8;

  color: #c87800;

  font-size: 8px;

  font-weight: 900;
}

/*
|--------------------------------------------------------------------------
| OBSERVACIÓN GENERAL
|--------------------------------------------------------------------------
*/

.observacion-general {
  margin-top: 25px;

  padding: 14px 15px;

  border: 1px solid #dce2e6;

  border-radius: 8px;
}

.observacion-general-title {
  margin-bottom: 6px;

  font-size: 10px;

  font-weight: 900;

  color: #37454f;
}

.observacion-general-text {
  font-size: 10px;

  line-height: 1.55;

  color: #68747d;

  white-space: pre-wrap;
}

/*
|--------------------------------------------------------------------------
| COMPLETO
|--------------------------------------------------------------------------
*/

.completo {
  margin-top: 35px;

  padding: 28px 20px;

  text-align: center;

  border: 1px solid #bce8d0;

  border-radius: 10px;

  background: #f1fbf6;
}

.completo-icono {
  font-size: 30px;

  color: #18a65b;
}

.completo strong {
  display: block;

  margin-top: 8px;

  color: #14834b;

  font-size: 15px;
}

.completo p {
  margin: 5px 0 0;

  font-size: 10px;

  color: #718078;
}

/*
|--------------------------------------------------------------------------
| FOOTER
|--------------------------------------------------------------------------
*/

.footer {
  margin-top: 35px;

  padding-top: 10px;

  display: flex;

  align-items: flex-end;
  justify-content: space-between;

  gap: 20px;

  border-top: 1px solid #dce2e6;

  color: #9099a1;

  font-size: 8.5px;
}

.footer-right {
  text-align: right;
}

/*
|--------------------------------------------------------------------------
| BOTÓN
|--------------------------------------------------------------------------
*/

.acciones {
  position: fixed;

  right: 25px;
  bottom: 25px;

  z-index: 10;
}

.btn {
  padding: 12px 18px;

  border: 0;

  border-radius: 8px;

  background: #12afd2;

  color: white;

  cursor: pointer;

  font-size: 12px;

  font-weight: 800;

  box-shadow:
    0 4px 14px rgba(0,0,0,.15);
}

/*
|--------------------------------------------------------------------------
| PRINT
|--------------------------------------------------------------------------
*/

@media print {

  body {
    background: white;
  }

  .hoja {
    width: auto;
    min-height: auto;

    margin: 0;
    padding: 0;

    box-shadow: none;
  }

  .acciones {
    display: none !important;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media screen and (max-width: 700px) {

  .hoja {
    width: 100%;

    margin: 0;

    padding: 20px;

    box-shadow: none;
  }

  .datos {
    grid-template-columns: 1fr;
  }

  .datos-derecha {
    text-align: left;
  }

  .header {
    align-items: flex-start;
  }

  .logo {
    width: 120px;
  }

  .header-info h1 {
    font-size: 18px;
  }
}

</style>

</head>

<body>

<div class="hoja">

  <header class="header">

    <img
      src="/lainez-logo.png"
      class="logo"
      alt="Surtidora Laínez"
    >

    <div class="header-info">

      <h1>
        REPORTE DE REVISIÓN
      </h1>

      <p>
        Documentación pendiente
      </p>

    </div>

  </header>

  <section class="datos">

    <div>

      <div class="label">
        Cliente
      </div>

      <div class="cliente">
        ${escapeHtml(
            payload.cliente.nombre_completo
        )}
      </div>

      <div class="identidad">
        Identidad:
        ${escapeHtml(
            payload.cliente.identidad || '—'
        )}
      </div>

    </div>

    <div class="datos-derecha">

      <div>

        <div class="label">
          Venta
        </div>

        <div class="valor">
          ${escapeHtml(payload.venta.cod)}
        </div>

      </div>

      <div>

        <div class="label">
          Fecha de revisión
        </div>

        <div class="valor">
          ${escapeHtml(fechaActual())}
        </div>

      </div>

      <div>

        <div class="label">
          Sucursal
        </div>

        <div class="valor">
          ${escapeHtml(payload.sucursal || '—')}
        </div>

      </div>

    </div>

  </section>

  <div class="intro">

    Como resultado de la revisión documental realizada al
    expediente de esta venta, se detallan a continuación los
    documentos, requisitos u observaciones que se encuentran
    pendientes y que deberán ser completados o corregidos.

  </div>

  ${
            pendientes.length
                ? `
        <div class="resumen">

          <div class="resumen-numero">
            ${pendientes.length}
          </div>

          <div class="resumen-texto">

            <strong>
              ${
                    pendientes.length === 1
                        ? '1 requisito pendiente'
                        : `${pendientes.length} requisitos pendientes`
                }
            </strong>

            <span>
              Elementos que requieren atención.
            </span>

          </div>

        </div>

        ${generarGrupo(
                    'Documentos del perfil',
                    perfil
                )}

        ${generarGrupo(
                    'Solicitud de crédito',
                    sdc
                )}

        ${generarGrupo(
                    'Documentos de la venta',
                    venta
                )}
      `
                : `
        <div class="completo">

          <div class="completo-icono">
            ✓
          </div>

          <strong>
            Expediente documental completo
          </strong>

          <p>
            Durante la revisión no se encontraron
            documentos pendientes.
          </p>

        </div>
      `
        }

  ${
            observacionGeneral
                ? `
        <div class="observacion-general">

          <div class="observacion-general-title">
            Observación general
          </div>

          <div class="observacion-general-text">${
                    escapeHtml(observacionGeneral)
                }</div>

        </div>
      `
                : ''
        }

  <footer class="footer">

    <div>
      Surtidora Laínez<br>
      Revisión documental
    </div>

    <div class="footer-right">
      Venta ${escapeHtml(payload.venta.cod)}<br>
      ${escapeHtml(fechaActual())}
    </div>

  </footer>

</div>

<div class="acciones">

  <button
    class="btn"
    onclick="window.print()"
  >
    Imprimir / Guardar PDF
  </button>

</div>

</body>

</html>
`

        /*
         * Escribimos el HTML ANTES de cerrar el documento.
         */
        ventana.document.open()

        ventana.document.write(html)

        ventana.document.close()

        /*
         * Ponemos el foco en la nueva pestaña.
         */
        ventana.focus()
    }

    return {
        generarReporte
    }
}
