import { STORAGE_PREFIX, defaultRubros } from "./constants";
import type { ProyeccionMes, ProyeccionStore } from "./types";
import { defaultMonths, normalizeMonth } from "./utils";

function storageKey(userId: number): string {
  return `${STORAGE_PREFIX}:u${userId}`;
}

export function createEmptyStore(empresaNombre: string): ProyeccionStore {
  return {
    config: {
      empresa: empresaNombre.trim() || "Mi proyección",
      moneda: "USD",
      months: defaultMonths(),
      rubros: defaultRubros(),
    },
    months: {},
  };
}

function normalizeMonths(
  months: Record<string, Partial<ProyeccionMes>> | undefined
): Record<string, ProyeccionMes> {
  if (!months || typeof months !== "object") return {};
  const out: Record<string, ProyeccionMes> = {};
  for (const [ym, raw] of Object.entries(months)) {
    out[ym] = normalizeMonth(raw);
  }
  return out;
}

export function loadProyeccionStore(
  userId: number,
  empresaNombre: string
): ProyeccionStore {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return createEmptyStore(empresaNombre);
    const parsed = JSON.parse(raw) as Partial<ProyeccionStore>;
    if (
      !parsed?.config ||
      !Array.isArray(parsed.config.months) ||
      !Array.isArray(parsed.config.rubros)
    ) {
      return createEmptyStore(empresaNombre);
    }
    return {
      config: {
        empresa: parsed.config.empresa || empresaNombre || "Mi proyección",
        moneda: "USD",
        months: parsed.config.months,
        rubros: parsed.config.rubros,
      },
      months: normalizeMonths(parsed.months as Record<string, Partial<ProyeccionMes>>),
    };
  } catch {
    return createEmptyStore(empresaNombre);
  }
}

export function saveProyeccionStore(userId: number, store: ProyeccionStore): boolean {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

/** Normaliza un payload del servidor a ProyeccionStore (o null si está vacío/inválido). */
export function storeFromServerPayload(
  payload: { config?: unknown; months?: unknown } | null | undefined,
  empresaNombre: string
): ProyeccionStore | null {
  if (!payload || typeof payload !== "object") return null;
  const config = payload.config as Partial<ProyeccionStore["config"]> | null | undefined;
  if (
    !config ||
    !Array.isArray(config.months) ||
    !config.months.length ||
    !Array.isArray(config.rubros)
  ) {
    return null;
  }
  return {
    config: {
      empresa: config.empresa || empresaNombre || "Mi proyección",
      moneda: "USD",
      months: config.months,
      rubros: config.rubros,
    },
    months: normalizeMonths(
      payload.months as Record<string, Partial<ProyeccionMes>> | undefined
    ),
  };
}

export function storeIsEmpty(store: ProyeccionStore): boolean {
  const hasItems = Object.values(store.months).some((m) => (m?.items?.length ?? 0) > 0);
  return !hasItems;
}
