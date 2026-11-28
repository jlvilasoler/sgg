import type { ProyeccionRubro } from "./types";

export const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const MES3 = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
] as const;

export const RUBRO_COLORS = [
  "#3f8a55",
  "#c08a2a",
  "#4a72b0",
  "#b0553f",
  "#8160b3",
  "#2f9690",
  "#8f9640",
  "#c4607e",
  "#66788a",
  "#a4703f",
  "#5a9e3a",
  "#d06a3a",
] as const;

const DEFAULT_RUBRO_DEFS: Array<[string, string]> = [
  ["banco", "Banco"],
  ["sueldos", "Sueldos"],
  ["surtido", "Surtido y tarjeta"],
  ["toros", "Pago toros"],
  ["tarjeta", "Tarjeta y gastos"],
  ["aguinaldos", "Aguinaldos"],
  ["findeano", "Fin de año"],
  ["sanidad", "Sanidad y veterinaria"],
  ["alimento", "Alimentación y suplementos"],
  ["combustible", "Combustible"],
  ["mantenimiento", "Mantenimiento e instalaciones"],
  ["impuestos", "Impuestos y tasas"],
  ["arrendamiento", "Arrendamiento"],
  ["fletes", "Fletes"],
];

export function defaultRubros(): ProyeccionRubro[] {
  return DEFAULT_RUBRO_DEFS.map(([id, name], i) => ({
    id: `r-${id}`,
    name,
    color: RUBRO_COLORS[i % RUBRO_COLORS.length],
    archived: false,
  }));
}

export const FECHA_MODOS: Array<[import("./types").FechaModo, string]> = [
  ["exacta", "Día"],
  ["rango", "Del–al"],
  ["antes", "Antes"],
  ["despues", "Después"],
  ["sin", "Sin fecha"],
];

export const STORAGE_PREFIX = "sag-presupuestos-proyeccion-v1";

export const MONEDAS_PARTIDA: Array<{
  id: import("./types").MonedaPartida;
  label: string;
  corto: string;
}> = [
  { id: "USD", label: "USD (dólares)", corto: "USD" },
  { id: "UYU", label: "UYU (pesos uruguayos)", corto: "UYU" },
  { id: "BRL", label: "BRL (reales)", corto: "BRL" },
];
