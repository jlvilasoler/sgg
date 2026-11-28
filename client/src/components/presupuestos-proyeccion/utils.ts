import { MESES, MES3 } from "./constants";
import type {
  MonthTotals,
  ProyeccionItem,
  ProyeccionMes,
  ProyeccionStore,
} from "./types";

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function fmtN(n: number, d = 2): string {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(n || 0);
}

export function fmtUSD(n: number, d = 2): string {
  return `USD ${fmtN(n, d)}`;
}

export function parseNum(s: string | null | undefined): number | null {
  if (s == null) return null;
  let raw = String(s).trim().replace(/\s|USD|UYU|BRL|\$/gi, "");
  if (raw === "") return null;
  if (raw.includes(",")) raw = raw.replace(/\./g, "").replace(",", ".");
  else if ((raw.match(/\./g) || []).length > 1) raw = raw.replace(/\./g, "");
  else if (/^-?\d{1,3}\.\d{3}$/.test(raw)) raw = raw.replace(".", "");
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function ymParts(ym: string): { y: number; m: number } {
  const [y, m] = ym.split("-").map(Number);
  return { y, m };
}

export function monthLabel(ym: string): string {
  const { y, m } = ymParts(ym);
  return `${MESES[m - 1]} ${y}`;
}

export function monthShort(ym: string): string {
  const { y, m } = ymParts(ym);
  return `${MES3[m - 1]} ${String(y).slice(2)}`;
}

export function nextYM(ym: string): string {
  let { y, m } = ymParts(ym);
  m += 1;
  if (m > 12) {
    m = 1;
    y += 1;
  }
  return `${y}-${String(m).padStart(2, "0")}`;
}

export function prevYM(ym: string): string {
  let { y, m } = ymParts(ym);
  m -= 1;
  if (m < 1) {
    m = 12;
    y -= 1;
  }
  return `${y}-${String(m).padStart(2, "0")}`;
}

export function daysIn(ym: string): number {
  const { y, m } = ymParts(ym);
  return new Date(y, m, 0).getDate();
}

export function currentYM(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** 13 meses desde el mes actual (proyección operativa). */
export function defaultMonths(fromYm = currentYM()): string[] {
  const out: string[] = [];
  let ym = fromYm;
  for (let i = 0; i < 13; i += 1) {
    out.push(ym);
    ym = nextYM(ym);
  }
  return out;
}

export function emptyMonth(): ProyeccionMes {
  return {
    status: "borrador",
    tc_uyu: null,
    tc_brl: null,
    tc_uyu_fecha: null,
    tc_brl_fecha: null,
    fondos: null,
    notas: "",
    items: [],
  };
}

function normalizeMoneda(raw: unknown): ProyeccionItem["moneda"] {
  if (raw === "UYU" || raw === "BRL" || raw === "USD") return raw;
  // ARS u otros legados → pesos uruguayos
  if (raw === "ARS") return "UYU";
  return "USD";
}

function normalizeItem(raw: Partial<ProyeccionItem>): ProyeccionItem {
  return {
    id: raw.id || uid(),
    empresa: typeof raw.empresa === "string" ? raw.empresa : "",
    rubro: raw.rubro || "",
    concepto: raw.concepto || "",
    monto: raw.monto ?? null,
    moneda: normalizeMoneda(raw.moneda),
    real: raw.real ?? null,
    pagado: Boolean(raw.pagado),
    cuenta: raw.cuenta || "",
    fecha: raw.fecha || { m: "sin", d1: null },
  };
}

/** Normaliza meses viejos al esquema UYU/BRL + empresa por partida. */
export function normalizeMonth(raw: Partial<ProyeccionMes> | null | undefined): ProyeccionMes {
  const base = emptyMonth();
  if (!raw || typeof raw !== "object") return base;
  return {
    status: raw.status ?? "borrador",
    tc_uyu: raw.tc_uyu ?? null,
    tc_brl: raw.tc_brl ?? null,
    tc_uyu_fecha: raw.tc_uyu_fecha ?? null,
    tc_brl_fecha: raw.tc_brl_fecha ?? null,
    fondos: raw.fondos ?? null,
    notas: raw.notas ?? "",
    items: Array.isArray(raw.items)
      ? raw.items.map((it) => normalizeItem(it as Partial<ProyeccionItem>))
      : [],
  };
}

export function rateFor(m: ProyeccionMes, cur: string): number | null {
  if (cur === "UYU") return m.tc_uyu;
  if (cur === "BRL") return m.tc_brl;
  return null;
}

export function toUSD(amt: number | null, cur: string, m: ProyeccionMes): number {
  if (amt == null) return 0;
  if (cur === "USD" || !cur) return amt;
  const tc = rateFor(m, cur);
  return tc && tc > 0 ? amt / tc : 0;
}

export function itemUSD(it: ProyeccionItem, m: ProyeccionMes): number {
  return toUSD(it.monto, it.moneda, m);
}

export function itemRealUSD(it: ProyeccionItem, m: ProyeccionMes): number {
  return toUSD(it.real, it.moneda, m);
}

export function needsTc(cur: string): boolean {
  return cur === "UYU" || cur === "BRL";
}

/** Fecha de referencia para pedir TC de Divisas del mes (hoy si es el mes actual). */
export function fechaTcParaMes(ym: string): string {
  const { y, m } = ymParts(ym);
  const now = new Date();
  if (now.getFullYear() === y && now.getMonth() + 1 === m) {
    return `${y}-${String(m).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }
  const last = daysIn(ym);
  return `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
}

export function fmtFechaTc(iso: string | null | undefined): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function dayOf(it: ProyeccionItem): number | null {
  const f = it.fecha || { m: "sin" as const };
  if (f.m === "sin" || !f.d1) return null;
  return f.m === "despues" ? Math.min(f.d1 + 1, 31) : f.d1;
}

export function sortKey(it: ProyeccionItem): number {
  const f = it.fecha || { m: "sin" as const };
  if (f.m === "sin" || !f.d1) return 999;
  return f.d1 + (f.m === "despues" ? 0.5 : 0);
}

export function fechaTxt(it: ProyeccionItem, ym: string): string {
  const f = it.fecha || { m: "sin" as const };
  const mm = ymParts(ym).m;
  const d = (x: number) => `${x}/${mm}`;
  switch (f.m) {
    case "exacta":
      return f.d1 ? d(f.d1) : "";
    case "rango":
      return f.d1 ? `${f.d1}–${f.d2 || "?"}/${mm}` : "";
    case "antes":
      return f.d1 ? `antes del ${d(f.d1)}` : "";
    case "despues":
      return f.d1 ? `después del ${d(f.d1)}` : "";
    default:
      return "sin fecha";
  }
}

/** Lectura segura (no muta). */
export function readMonth(store: ProyeccionStore, ym: string): ProyeccionMes {
  return store.months[ym] ?? emptyMonth();
}

/** Mutación en draft de updateStore. */
export function getMonth(store: ProyeccionStore, ym: string): ProyeccionMes {
  if (!store.months[ym]) store.months[ym] = emptyMonth();
  return store.months[ym];
}

export function totals(store: ProyeccionStore, ym: string): MonthTotals {
  const m = readMonth(store, ym);
  let pres = 0;
  let real = 0;
  let pagado = 0;
  let tbd = 0;
  let sinTc = 0;
  let sobro = 0;
  let sobroCount = 0;
  const q: [number, number, number] = [0, 0, 0];
  const byR: Record<string, number> = {};

  for (const it of m.items) {
    const u = itemUSD(it, m);
    pres += u;
    if (it.monto == null) tbd += 1;
    if (it.monto && needsTc(it.moneda)) {
      const tc = rateFor(m, it.moneda);
      if (!(tc && tc > 0)) sinTc += 1;
    }
    const ru = itemRealUSD(it, m);
    if (it.real != null) real += ru;
    if (it.pagado) pagado += it.real != null ? ru : u;
    if (it.monto != null && it.real != null && ru < u) {
      sobro += u - ru;
      sobroCount += 1;
    }
    const d = dayOf(it);
    q[d == null ? 2 : d <= 15 ? 0 : 1] += u;
    byR[it.rubro] = (byR[it.rubro] || 0) + u;
  }

  const pendiente =
    pres -
    m.items
      .filter((i) => i.pagado)
      .reduce((a, i) => a + itemUSD(i, m), 0);

  return {
    pres,
    real,
    pagado,
    pendiente,
    tbd,
    sinTc,
    sobro,
    sobroCount,
    q,
    byR,
    count: m.items.length,
  };
}

export function niceMax(v: number): number {
  if (v <= 0) return 1000;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return s * p;
}

export function pickInitialMonth(months: string[]): string {
  const ym = currentYM();
  const nx = nextYM(ym);
  if (months.includes(nx)) return nx;
  if (months.includes(ym)) return ym;
  return months[0];
}

export function cloneStore(store: ProyeccionStore): ProyeccionStore {
  return JSON.parse(JSON.stringify(store)) as ProyeccionStore;
}
