export const fmtMoney =(
    value: number | string | null | undefined,
    currency: string = "HNL",
    locale: string = "es-HN"
): string =>{
    const num = Number(value ?? 0);

    if (Number.isNaN(num)) {
        return (0).toLocaleString(locale, {
            style: "currency",
            currency,
        });
    }

    return num.toLocaleString(locale, {
        style: "currency",
        currency,
    });
}

export const formatDia = (yyyyMmDd: string) => {
    if (!yyyyMmDd) return "Sin fecha";

    const [y, m, d] = yyyyMmDd.split("-");
    if (!y || !m || !d) return yyyyMmDd;

    return `${d}/${m}/${y}`;
};


export const formatFechaHora = (iso: string, locale: string = "es-HN") => {
    if (!iso) return "";

    const d = new Date(iso.includes(" ") ? iso.replace(" ", "T") : iso);
    if (Number.isNaN(d.getTime())) return iso;

    return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(d);
};


export const formatFechaHoraDB = (
    value: string,
    showSeconds: boolean = false
): string => {
    if (!value) return "";

    let clean = value
        .replace("T", " ")
        .replace("Z", "")
        .split(".")[0];

    // @ts-ignore
    const [datePart, timePart] = clean.split(" ");
    if (!datePart || !timePart) return value;

    const [y, m, d] = datePart.split("-");
    const [hh, mm, ss] = timePart.split(":");

    if (!y || !m || !d || !hh || !mm) return value;

    return `${d}/${m}/${y}`;
};

export const  formatPhone = (cod: any, tel: any) => {
    const c = (cod ?? "").toString().trim();
    const t = (tel ?? "").toString().trim();
    if (!c && !t) return "—";
    if (c && t) return `${c} ${t}`;
    return c || t;
}
