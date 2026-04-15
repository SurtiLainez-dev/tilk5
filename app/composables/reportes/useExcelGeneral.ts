import * as XLSX from "xlsx"

type ExcelRow = {
    fecha?: string
    contador?: string | number
    tipo_venta?: number
    cod_cuenta?: string
    cliente?: string
    precio_s_i?: number | string
    precio_contado?: number | string
    total_venta?: number | string
    cant?: number | string
    cod_sistema?: string
    modelo?: string
    articulo?: string
    vendedor?: string
    sucursal?: string
}

type ExcelDataset =
    | ExcelRow[]
    | {
    sucursal?: string
    name?: string
    rows?: ExcelRow[]
}

type ExportExcelOptions = {
    filename?: string
    sheetName?: string
}

export function useExcelGeneral() {
    function tipoVentaLabel(tipo: number) {
        if (tipo === 1) return "Contado"
        if (tipo === 2) return "Crédito"
        return ""
    }

    function safeFileName(name: string) {
        return String(name || "")
            .trim()
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
            .replace(/\s+/g, "_")
    }

    function safeSheetName(name: string) {
        const cleaned = String(name || "")
            .trim()
            .replace(/[:\\\/?*\[\]]/g, "_")
            .replace(/\s+/g, "_")

        return cleaned.slice(0, 31) || "Sheet"
    }

    function makeExcelName(prefix = "Reporte_Ventas") {
        const d = new Date()

        const yyyy = d.getFullYear()
        const mm = String(d.getMonth() + 1).padStart(2, "0")
        const dd = String(d.getDate()).padStart(2, "0")
        const hh = String(d.getHours()).padStart(2, "0")
        const mi = String(d.getMinutes()).padStart(2, "0")
        const ss = String(d.getSeconds()).padStart(2, "0")

        const rand = Math.floor(1000 + Math.random() * 9000)

        return `${prefix}_${yyyy}-${mm}-${dd}_${hh}-${mi}-${ss}_${rand}.xlsx`
    }

    function buildSheet(rows: ExcelRow[]) {
        const headers = [
            "Fecha de Facturación",
            "# Factura",
            "Tipo de Venta",
            "# de Cuenta",
            "Nombre Completo del Cliente",
            "Precio sin Impuesto",
            "Precio de Contado",
            "Total de la cuenta",
            "Cant. Vendidas",
            "Cod. del Articulo",
            "Modelo",
            "Articulo",
            "Vendedor",
            "Sucursal",
        ]

        const data = [
            headers,
            ...(rows || []).map((it) => [
                it?.fecha ?? "",
                it?.contador ?? "",
                tipoVentaLabel(Number(it?.tipo_venta ?? 0)),
                it?.cod_cuenta ?? "",
                it?.cliente ?? "",
                Number(it?.precio_s_i ?? 0),
                Number(it?.precio_contado ?? 0),
                Number(it?.total_venta ?? 0),
                Number(it?.cant ?? 0),
                it?.cod_sistema ?? "",
                it?.modelo ?? "",
                it?.articulo ?? "",
                it?.vendedor ?? "",
                it?.sucursal ?? "",
            ]),
        ]

        const ws = XLSX.utils.aoa_to_sheet(data)

        ws["!freeze"] = { xSplit: 0, ySplit: 1 }

        ws["!cols"] = [
            { wch: 18 },
            { wch: 22 },
            { wch: 14 },
            { wch: 16 },
            { wch: 42 },
            { wch: 16 },
            { wch: 16 },
            { wch: 16 },
            { wch: 14 },
            { wch: 16 },
            { wch: 18 },
            { wch: 40 },
            { wch: 22 },
            { wch: 18 },
        ]

        return ws
    }

    function normalizeDatasets(
        payload: ExcelDataset[] | ExcelRow[],
        options: ExportExcelOptions = {}
    ) {
        let datasets: { name: string; rows: ExcelRow[] }[] = []

        if (
            Array.isArray(payload) &&
            payload.length > 0 &&
            typeof payload[0] === "object" &&
            payload[0] !== null &&
            "rows" in (payload[0] as any) &&
            Array.isArray((payload[0] as any).rows)
        ) {
            datasets = (payload as any[]).map((x, idx) => ({
                name: x?.sucursal || x?.name || `Sucursal_${idx + 1}`,
                rows: Array.isArray(x?.rows) ? x.rows : [],
            }))
        } else if (
            Array.isArray(payload) &&
            payload.length > 0 &&
            Array.isArray(payload[0])
        ) {
            datasets = (payload as any[]).map((rows, idx) => {
                const first = rows?.[0] || {}
                return {
                    name: first?.sucursal || `Sucursal_${idx + 1}`,
                    rows: Array.isArray(rows) ? rows : [],
                }
            })
        } else {
            datasets = [
                {
                    name: options.sheetName || "Reporte",
                    rows: Array.isArray(payload) ? (payload as ExcelRow[]) : [],
                },
            ]
        }

        return datasets
    }

    function descargarBlob(blob: Blob, filename: string) {
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
    }

    function exportarExcelGeneral(
        payload: ExcelDataset[] | ExcelRow[],
        options: ExportExcelOptions = {}
    ) {
        const wb = XLSX.utils.book_new()

        const datasets = normalizeDatasets(payload, options)

        datasets.forEach((ds, idx) => {
            const baseName = safeSheetName(ds.name || `Sucursal_${idx + 1}`)
            const sheetName = safeSheetName(`${baseName}_${idx + 1}`)
            const ws = buildSheet(ds.rows)
            XLSX.utils.book_append_sheet(wb, ws, sheetName)
        })

        const filename = safeFileName(
            options.filename || makeExcelName("Reporte_Ventas")
        )

        const arrayBuffer = XLSX.write(wb, {
            bookType: "xlsx",
            type: "array",
        })

        const blob = new Blob([arrayBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        })

        descargarBlob(blob, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`)

        return {
            ok: true,
            filename,
        }
    }

    return {
        exportarExcelGeneral,
        makeExcelName,
    }
}
