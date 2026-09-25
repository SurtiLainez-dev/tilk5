// @ts-ignore
import { ref } from "vue"
import { useUiStore } from "~/store/ui"
import { DocumentosService } from "~/services/ventas/documentos.service"

export const useOrdenEntregaDocumento = () => {

    const { $api } = useNuxtApp()

    const ui = useUiStore()

    const documentosService =
        DocumentosService()

    const generandoOrdenEntrega =
        ref(false)


    /*
    |--------------------------------------------------------------------------
    | CREAR VENTANA DE ESPERA
    |--------------------------------------------------------------------------
    */

    const crearVentanaEspera = (
        codigoOrden: string
    ) => {

        const ventana =
            window.open(
                "",
                "_blank"
            )

        if (!ventana) {

            ui.notify(
                "El navegador bloqueó la nueva ventana. Permite ventanas emergentes para imprimir la orden de entrega.",
                "warning"
            )

            return null
        }

        ventana.document.open()

        ventana.document.write(`
            <!DOCTYPE html>

            <html lang="es">

                <head>

                    <meta charset="UTF-8">

                    <title>
                        Generando orden de entrega...
                    </title>

                    <style>

                        * {
                            box-sizing: border-box;
                        }

                        body {
                            margin: 0;
                            min-height: 100vh;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-family: Arial, Helvetica, sans-serif;
                            background: #f5f8fa;
                            color: #34434d;
                        }

                        .box {
                            width: 100%;
                            max-width: 430px;
                            padding: 40px;
                            text-align: center;
                        }

                        .icon {
                            display: flex;
                            width: 70px;
                            height: 70px;
                            align-items: center;
                            justify-content: center;
                            margin: 0 auto 20px;
                            border-radius: 20px;
                            background: #eaf2ff;
                            color: #1565c0;
                            font-size: 32px;
                        }

                        h2 {
                            margin: 0;
                            font-size: 22px;
                            font-weight: 800;
                        }

                        p {
                            margin: 9px 0 0;
                            color: #84939c;
                            font-size: 14px;
                            line-height: 1.5;
                        }

                        strong {
                            color: #34434d;
                        }

                        .loader {
                            width: 34px;
                            height: 34px;
                            margin: 25px auto 0;
                            border: 4px solid #dbe5e9;
                            border-top-color: #1565c0;
                            border-radius: 50%;
                            animation: spin .8s linear infinite;
                        }

                        @keyframes spin {

                            to {
                                transform: rotate(360deg);
                            }

                        }

                    </style>

                </head>

                <body>

                    <div class="box">

                        <div class="icon">
                            &#128666;
                        </div>

                        <h2>
                            Generando orden de entrega
                        </h2>

                        <p>
                            Estamos preparando la orden
                            <strong>
                                ${codigoOrden}
                            </strong>.
                        </p>

                        <div class="loader"></div>

                    </div>

                </body>

            </html>
        `)

        ventana.document.close()

        return ventana
    }


    /*
    |--------------------------------------------------------------------------
    | IMPRIMIR ORDEN DE ENTREGA
    |--------------------------------------------------------------------------
    */

    const imprimirOrdenEntrega = async (
        codigoOrden: string | null | undefined
    ) => {

        if (!codigoOrden) {

            ui.notify(
                "No se pudo identificar la orden de entrega.",
                "error"
            )

            return
        }

        /*
         * IMPORTANTE:
         *
         * Abrimos la ventana ANTES de cualquier await.
         *
         * Esto evita que Chrome / Edge interpreten
         * window.open() como popup no autorizado.
         */

        const ventanaPdf =
            crearVentanaEspera(
                codigoOrden
            )

        if (!ventanaPdf) {
            return
        }


        try {

            generandoOrdenEntrega.value =
                true

            ui.setLoadGlobal(
                true
            )


            /*
            |--------------------------------------------------------------------------
            | 1. SOLICITAR TOKEN
            |--------------------------------------------------------------------------
            */

            const token =
                await ui.solicitarTokenDocumento()

            if (!token) {

                ventanaPdf.close()

                ui.notify(
                    "No fue posible generar el token del documento.",
                    "error"
                )

                return
            }


            /*
            |--------------------------------------------------------------------------
            | 2. SOLICITAR URL TEMPORAL
            |--------------------------------------------------------------------------
            |
            | Mandamos directamente:
            |
            | orden_entrega
            | +
            | código de la orden
            |
            */

            const data =
                await documentosService.getUrlOrdenEntrega(
                    codigoOrden,
                    token
                )


            if (!data?.url) {

                throw new Error(
                    "El servidor no devolvió la URL de la orden de entrega."
                )

            }


            /*
            |--------------------------------------------------------------------------
            | 3. DESCARGAR PDF
            |--------------------------------------------------------------------------
            */

            const response =
                await $api.get(
                    data.url,
                    {
                        responseType:
                            "blob"
                    }
                )


            /*
            |--------------------------------------------------------------------------
            | 4. CREAR BLOB
            |--------------------------------------------------------------------------
            */

            const pdfBlob =
                new Blob(
                    [
                        response.data
                    ],
                    {
                        type:
                            "application/pdf"
                    }
                )


            /*
            |--------------------------------------------------------------------------
            | 5. CREAR URL LOCAL DEL PDF
            |--------------------------------------------------------------------------
            */

            const pdfUrl =
                URL.createObjectURL(
                    pdfBlob
                )


            /*
            |--------------------------------------------------------------------------
            | 6. MOSTRAR PDF
            |--------------------------------------------------------------------------
            */

            ventanaPdf.location.href =
                pdfUrl


            ui.notify(
                "Orden de entrega generada correctamente.",
                "success"
            )


            /*
            |--------------------------------------------------------------------------
            | 7. LIBERAR BLOB
            |--------------------------------------------------------------------------
            */

            setTimeout(
                () => {

                    URL.revokeObjectURL(
                        pdfUrl
                    )

                },
                60_000
            )

        } catch (error: any) {

            console.error(
                "Error generando orden de entrega:",
                error
            )


            try {

                if (
                    ventanaPdf &&
                    !ventanaPdf.closed
                ) {

                    ventanaPdf.close()

                }

            } catch (_) {
                /*
                 * Ignorar error cerrando ventana.
                 */
            }


            ui.notify(
                error?.response?.data?.message ??
                error?.response?.data?.mensaje ??
                error?.message ??
                "No fue posible generar la orden de entrega.",
                "error"
            )

        } finally {

            generandoOrdenEntrega.value =
                false

            ui.setLoadGlobal(
                false
            )

        }

    }


    return {

        generandoOrdenEntrega,

        imprimirOrdenEntrega

    }

}
