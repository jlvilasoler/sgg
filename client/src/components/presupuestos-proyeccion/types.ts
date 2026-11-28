export type ProyeccionVista = "mes" | "anual" | "rubros";

export type MesStatus = "borrador" | "aprobado" | "cerrado";

export type FechaModo = "exacta" | "rango" | "antes" | "despues" | "sin";

/** USD es la moneda de consolidación; UYU/BRL se convierten con TC de Divisas. */
export type MonedaPartida = "USD" | "UYU" | "BRL";

export interface ProyeccionFecha {
  m: FechaModo;
  d1?: number | null;
  d2?: number | null;
}

export interface ProyeccionRubro {
  id: string;
  name: string;
  color: string;
  archived: boolean;
}

export interface ProyeccionItem {
  id: string;
  /** Empresa operativa a la que corresponde la partida (ej. Guaviyu, Chivilcoy). */
  empresa: string;
  rubro: string;
  concepto: string;
  monto: number | null;
  moneda: MonedaPartida;
  real: number | null;
  pagado: boolean;
  cuenta: string;
  fecha: ProyeccionFecha;
}

export interface ProyeccionMes {
  status: MesStatus;
  /** @deprecated legado */
  tc?: number | null;
  /** Pesos uruguayos por 1 USD (desde Divisas · UYU_USD) */
  tc_uyu: number | null;
  /** Reales brasileños por 1 USD (desde Divisas · BRL_USD) */
  tc_brl: number | null;
  /** Fecha del TC UYU tomado de Divisas (YYYY-MM-DD). */
  tc_uyu_fecha?: string | null;
  /** Fecha del TC BRL tomado de Divisas (YYYY-MM-DD). */
  tc_brl_fecha?: string | null;
  fondos: number | null;
  notas: string;
  items: ProyeccionItem[];
}

export interface ProyeccionConfig {
  empresa: string;
  moneda: "USD";
  months: string[];
  rubros: ProyeccionRubro[];
}

export interface ProyeccionStore {
  config: ProyeccionConfig;
  months: Record<string, ProyeccionMes>;
}

export interface MonthTotals {
  pres: number;
  real: number;
  pagado: number;
  pendiente: number;
  tbd: number;
  /** Partidas en moneda local sin tipo de cambio cargado. */
  sinTc: number;
  /** Suma de (presupuesto − real) cuando el real fue menor a lo planeado. */
  sobro: number;
  /** Cantidad de partidas con sobrante. */
  sobroCount: number;
  q: [number, number, number];
  byR: Record<string, number>;
  count: number;
}
