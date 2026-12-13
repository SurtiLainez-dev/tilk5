import type { AxiosInstance } from "axios";

export type Progreso = {
  actual: number;
  total: number;
  nombre: string;
  porcentaje: number;
  guardados: number;
  parte: string;
};
export async function enviarLote(
  api: AxiosInstance,
  url: string,
  archivos: File[],
  tipo: string,
  linea: string | undefined,
  mostrar: (p: Progreso) => void,
) {
  const total = archivos.reduce((n, f) => n + f.size, 0);
  let enviados = 0;
  const fallidos: string[] = [];
  for (const [i, file] of archivos.entries()) {
    const video = file.type.startsWith("video/");
    let parte = "";
    function progreso(bytes: number, fin = false) {
      mostrar({
        actual: i + 1,
        total: archivos.length,
        nombre: file.name,
        parte,
        guardados: i - fallidos.length + Number(fin),
        porcentaje: Math.min(
          fin ? 100 : 99,
          Math.floor(((enviados + bytes) * 100) / Math.max(1, total)),
        ),
      });
    }
    const mandar = (
      ruta: string,
      form: FormData,
      offset: number,
      size: number,
    ) =>
      api.post(url + "/" + ruta, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 180000,
        onUploadProgress: ({ loaded, total }) =>
          progreso(offset + size * Math.min(1, loaded / (total || size))),
      });
    progreso(0);
    try {
      if (!file.size || file.size > (video ? 200 : 40) * 1024 * 1024)
        throw new Error(
          "Tamaño inválido. Máximo 40 MB por foto y 200 MB por video.",
        );
      if (video) {
        if (tipo !== "entrega" || !linea)
          throw new Error("Se necesita una foto");
        const {
          data: { token, parteBytes },
        } = await api.post(url + "/video-iniciar", {
          linea,
          bytes: file.size,
          mime: file.type,
        });
        try {
          if (!Number.isInteger(parteBytes) || parteBytes <= 0)
            throw new Error("Tamaño de fragmento inválido");
          for (
            let inicio = 0, numero = 1;
            inicio < file.size;
            inicio += parteBytes, numero++
          ) {
            parte =
              "Parte " + numero + " de " + Math.ceil(file.size / parteBytes);
            const trozo = file.slice(inicio, inicio + parteBytes);
            const form = new FormData();
            form.append("token", token);
            form.append("numero", String(numero));
            form.append("archivo", trozo, "parte");
            for (let intento = 0; ; intento++) {
              try {
                await mandar("video-parte", form, inicio, trozo.size);
                break;
              } catch (e: any) {
                if (intento >= 2 || e.response?.status < 500) throw e;
                await new Promise((resolve) =>
                  setTimeout(resolve, 750 * (intento + 1)),
                );
              }
            }
          }
          parte = "Guardando video";
          progreso(file.size);
          await api.post(
            url + "/video-completar",
            { token },
            { timeout: 120000 },
          );
        } catch (e) {
          await api.post(url + "/video-cancelar", { token }).catch(() => {});
          throw e;
        }
      } else {
        const form = new FormData();
        form.append("tipo", tipo);
        form.append("archivo", file);
        if (linea) form.append("linea", linea);
        await mandar("foto", form, 0, file.size);
      }
      progreso(file.size, true);
      enviados += file.size;
    } catch (e: any) {
      fallidos.push(
        file.name +
          " · " +
          (e.response?.data?.message || e.message || "Error al guardar"),
      );
    }
  }
  return fallidos;
}
