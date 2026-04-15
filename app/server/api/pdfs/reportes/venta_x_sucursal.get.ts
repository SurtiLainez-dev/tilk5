// @ts-ignore
import puppeteer from "puppeteer";
// @ts-ignore
import { getQuery, setHeader, createError } from "h3";

type ComparacionPack = {
  tabId: string;
  fi: string;          // yyyy-mm-dd
  ff: string;          // yyyy-mm-dd
  sucursal_id: string; // string para query
  sucursal: string;
  abreviatura: string
};

function asStringArray(v: any): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x));
  if (v == null) return [];
  return [String(v)];
}

// Espera: c = "tabId|fi|ff|sucursal_id"
function parseComparaciones(q: any): ComparacionPack[] {
  const packs = asStringArray(q.c)
      .map((x) => x.trim())
      .filter(Boolean);

  const parsed: ComparacionPack[] = [];

  for (const p of packs) {
    const parts = p.split("|").map((x) => x.trim());
    if (parts.length !== 6) continue;

    const [tabId, fi, ff, sucursal_id, sucursal, abreviatura] = parts;

    if (!tabId || !fi || !ff || !sucursal_id || !sucursal || !abreviatura) continue;

    // normalizar fechas a yyyy-mm-dd por si vienen con hora
    const fi10 = fi.slice(0, 10);
    const ff10 = ff.slice(0, 10);

    parsed.push({ tabId, fi: fi10, ff: ff10, sucursal_id: String(sucursal_id), sucursal: sucursal.toString(), abreviatura: abreviatura.toString() });
  }

  return parsed;
}

export default defineEventHandler(async (event) => {
  try {
    const q = getQuery(event);
    // @ts-ignore
    const { $api } = useNuxtApp()

    const titulo = String(q.titulo ?? "Reporte de Ventas").trim();
    const api_base = String(q.api_sabe ?? $api.defaults.baseURL)
    const auth     = q.auth ?? String(q.auth) ?? null;


    const comparaciones = parseComparaciones(q);
    console.log({comparaciones})
    if (!comparaciones.length) {
      throw createError({
        statusCode: 400,
        statusMessage: "Se requiere al menos una comparación en 'c' (tabId|fi|ff|sucursal_id).",
      });
    }

    const origin =
        (process.env.NUXT_PUBLIC_APP_ORIGIN as string) ||
        `http://localhost:${process.env.PORT || 3000}`;

    // Página del book
    const pageUrl = new URL("/apps/reportes/pdfs/venta_x_sucursal", origin);

    // ✅ Pasar TODAS las comparaciones al book como 'c' repetido
    comparaciones.forEach((c) => {
      console.log("query c")
      console.log({c})
      pageUrl.searchParams.append("c", `${c.tabId}|${c.fi}|${c.ff}|${c.sucursal_id}|${c.sucursal}|${c.abreviatura}`);
    });

    // ✅ Título global
    if (titulo) pageUrl.searchParams.set("titulo", titulo);
    if (api_base) pageUrl.searchParams.set("api_base", api_base);
    if (auth) pageUrl.searchParams.set("auth", auth)

    const browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--font-render-hinting=medium",
      ],
    });

    try {
      const page = await browser.newPage();

      await page.setViewport({ width: 1240, height: 1754, deviceScaleFactor: 1 });

      page.on("console", (msg) => console.log("🖥️ PAGE LOG:", msg.text()));

      const resp = await page.goto(pageUrl.toString(), {
        waitUntil: "networkidle0",
        timeout: 60_000,
      });

      if (!resp) {
        throw createError({ statusCode: 500, statusMessage: "No hubo respuesta al cargar la página" });
      }

      if (resp.status() >= 400) {
        throw createError({
          statusCode: 500,
          statusMessage: `La página del PDF respondió ${resp.status()}`,
        });
      }

      await page
          .waitForFunction("window.__PDF_READY__ === true", { timeout: 30_000 })
          .catch(() => {});

      const pdf = await page.pdf({
        format: "letter",
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: "10mm", right: "10mm", bottom: "12mm", left: "10mm" },
      });

      setHeader(event, "Content-Type", "application/pdf");
      setHeader(event, "Content-Disposition", `inline; filename="venta_x_sucursal.pdf"`);

      return pdf;
    } finally {
      await browser.close();
    }
  } catch (err: any) {
    throw createError({
      statusCode: err?.statusCode || 500,
      statusMessage: err?.statusMessage || err?.message || "Error generando PDF",
    });
  }
});
